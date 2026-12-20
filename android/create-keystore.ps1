# Generates a Google Play Store upload keystore and android/keystore.properties (both gitignored)
$ErrorActionPreference = "Stop"

$AndroidDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$KeystorePath = Join-Path $AndroidDir "barforge-upload.jks"
$PropsPath = Join-Path $AndroidDir "keystore.properties"
$Alias = "barforge-upload"

if (Test-Path $KeystorePath) {
    throw "Keystore already exists at $KeystorePath. Back it up safely before replacing it!"
}

$keytool = Get-Command keytool -ErrorAction SilentlyContinue
if (-not $keytool) {
    $jdk = Get-ChildItem "C:\Program Files\Eclipse Adoptium\jdk-*","C:\Program Files\Java\jdk-*","C:\Program Files\Microsoft\jdk-*" -Directory -ErrorAction SilentlyContinue | Sort-Object Name -Descending | Select-Object -First 1
    if ($jdk) {
        $keytool = Join-Path $jdk.FullName "bin\keytool.exe"
    } else {
        throw "keytool.exe not found. Ensure JDK 21 is installed."
    }
} else {
    $keytool = $keytool.Source
}

$secPass = Read-Host "Enter a strong password for your Play Store upload keystore" -AsSecureString
$bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secPass)
$pass = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
[System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)

if ($pass.Length -lt 6) {
    throw "Keystore password must be at least 6 characters."
}

& $keytool -genkeypair -v `
    -keystore $KeystorePath `
    -keyalg RSA -keysize 2048 -validity 10000 `
    -alias $Alias `
    -storepass $pass -keypass $pass `
    -dname "CN=BarForge Studio, O=n8s.com.au, C=AU"

if ($LASTEXITCODE -ne 0) { throw "keytool failed with exit code $LASTEXITCODE" }

$props = @"
storeFile=barforge-upload.jks
storePassword=$pass
keyAlias=$Alias
keyPassword=$pass
"@
[System.IO.File]::WriteAllText($PropsPath, $props, (New-Object System.Text.UTF8Encoding($false)))

Write-Host "Created Play Store upload keystore at $KeystorePath and $PropsPath." -ForegroundColor Green
Write-Host "IMPORTANT: Back up barforge-upload.jks and your password somewhere safe (never commit them to Git)." -ForegroundColor Yellow
