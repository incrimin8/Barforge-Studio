# BarForge Studio

**All-in-one offline-first lyric workbench, phonetic rhyme studio, built-in beat player, and BYOK Gemini AI lyric extractor.**
https://barforge-studio.web.app/ - Firebase web app version

Built by **[n8s.com.au](https://n8s.com.au)**.

---

## Features

- **Full Song Sheet Canvas** — Write Verse, Pre-Chorus, Hook, Chorus, Bridge, Outro, or custom sections stacked on one page or in Single Focus mode, with drag-free reorder, collapse, duplicate, and quick-add controls.
- **Built-in Beat & Instrumental Deck** — Upload local **MP3, WAV, M4A, OGG, or FLAC** beats to play 100% offline while writing, complete with **A–B section looping**, playback speed (`0.75×`–`1.25×`), volume control, per-song IndexedDB persistence, and client-side **Auto-BPM Detection**. Or paste a **YouTube** or **SoundCloud** instrumental link to play inline in a compact mini-player.
- **AI Lyrics Extraction & Auto-Sectioning (Bring Your Own Gemini Key)** — Upload an MP3/WAV track or paste a public YouTube link and let Gemini listen, transcribe vocals bar-by-bar, detect BPM/key, and split everything into Verse, Pre-Chorus, Hook, Chorus, Bridge, and Outro. Your Gemini API key stays strictly on your device. Also includes a **100% Offline Auto-Sectioner** for raw pasted lyrics (no API key required).
- **Live Syllable Counter & Cadence Meter** — Every bar displays its bar number, live syllable count, and target-syllable cadence highlighting. Click any word to inspect syllables or **Shift+Click** (or use **Tune syl**) to override how you pronounce bent words and slang across all your songs.
- **105,412-Word Offline Phonetic Rhyme Studio** — Instant **Perfect**, **Near**, **Family**, **Phrases**, and **Starts With** (alliteration) matches filtered by syllable count (`All`, `1`, `2`, `3`, `4+`), plus live end-rhyme and internal-rhyme color highlighting right inside the editor.
- **Songwriter Thesaurus & Mood Packs** — Vivid swaps, imagery/metaphors, contrasts, and themed songwriting mood packs with syllable counts on every chip.
- **Word Bank, Scratchpad & Draft Snapshots** — Save favorite rhymes per song, jot down stray bars in the scratchpad, and capture point-in-time song drafts you can restore anytime.
- **Analyze Dashboard** — Per-section rhyme schemes, pocket consistency meters, vocabulary richness, top repeated motifs, and estimated runtime at your song's BPM.
- **Built-in Web Audio BPM Metronome** — Adjustable 40–220 BPM click track with **Tap Tempo** and visual beat indicator.
- **Light & Dark Studio Themes** — Clean paper-and-ink light mode and low-glare dark studio mode, plus print-ready lyric sheets and `.txt`, `.md`, and `.json` Songbook export/import.

---

## Quick Start

### Option 1: Portable Windows App (`BarForge-Studio.exe`)

1. Download **`dist/BarForge-Studio.exe`** (~1.56 MB — single standalone executable, no installer or extra DLLs required).
2. Place it anywhere you like — your Desktop, a USB drive, or a synced folder (OneDrive / Dropbox / Google Drive) — and double-click to run.

**How Portable Saving Works on Any Computer:**
- BarForge Studio automatically saves your entire Songbook (songs, drafts, word banks, BPMs, keys, syllable overrides, and theme) to **`barforge-data.json`** in the **same folder as `BarForge-Studio.exe`**, using atomic writes and a `barforge-data.bak.json` safety backup.
- Copy the folder (or keep it on a USB drive / cloud folder) and open `BarForge-Studio.exe` on any Windows 10/11 PC — all your songs come with you.
- If the `.exe` is placed in a read-only folder (such as `C:\Program Files`), it automatically falls back to `%APPDATA%\BarForge Studio\barforge-data.json`.
- Click **Songbook → Open Save Folder** anytime to view your save file.

> **Requirement:** Windows 10 or Windows 11 with Microsoft Edge WebView2 Runtime (pre-installed on all Windows 11 and modern Windows 10 systems).

### Option 2: Standalone Offline Web App (`barforge-studio.html`)

Open **`barforge-studio.html`** directly in any modern browser (desktop or mobile) — no server or internet connection required. Songs save locally in browser storage (`localStorage`), with `.json` backup/import available in the **Songbook** menu.

### Option 3: Android App (`BarForge-Studio.apk` / Play Store `.aab`)

- Install **`dist/BarForge-Studio.apk`** directly on Android 7.0+ (API 24+) devices, or upload the signed **`dist/BarForge-Studio.aab`** (`v1.1.0`, `versionCode 2`) for Google Play Console (`au.com.n8s.barforgestudio`).
- Offline-first writing room, 105k rhyme studio, local MP3/WAV beat player, native Android Share Sheet, and native Storage Access Framework Save/Import (`.txt`, `.md`, `.json`, audio), plus optional YouTube/SoundCloud embeds and BYOK Gemini AI lyric extraction.

---

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl + K` | Focus Rhyme Studio search |
| `Ctrl + Shift + E` | Open Full Lyrics & Export dialog |
| `Alt + M` | Toggle BPM Metronome |
| `Alt + B` | Toggle Beat & Instrumental Deck |
| `Alt + P` | Play / Pause loaded local beat |
| `Alt + H` | Cycle rhyme highlighting (`End` → `All` → `Off`) |
| `Shift + Click` on a word chip | Customize syllable count for that word |

---

## Building from Source

### Prerequisites
- **Web / Offline HTML bundle:** [Node.js](https://nodejs.org/) (v18+)
- **Windows `.exe` desktop wrapper:** [Rust toolchain](https://rustup.rs/) (`x86_64-pc-windows-msvc`) + Visual Studio C++ Build Tools (with Windows SDK)
- **Android `.apk` / Play Store `.aab`:** JDK 21 (Eclipse Temurin) + Android SDK (Platform 36 & Build-Tools 36.0.0)

### Rebuild Offline HTML Only
```bash
node build.js
```
This compiles `src/index.html`, `src/styles.css`, `src/app.js`, and `dict-extract.js` into `barforge-studio.html`.

### Rebuild HTML + Standalone Portable `BarForge-Studio.exe`
```powershell
.\build-exe.ps1
```
This rebuilds `barforge-studio.html`, syncs `firebase/public/index.html` and `firebase/public/favicon.ico`, compiles the Rust desktop wrapper in `desktop/` (with static CRT `+crt-static`, LTO, gzip-compressed embedded HTML, custom icon, and Windows metadata), and outputs **`dist/BarForge-Studio.exe`**.

### Build Android `.apk` + Play Store `.aab`
```powershell
.\build-apk.ps1
```
This rebuilds `android/app/src/main/assets/index.html` with Android native bridges enabled, compiles the minified Android WebView shell in `android/` (targeting API 36), and outputs **`dist/BarForge-Studio.apk`** and **`dist/BarForge-Studio.aab`**.

Before uploading `.aab` to Google Play Console, generate your private upload keystore once (gitignored):
```powershell
.\android\create-keystore.ps1
.\build-apk.ps1
```

### Deploy Web Version to Firebase Hosting
```powershell
.\firebase\deploy-barforge.ps1
```

---

## Project Structure

```text
barforge-studio/
├── src/
│   ├── index.html          # App markup template
│   ├── styles.css          # Studio light/dark themes, responsive & print CSS
│   └── app.js              # Phonetic engine, syllable counter, UI & desktop storage bridge
├── desktop/
│   ├── .cargo/config.toml  # Static CRT (+crt-static) for zero extra DLL dependencies
│   ├── assets/             # Generated BarForge Studio Windows icon assets
│   ├── src/main.rs         # Native tao/wry WebView2 shell & portable barforge-data.json storage
│   ├── build.rs            # Embeds gzipped HTML, icon & Windows PE metadata
│   ├── gen-icon.js         # Generates multi-size icon.ico & 64x64 RGBA window icon
│   ├── Cargo.toml
│   └── Cargo.lock
├── android/
│   ├── app/
│   │   ├── src/main/kotlin/au/com/n8s/barforgestudio/MainActivity.kt
│   │   ├── src/main/res/   # Adaptive BarForge launcher icons & themes
│   │   ├── build.gradle.kts
│   │   └── proguard-rules.pro
│   ├── gen-android-icons.js  # Generates mipmap icons, adaptive foreground & 512x512 Play Store icon
│   ├── create-keystore.ps1   # Generates private Google Play upload keystore (gitignored)
│   ├── play-store-icon-512.png
│   └── play-store-feature-graphic-1024x500.png
├── dist/
│   ├── BarForge-Studio.exe # Pre-built standalone portable Windows executable
│   ├── BarForge-Studio.apk # Pre-built Android APK (sideloadable)
│   └── BarForge-Studio.aab # Android App Bundle (Google Play Store format)
├── firebase/
│   ├── public/
│   │   ├── index.html      # Firebase Hosting bundle (synced with desktop app)
│   │   ├── privacy.html    # Public Privacy Policy page (/privacy) for Google Play Store
│   │   └── favicon.ico     # BarForge Studio site icon
│   ├── firebase.json       # Firebase Hosting configuration
│   ├── .firebaserc         # Firebase project binding
│   └── deploy-barforge.ps1 # Firebase Hosting rebuild & deployment script
├── barforge-studio.html    # Self-contained offline HTML build
├── dict-extract.js         # Embedded 105,412-word Flite phonetic rhyme dictionary
├── build.js                # Builds barforge-studio.html & Android assets from src/
├── build-exe.ps1           # One-command build for HTML + dist/BarForge-Studio.exe
└── build-apk.ps1           # One-command build for Android APK + Play Store AAB
```

---

## Credits & Licenses

- **Built by:** [n8s.com.au](https://n8s.com.au)
- **Offline Phonetic Dictionary:** Powered by the embedded CMU/Flite phonetic dictionary (105,412 words). Full third-party dictionary notices and licenses are included inside the app under **Songbook → Dictionary credits & licenses**.
