use flate2::{write::GzEncoder, Compression};
use std::env;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;

fn main() {
    let manifest_dir = PathBuf::from(env::var("CARGO_MANIFEST_DIR").unwrap());
    let html_path = manifest_dir.join("..").join("barforge-studio.html");
    let icon_path = manifest_dir.join("assets").join("icon.ico");

    println!("cargo:rerun-if-changed={}", html_path.display());
    println!("cargo:rerun-if-changed={}", icon_path.display());

    // Compress the standalone offline HTML into OUT_DIR/app.html.gz
    let html = fs::read(&html_path)
        .unwrap_or_else(|e| panic!("Failed to read {}: {}", html_path.display(), e));
    let out_dir = PathBuf::from(env::var("OUT_DIR").unwrap());
    let gz_path = out_dir.join("app.html.gz");
    let gz_file = File::create(&gz_path).expect("Failed to create app.html.gz");
    let mut encoder = GzEncoder::new(gz_file, Compression::best());
    encoder.write_all(&html).expect("Failed to compress HTML");
    encoder.finish().expect("Failed to finish gzip stream");

    // Embed Windows application icon + PE Version Metadata crediting n8s.com.au
    if cfg!(target_os = "windows") {
        let mut res = winresource::WindowsResource::new();
        res.set_icon(icon_path.to_str().unwrap());
        res.set("ProductName", "BarForge Studio");
        res.set(
            "FileDescription",
            "BarForge Studio — Portable Lyric Workbench (Built by n8s.com.au)",
        );
        res.set("CompanyName", "n8s.com.au");
        res.set("LegalCopyright", "Built by n8s.com.au");
        res.set("OriginalFilename", "BarForge-Studio.exe");
        res.set("InternalName", "BarForge-Studio");
        res.compile().expect("Failed to compile Windows resources");
    }
}
