# Empaqueta la build de producción para subirla al hosting (ver DEPLOY.md).
# Uso: npm run package  ->  release/luis-pena-portfolio-AAAAMMDD-HHmm.zip
# El zip contiene el CONTENIDO de dist/ (index.html en la raíz), listo para extraer en public_html.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

npm run build
if ($LASTEXITCODE -ne 0) { throw 'La build falló: no se genera el paquete.' }

$dist = Join-Path $root 'dist'
$release = Join-Path $root 'release'
New-Item -ItemType Directory -Force $release | Out-Null

# Carpeta temporal sin los .gitkeep (marcadores de carpeta del repositorio, no son parte del sitio).
$stage = Join-Path ([IO.Path]::GetTempPath()) "lfp-package-$([guid]::NewGuid())"
Copy-Item $dist $stage -Recurse
Get-ChildItem $stage -Recurse -Force -Filter '.gitkeep' | Remove-Item -Force

# Nunca debe salir configuración privada en el paquete.
$secret = Get-ChildItem $stage -Recurse -Force -Filter '*.config.php'
if ($secret) { Remove-Item $stage -Recurse -Force; throw "El paquete contiene configuración privada: $($secret.Name)" }

$zip = Join-Path $release ("luis-pena-portfolio-{0}.zip" -f (Get-Date -Format 'yyyyMMdd-HHmm'))
# Se escribe el zip a mano: Compress-Archive (PowerShell 5.1) guarda rutas con '\' y al extraer en Linux
# (Hostinger) saldrían archivos llamados "assets\x.js". Aquí cada entrada usa '/' e incluye .htaccess.
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
if (Test-Path $zip) { Remove-Item $zip -Force }
$archive = [IO.Compression.ZipFile]::Open($zip, [IO.Compression.ZipArchiveMode]::Create)
try {
  foreach ($file in Get-ChildItem $stage -Recurse -File -Force) {
    $entry = $file.FullName.Substring($stage.Length).TrimStart('\', '/').Replace('\', '/')
    [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $file.FullName, $entry, [IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }
} finally {
  $archive.Dispose()
  Remove-Item $stage -Recurse -Force
}

Write-Host "Paquete listo: $zip"
