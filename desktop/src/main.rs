#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use flate2::read::GzDecoder;
use serde::Deserialize;
use serde_json::{json, Value};
use std::borrow::Cow;
use std::env;
use std::fs::{self, File, OpenOptions};
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::process::Command;
use std::sync::Arc;
use std::thread;
use std::time::Duration;
use tao::dpi::LogicalSize;
use tao::event::{Event, WindowEvent};
use tao::event_loop::{ControlFlow, EventLoopBuilder};
use tao::window::{Icon, WindowBuilder};
use wry::http::{header::CONTENT_TYPE, Response};
use wry::{WebContext, WebViewBuilder};

const EMBEDDED_HTML_GZ: &[u8] = include_bytes!(concat!(env!("OUT_DIR"), "/app.html.gz"));
const ICON_RGBA_64: &[u8] = include_bytes!("../assets/icon64.rgba");
const DATA_FILENAME: &str = "barforge-data.json";
const BACKUP_FILENAME: &str = "barforge-data.bak.json";

#[derive(Clone, Debug)]
struct StorageLocation {
    path: PathBuf,
    portable: bool,
    label: String,
}

#[derive(Debug)]
enum UserEvent {
    Ipc(String),
}

#[derive(Deserialize, Debug)]
#[serde(tag = "type")]
enum IpcMessage {
    #[serde(rename = "save")]
    Save { payload: Value },
    #[serde(rename = "saveFile")]
    SaveFile {
        filename: String,
        content: String,
    },
    #[serde(rename = "openExternal")]
    OpenExternal { url: String },
    #[serde(rename = "openSaveFolder")]
    OpenSaveFolder,
}

fn is_dir_writable(dir: &Path) -> bool {
    let probe = dir.join(format!(".barforge-probe-{}.tmp", std::process::id()));
    match OpenOptions::new().write(true).create(true).truncate(true).open(&probe) {
        Ok(mut f) => {
            let ok = f.write_all(b"ok").is_ok();
            drop(f);
            let _ = fs::remove_file(&probe);
            ok
        }
        Err(_) => false,
    }
}

fn appdata_storage_location() -> StorageLocation {
    let base = env::var_os("APPDATA")
        .map(PathBuf::from)
        .or_else(|| env::var_os("LOCALAPPDATA").map(PathBuf::from))
        .unwrap_or_else(env::temp_dir)
        .join("BarForge Studio");
    let _ = fs::create_dir_all(&base);
    StorageLocation {
        path: base.join(DATA_FILENAME),
        portable: false,
        label: "Saved in AppData (barforge-data.json)".to_string(),
    }
}

/// Prefer saving right next to the .exe so the app + barforge-data.json can move
/// freely across computers, USB drives, or cloud folders. Automatically fall back
/// to %APPDATA%\BarForge Studio if the .exe lives in a read-only folder (e.g. Program Files).
fn resolve_storage_location() -> StorageLocation {
    if let Ok(exe_path) = env::current_exe() {
        if let Some(exe_dir) = exe_path.parent() {
            if is_dir_writable(exe_dir) {
                return StorageLocation {
                    path: exe_dir.join(DATA_FILENAME),
                    portable: true,
                    label: "Saved next to app (barforge-data.json)".to_string(),
                };
            }
        }
    }
    appdata_storage_location()
}

fn webview_cache_dir() -> PathBuf {
    let mut candidates: Vec<PathBuf> = Vec::new();
    if let Some(local) = env::var_os("LOCALAPPDATA") {
        candidates.push(PathBuf::from(local).join("BarForge Studio").join("WebView2"));
    }
    candidates.push(env::temp_dir().join("BarForge Studio").join("WebView2"));
    if let Ok(exe_path) = env::current_exe() {
        if let Some(exe_dir) = exe_path.parent() {
            candidates.push(exe_dir.join(".barforge-cache"));
        }
    }
    for dir in &candidates {
        if fs::create_dir_all(dir).is_ok() && is_dir_writable(dir) {
            return dir.clone();
        }
    }
    candidates.into_iter().next().unwrap_or_else(env::temp_dir)
}

fn read_json_file(path: &Path) -> Option<Value> {
    let bytes = fs::read(path).ok()?;
    let clean = bytes.strip_prefix(&[0xEF, 0xBB, 0xBF]).unwrap_or(&bytes);
    let val: Value = serde_json::from_slice(clean).ok()?;
    if val.get("songs").and_then(|s| s.as_array()).map(|a| !a.is_empty()).unwrap_or(false) {
        Some(val)
    } else {
        None
    }
}

fn load_saved_data(storage: &StorageLocation) -> Option<Value> {
    if let Some(v) = read_json_file(&storage.path) {
        return Some(v);
    }
    // Recover from .bak file if primary was interrupted mid-write
    if let Some(parent) = storage.path.parent() {
        let bak = parent.join(BACKUP_FILENAME);
        if let Some(v) = read_json_file(&bak) {
            return Some(v);
        }
    }
    // If portable location has no save yet, check if an AppData fallback exists
    if storage.portable {
        let fallback = appdata_storage_location();
        if fallback.path != storage.path {
            if let Some(v) = read_json_file(&fallback.path) {
                return Some(v);
            }
        }
    }
    None
}

