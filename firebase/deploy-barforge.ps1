# Stop on any error
$ErrorActionPreference = "Stop"

$ProjectId = "barforge-studio"
$FirebaseDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = Split-Path -Parent $FirebaseDir
$BuildScript = Join-Path $RepoRoot "build.js"
$SourceHtml = Join-Path $RepoRoot "barforge-studio.html"
$SourceIcon = Join-Path $RepoRoot "desktop\assets\icon.ico"
$PublicDir = Join-Path $FirebaseDir "public"
$TargetHtml = Join-Path $PublicDir "index.html"
$TargetIcon = Join-Path $PublicDir "favicon.ico"

# 1. Rebuild barforge-studio.html from src/ so web stays in sync with the Rust desktop app
if ((Test-Path $BuildScript) -and (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "Rebuilding barforge-studio.html from src/..." -ForegroundColor Cyan
    Push-Location $RepoRoot
    try {
        node build.js
        if ($LASTEXITCODE -ne 0) { throw "node build.js failed with exit code $LASTEXITCODE" }
    } finally {
        Pop-Location
    }
}

if (-not (Test-Path $SourceHtml)) {
    throw "Could not find barforge-studio.html in $RepoRoot"
}

# 2. Stage the built HTML and favicon into firebase\public\
if (-not (Test-Path $PublicDir)) {
    New-Item -ItemType Directory -Path $PublicDir | Out-Null
}
Copy-Item -Path $SourceHtml -Destination $TargetHtml -Force
if (Test-Path $SourceIcon) {
    Copy-Item -Path $SourceIcon -Destination $TargetIcon -Force
}

# 3. Write firebase.json for Hosting (cleanUrls + SPA rewrite enabled)
$FirebaseJson = @'
{
  "hosting": {
    "public": "public",
    "cleanUrls": true,
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
'@
Set-Content -Path (Join-Path $FirebaseDir "firebase.json") -Value $FirebaseJson -Encoding UTF8

# 4. Bind this folder explicitly to the barforge-studio Firebase project
$Firebaserc = @"
{
  "projects": {
    "default": "$ProjectId"
  }
}
"@
Set-Content -Path (Join-Path $FirebaseDir ".firebaserc") -Value $Firebaserc -Encoding UTF8

# 5. Deploy hosting to barforge-studio from inside the firebase/ folder
Push-Location $FirebaseDir
try {
    firebase deploy --only hosting --project $ProjectId
    if ($LASTEXITCODE -ne 0) { throw "firebase deploy failed with exit code $LASTEXITCODE" }
} finally {
    Pop-Location
}
