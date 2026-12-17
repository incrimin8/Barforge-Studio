# Rebuild BarForge Studio web bundle + standalone portable BarForge-Studio.exe
$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root

Write-Host "1/3 Rebuilding offline HTML bundle..." -ForegroundColor Cyan
node build.js
if ($LASTEXITCODE -ne 0) { throw "node build.js failed with exit code $LASTEXITCODE" }
if (-not (Test-Path "firebase/public")) { New-Item -ItemType Directory -Path "firebase/public" | Out-Null }
Copy-Item -Path "barforge-studio.html" -Destination "firebase/public/index.html" -Force
if (Test-Path "desktop/assets/icon.ico") {
    Copy-Item -Path "desktop/assets/icon.ico" -Destination "firebase/public/favicon.ico" -Force
}

Write-Host "2/3 Compiling standalone BarForge-Studio.exe (static CRT, LTO)..." -ForegroundColor Cyan
Push-Location "desktop"
try {
    cargo build --release
    if ($LASTEXITCODE -ne 0) { throw "cargo build --release failed with exit code $LASTEXITCODE" }
} finally {
    Pop-Location
}

Write-Host "3/3 Staging dist/BarForge-Studio.exe..." -ForegroundColor Cyan
if (-not (Test-Path "dist")) { New-Item -ItemType Directory -Path "dist" | Out-Null }
Copy-Item -Path "desktop/target/release/barforge-studio.exe" -Destination "dist/BarForge-Studio.exe" -Force

$exe = Get-Item "dist/BarForge-Studio.exe"
Write-Host ("Done! Built {0} ({1:N2} MB)" -f $exe.FullName, ($exe.Length / 1MB)) -ForegroundColor Green
