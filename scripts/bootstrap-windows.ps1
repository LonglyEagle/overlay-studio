param([ValidateSet('install','start','doctor')][string]$Action='start')
$ErrorActionPreference='Stop'
[Console]::OutputEncoding=[Text.Encoding]::UTF8
$studioRoot=Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $studioRoot
$node=Join-Path $studioRoot '.runtime\node\node.exe'
if(!(Test-Path -LiteralPath $node)){
  $existing=Get-Command node.exe -ErrorAction SilentlyContinue
  if($existing){
    & $existing.Source -e 'let[a,b]=process.versions.node.split(".").map(Number);process.exit((a>22||a===22&&b>=18)&&process.arch==="x64"?0:1)'
    if($LASTEXITCODE -eq 0){$node=$existing.Source}
  }
}
if(!(Test-Path -LiteralPath $node)){
  # x64 also runs on Windows ARM64 through Windows' supported x64 emulation;
  # the bundled FFmpeg npm dependency publishes Windows x64 binaries.
  if($env:PROCESSOR_ARCHITECTURE -eq 'x86' -and !$env:PROCESSOR_ARCHITEW6432){throw 'Windows 64-bit is required.'}
  $version='v24.22.3'
  $archive="node-$version-win-x64.zip"
  $expected='e612af99f626ab415ea225af6bce5c971feb448cb5cae250bb1c3fa50c5f7d9f'
  $downloads=Join-Path $studioRoot '.runtime\downloads'
  New-Item -ItemType Directory -Path $downloads -Force | Out-Null
  $download=Join-Path $downloads ($archive+'.part')
  [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
  Write-Host 'Downloading official Node.js runtime (first run needs Internet)...'
  Invoke-WebRequest -UseBasicParsing -Uri "https://nodejs.org/dist/$version/$archive" -OutFile $download
  if((Get-FileHash -LiteralPath $download -Algorithm SHA256).Hash.ToLowerInvariant() -ne $expected){throw 'Download checksum failed. Please retry installation.'}
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  [IO.Compression.ZipFile]::ExtractToDirectory($download,(Join-Path $studioRoot '.runtime'))
  Move-Item -LiteralPath (Join-Path $studioRoot ".runtime\node-$version-win-x64") -Destination (Join-Path $studioRoot '.runtime\node')
  $node=Join-Path $studioRoot '.runtime\node\node.exe'
}
$env:PATH=(Split-Path -Parent $node)+';'+$env:PATH
$launcher=Join-Path $studioRoot 'scripts\studio-launcher.mjs'
switch($Action){
  'install' { & $node $launcher --install }
  'doctor' { & $node $launcher --doctor }
  default { & $node $launcher }
}
exit $LASTEXITCODE