fn atomic_write_json(path: &Path, payload: &Value) -> std::io::Result<()> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)?;
    }
    let serialized = serde_json::to_vec_pretty(payload)
        .map_err(|e| std::io::Error::new(std::io::ErrorKind::InvalidData, e))?;

    let parent = path.parent().unwrap_or_else(|| Path::new("."));
    let tmp_path = parent.join(format!("{}.tmp", DATA_FILENAME));
    let bak_path = parent.join(BACKUP_FILENAME);

    {
        let mut f = File::create(&tmp_path)?;
        f.write_all(&serialized)?;
        f.sync_all()?;
    }

    // Keep previous good file as a safety backup
    if path.exists() {
        let _ = fs::copy(path, &bak_path);
    }

    // Atomic replace with brief retries in case Windows Defender / OneDrive momentarily locks the file
    let mut last_err = None;
    for attempt in 0..4 {
        match fs::rename(&tmp_path, path) {
            Ok(()) => return Ok(()),
            Err(e) => {
                last_err = Some(e);
                thread::sleep(Duration::from_millis(25 * (attempt + 1)));
            }
        }
    }

    // Fallback: direct overwrite if rename was blocked across volume/lock
    let write_res = fs::write(path, &serialized);
    let _ = fs::remove_file(&tmp_path);
    match write_res {
        Ok(()) => Ok(()),
        Err(e) => Err(last_err.unwrap_or(e)),
    }
}

fn save_with_fallback(storage: &mut StorageLocation, payload: &Value) -> Result<(), String> {
    if atomic_write_json(&storage.path, payload).is_ok() {
        return Ok(());
    }
    // If portable drive became read-only or unavailable, fail over to AppData so work isn't lost
    if storage.portable {
        let fallback = appdata_storage_location();
        if atomic_write_json(&fallback.path, payload).is_ok() {
            *storage = fallback;
            return Ok(());
        }
    }
    Err("Could not write barforge-data.json".to_string())
}

fn open_external_url(url: &str) {
    if !(url.starts_with("https://") || url.starts_with("http://")) {
        return;
    }
    #[cfg(target_os = "windows")]
    {
        use std::ffi::OsStr;
        use std::os::windows::ffi::OsStrExt;
        use windows_sys::Win32::UI::Shell::ShellExecuteW;
        use windows_sys::Win32::UI::WindowsAndMessaging::SW_SHOWNORMAL;

        let op: Vec<u16> = OsStr::new("open").encode_wide().chain(Some(0)).collect();
        let target: Vec<u16> = OsStr::new(url).encode_wide().chain(Some(0)).collect();
        unsafe {
            ShellExecuteW(
                std::ptr::null_mut(),
                op.as_ptr(),
                target.as_ptr(),
                std::ptr::null(),
                std::ptr::null(),
                SW_SHOWNORMAL,
            );
        }
    }
}

fn open_save_folder(path: &Path) {
    #[cfg(target_os = "windows")]
    {
        if path.exists() {
            let arg = format!("/select,\"{}\"", path.display());
            let _ = Command::new("explorer.exe").arg(arg).spawn();
        } else if let Some(parent) = path.parent() {
            let _ = Command::new("explorer.exe").arg(parent).spawn();
        }
    }
}

#[cfg(target_os = "windows")]
fn show_error_dialog(title: &str, body: &str) {
    use std::ffi::OsStr;
    use std::os::windows::ffi::OsStrExt;
    use windows_sys::Win32::UI::WindowsAndMessaging::{MessageBoxW, MB_ICONERROR, MB_OK};

    let t: Vec<u16> = OsStr::new(title).encode_wide().chain(Some(0)).collect();
    let b: Vec<u16> = OsStr::new(body).encode_wide().chain(Some(0)).collect();
    unsafe {
        MessageBoxW(std::ptr::null_mut(), b.as_ptr(), t.as_ptr(), MB_OK | MB_ICONERROR);
    }
}

fn decompress_html() -> Vec<u8> {
    let mut decoder = GzDecoder::new(EMBEDDED_HTML_GZ);
    let mut out = Vec::with_capacity(1_800_000);
    decoder
        .read_to_end(&mut out)
        .expect("Failed to decompress embedded BarForge Studio HTML");
    out
}

fn js_escape_json(val: &Value) -> String {
    serde_json::to_string(val)
        .unwrap_or_else(|_| "null".to_string())
        .replace("</", "<\\/")
        .replace('\u{2028}', "\\u2028")
        .replace('\u{2029}', "\\u2029")
}

