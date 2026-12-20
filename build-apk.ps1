# Rebuild BarForge Studio Android offline bundle + APK (sideload) + AAB (Google Play Store)
param(
    [switch]$DebugBuild
)

$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root

# Locate JDK if JAVA_HOME is not yet set in the current shell
if (-not $env:JAVA_HOME -or -not (Test-Path (Join-Path $env:JAVA_HOME "bin\java.exe"))) {
    $jdkCandidates = @(
        Get-ChildItem "C:\Program Files\Eclipse Adoptium\jdk-*" -Directory -ErrorAction SilentlyContinue | Sort-Object Name -Descending
        Get-ChildItem "C:\Program Files\Java\jdk-*" -Directory -ErrorAction SilentlyContinue | Sort-Object Name -Descending
        Get-ChildItem "C:\Program Files\Microsoft\jdk-*" -Directory -ErrorAction SilentlyContinue | Sort-Object Name -Descending
    ) | Where-Object { $_ -and (Test-Path (Join-Path $_.FullName "bin\java.exe")) }

    if ($jdkCandidates.Count -gt 0) {
        $env:JAVA_HOME = $jdkCandidates[0].FullName
        $env:PATH = "$(Join-Path $env:JAVA_HOME 'bin');$env:PATH"
    } else {
        throw "Could not find a JDK installation. Install Temurin JDK 21 or set JAVA_HOME."
    }
}

Write-Host "1/3 Rebuilding Android offline HTML asset..." -ForegroundColor Cyan
node build.js --android
if ($LASTEXITCODE -ne 0) { throw "node build.js --android failed with exit code $LASTEXITCODE" }

if ($DebugBuild) {
    Write-Host "2/3 Building BarForge Studio Debug APK..." -ForegroundColor Cyan
    Push-Location "android"
    try {
        .\gradlew.bat assembleDebug
        if ($LASTEXITCODE -ne 0) { throw "Gradle assembleDebug failed with exit code $LASTEXITCODE" }
    } finally {
        Pop-Location
    }

    Write-Host "3/3 Staging dist/BarForge-Studio-debug.apk..." -ForegroundColor Cyan
    if (-not (Test-Path "dist")) { New-Item -ItemType Directory -Path "dist" | Out-Null }
    Copy-Item -Path "android/app/build/outputs/apk/debug/app-debug.apk" -Destination "dist/BarForge-Studio-debug.apk" -Force
    $apk = Get-Item "dist/BarForge-Studio-debug.apk"
    Write-Host ("Done! Built {0} ({1:N2} MB)" -f $apk.FullName, ($apk.Length / 1MB)) -ForegroundColor Green
} else {
    $hasKeystore = Test-Path "android/keystore.properties"
    if (-not $hasKeystore) {
        Write-Host "Note: android/keystore.properties not found; signing release build with debug key for local testing. Run .\android\create-keystore.ps1 before uploading to Google Play." -ForegroundColor Yellow
    }

    Write-Host "2/3 Building BarForge Studio Release APK + Play Store AAB..." -ForegroundColor Cyan
    Push-Location "android"
    try {
        .\gradlew.bat assembleRelease bundleRelease
        if ($LASTEXITCODE -ne 0) { throw "Gradle release build failed with exit code $LASTEXITCODE" }
    } finally {
        Pop-Location
    }

    Write-Host "3/3 Staging dist/BarForge-Studio.apk and dist/BarForge-Studio.aab..." -ForegroundColor Cyan
    if (-not (Test-Path "dist")) { New-Item -ItemType Directory -Path "dist" | Out-Null }
    Copy-Item -Path "android/app/build/outputs/apk/release/app-release.apk" -Destination "dist/BarForge-Studio.apk" -Force
    Copy-Item -Path "android/app/build/outputs/bundle/release/app-release.aab" -Destination "dist/BarForge-Studio.aab" -Force

    $apk = Get-Item "dist/BarForge-Studio.apk"
    $aab = Get-Item "dist/BarForge-Studio.aab"
    Write-Host ("Done! Built {0} ({1:N2} MB) and {2} ({3:N2} MB)" -f $apk.FullName, ($apk.Length / 1MB), $aab.FullName, ($aab.Length / 1MB)) -ForegroundColor Green
}
