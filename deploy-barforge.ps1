# Stop on any error
$ErrorActionPreference = "Stop"

$ProjectId = "barforge-studio"
$ProjectDir = Get-Location
$SourceHtml = Join-Path $ProjectDir "barforge-studio.html"
$PublicDir = Join-Path $ProjectDir "public"
$TargetHtml = Join-Path $PublicDir "index.html"

if (-not (Test-Path $SourceHtml)) {
    throw "Could not find barforge-studio.html in $ProjectDir"
}

# 1. Stage the built HTML file into public\index.html
if (-not (Test-Path $PublicDir)) {
    New-Item -ItemType Directory -Path $PublicDir | Out-Null
}
Copy-Item -Path $SourceHtml -Destination $TargetHtml -Force

# 2. Write firebase.json for Hosting (SPA rewrite enabled)
$FirebaseJson = @'
{
  "hosting": {
    "public": "public",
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
Set-Content -Path (Join-Path $ProjectDir "firebase.json") -Value $FirebaseJson -Encoding UTF8

# 3. Bind this folder explicitly to the barforge-studio Firebase project
$Firebaserc = @"
{
  "projects": {
    "default": "$ProjectId"
  }
}
"@
Set-Content -Path (Join-Path $ProjectDir ".firebaserc") -Value $Firebaserc -Encoding UTF8

# 4. Deploy hosting to barforge-studio
firebase deploy --only hosting --project $ProjectId