fn main() {
    let mut storage = resolve_storage_location();
    let initial_data = load_saved_data(&storage);
    let html_bytes = Arc::new(decompress_html());

    let desktop_bootstrap = json!({
        "portable": storage.portable,
        "storageLabel": storage.label,
        "storagePath": storage.path.to_string_lossy(),
        "initialData": initial_data,
        "builtBy": "n8s.com.au"
    });
    let init_script = format!(
        "window.__BARFORGE_DESKTOP__ = {};",
        js_escape_json(&desktop_bootstrap)
    );

    let event_loop = EventLoopBuilder::<UserEvent>::with_user_event().build();
    let proxy = event_loop.create_proxy();

    let window_icon = Icon::from_rgba(ICON_RGBA_64.to_vec(), 64, 64).ok();

    let window = WindowBuilder::new()
        .with_title("BarForge Studio · Built by n8s.com.au")
        .with_inner_size(LogicalSize::new(1280.0, 840.0))
        .with_min_inner_size(LogicalSize::new(420.0, 560.0))
        .with_window_icon(window_icon)
        .build(&event_loop)
        .expect("Failed to create application window");

    let mut web_context = WebContext::new(Some(webview_cache_dir()));
    let html_for_proto = Arc::clone(&html_bytes);

    let webview_res = WebViewBuilder::with_web_context(&mut web_context)
        .with_clipboard(true)
        .with_custom_protocol("barforge".into(), move |_webview_id, _req| {
            Response::builder()
                .status(200)
                .header(CONTENT_TYPE, "text/html; charset=utf-8")
                .body(Cow::Owned((*html_for_proto).clone()))
                .unwrap()
        })
        .with_initialization_script(&init_script)
        .with_ipc_handler(move |req| {
            let _ = proxy.send_event(UserEvent::Ipc(req.body().to_string()));
        })
        .with_navigation_handler(|url: String| {
            if url.starts_with("barforge://")
                || url.starts_with("http://barforge.localhost")
                || url.starts_with("https://barforge.localhost")
                || url.starts_with("https://www.youtube.com/embed/")
                || url.starts_with("https://www.youtube-nocookie.com/embed/")
                || url.starts_with("https://w.soundcloud.com/player/")
                || url == "about:blank"
            {
                true
            } else {
                open_external_url(&url);
                false
            }
        })
        .with_new_window_req_handler(|url: String| {
            open_external_url(&url);
            false
        })
        .with_url("barforge://localhost")
        .build(&window);

    let webview = match webview_res {
        Ok(wv) => wv,
        Err(e) => {
            #[cfg(target_os = "windows")]
            show_error_dialog(
                "BarForge Studio — WebView2 Required",
                &format!(
                    "BarForge Studio could not initialize Microsoft Edge WebView2.\n\n\
                     Please install the free Microsoft Edge WebView2 Runtime from Microsoft and relaunch.\n\n\
                     Details: {}",
                    e
                ),
            );
            return;
        }
    };

    event_loop.run(move |event, _, control_flow| {
        *control_flow = ControlFlow::Wait;

        match event {
            Event::WindowEvent {
                event: WindowEvent::CloseRequested,
                ..
            } => {
                *control_flow = ControlFlow::Exit;
            }
            Event::UserEvent(UserEvent::Ipc(raw)) => {
                if let Ok(msg) = serde_json::from_str::<IpcMessage>(&raw) {
                    match msg {
                        IpcMessage::Save { payload } => {
                            let res = save_with_fallback(&mut storage, &payload);
                            let ok = res.is_ok();
                            let label_js = js_escape_json(&Value::String(storage.label.clone()));
                            let path_js = js_escape_json(&Value::String(
                                storage.path.to_string_lossy().into_owned(),
                            ));
                            let script = format!(
                                "if(window.__barforgeSaveResult) window.__barforgeSaveResult({},{},{});",
                                ok, label_js, path_js
                            );
                            let _ = webview.evaluate_script(&script);
                        }
                        IpcMessage::SaveFile {
                            filename,
                            content,
                        } => {
                            let mut dlg = rfd::FileDialog::new().set_file_name(&filename);
                            if filename.ends_with(".json") {
                                dlg = dlg.add_filter("JSON Songbook", &["json"]);
                            } else if filename.ends_with(".md") {
                                dlg = dlg.add_filter("Markdown", &["md"]);
                            } else {
                                dlg = dlg.add_filter("Text File", &["txt"]);
                            }
                            if let Some(save_path) = dlg.save_file() {
                                let notice = match fs::write(&save_path, content.as_bytes()) {
                                    Ok(()) => format!(
                                        "Saved {}",
                                        save_path
                                            .file_name()
                                            .map(|n| n.to_string_lossy().into_owned())
                                            .unwrap_or(filename)
                                    ),
                                    Err(e) => format!("Could not save file: {}", e),
                                };
                                let script = format!(
                                    "if(window.__barforgeNotify) window.__barforgeNotify({});",
                                    js_escape_json(&Value::String(notice))
                                );
                                let _ = webview.evaluate_script(&script);
                            }
                        }
                        IpcMessage::OpenExternal { url } => {
                            open_external_url(&url);
                        }
                        IpcMessage::OpenSaveFolder => {
                            open_save_folder(&storage.path);
                        }
                    }
                }
            }
            _ => {}
        }
    });
}
