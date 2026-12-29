$ErrorActionPreference = "Stop"

$RootDir = Split-Path -Parent $PSScriptRoot
$BackendDir = Join-Path (Split-Path -Parent $RootDir) "cyberguard-backend"
$ExtDir = Join-Path (Split-Path -Parent $RootDir) "cyberguard-extension"

Write-Host "==> [1/5] Frontend lint & TypeScript check"
Push-Location $RootDir
try {
    npm run lint
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    npx tsc --noEmit
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
} finally {
    Pop-Location
}

Write-Host "==> [2/5] Hardcoded hex-color audit (must live in tokens.css only)"
$WebHexHits = Get-ChildItem -Path (Join-Path $RootDir "src") -Recurse -Include *.ts,*.tsx,*.css |
    Where-Object { $_.Name -ne "tokens.css" } |
    Select-String -Pattern "#[0-9a-fA-F]{3,8}\b"
if ($WebHexHits) {
    $WebHexHits | Format-Table -AutoSize
    throw "Hardcoded hex color found outside src/styles/tokens.css"
}

if (Test-Path (Join-Path $ExtDir "src")) {
    $ExtHexHits = Get-ChildItem -Path (Join-Path $ExtDir "src") -Recurse -Include *.ts,*.tsx,*.css,*.html |
        Where-Object { $_.Name -ne "tokens.css" } |
        Select-String -Pattern "#[0-9a-fA-F]{3,8}\b"
    if ($ExtHexHits) {
        $ExtHexHits | Format-Table -AutoSize
        throw "Hardcoded hex color found outside extension tokens.css"
    }
}

Write-Host "==> [3/5] Unsafe HTML / eval() audit"
$UnsafeHits = Get-ChildItem -Path (Join-Path $RootDir "src") -Recurse -Include *.ts,*.tsx |
    Select-String -Pattern "dangerouslySetInnerHTML|\beval\("
if ($UnsafeHits) {
    $UnsafeHits | Format-Table -AutoSize
    throw "Unsafe HTML or eval() usage detected"
}

Write-Host "==> [4/5] Backend security & unit checks"
$MalwareTest = Join-Path $BackendDir "tests\test_malware_and_telemetry.py"
if (Test-Path $MalwareTest) {
    pytest $MalwareTest -q
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

Write-Host "==> [5/5] Optional local SecOps scanners (gitleaks / semgrep / trivy)"
if (Get-Command gitleaks -ErrorAction SilentlyContinue) {
    gitleaks detect --config (Join-Path $RootDir ".gitleaks.toml") --no-git
} else {
    Write-Host "gitleaks not installed locally (skipped)"
}
if (Get-Command semgrep -ErrorAction SilentlyContinue) {
    semgrep scan --config (Join-Path $RootDir ".semgrep.yml") (Join-Path $RootDir "src")
} else {
    Write-Host "semgrep not installed locally (skipped)"
}
if (Get-Command trivy -ErrorAction SilentlyContinue) {
    trivy fs --severity CRITICAL,HIGH $RootDir
} else {
    Write-Host "trivy not installed locally (skipped)"
}

Write-Host "All local security checks passed."
