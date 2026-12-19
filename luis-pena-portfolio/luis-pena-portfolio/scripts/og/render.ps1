# Genera public/og-image.png (1200x630) a partir de scripts/og/og-image.html con Microsoft Edge headless.
# Uso: npm run og
$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '..\..')
$edge = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw 'No se encontró Microsoft Edge.' }

$html = (Join-Path $PSScriptRoot 'og-image.html') -replace '\\', '/'
$out = Join-Path $root 'public\og-image.png'
$profile = Join-Path $env:TEMP 'lfp-og-edge-profile'

& $edge --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 `
  --user-data-dir="$profile" --window-size=1200,630 --virtual-time-budget=3000 `
  --screenshot="$out" "file:///$html" | Out-Null
Start-Sleep -Milliseconds 500
if (-not (Test-Path $out)) { throw 'Edge no generó la imagen.' }
Write-Output "OK: $out ($((Get-Item $out).Length) bytes)"
