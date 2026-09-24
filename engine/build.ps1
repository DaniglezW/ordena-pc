$ErrorActionPreference = "Stop"
$engineDir = $PSScriptRoot
$root = Split-Path $engineDir -Parent
$publicDir = Join-Path $root "public"
New-Item -ItemType Directory -Force -Path $publicDir | Out-Null

Push-Location $engineDir
try {
  node generate-blob.mjs
} finally {
  Pop-Location
}

$blob = [System.IO.File]::ReadAllText((Join-Path $engineDir "ConfigBlob.cs"), [System.Text.Encoding]::UTF8)
$main = [System.IO.File]::ReadAllText((Join-Path $engineDir "Organizador.cs"), [System.Text.Encoding]::UTF8)
$source = $main + "`r`n" + $blob
$out = Join-Path $publicDir "Organizador.exe"

$refs = @(
  "System.Windows.Forms",
  "System.Drawing"
)

Add-Type -TypeDefinition $source -ReferencedAssemblies $refs -OutputAssembly $out -OutputType WindowsApplication
Write-Host "Compilado: $out"
