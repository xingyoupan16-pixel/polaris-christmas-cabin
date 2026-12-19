$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$wix=if($env:POLARIS_WIX){$env:POLARIS_WIX}else{'tools\wix'}
$compiler=Join-Path $env:windir 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$image=if($env:POLARIS_MEMORY){$env:POLARIS_MEMORY}else{'..\studio\assets\memory.jpg'}
& $compiler /nologo /codepage:65001 /reference:System.Drawing.dll '/out:stage\Banner.exe' 'src\windows\Banner.cs'
if($LASTEXITCODE -ne 0){exit 1}
& .\stage\Banner.exe $image
if($LASTEXITCODE -ne 0){exit 1}
& "$wix\candle.exe" -nologo -arch x64 -out 'stage\install.wixobj' 'src\windows\Install.wxs'
if($LASTEXITCODE -ne 0){exit 1}
& "$wix\light.exe" -nologo -sval -spdb -ext "$wix\WixUIExtension.dll" -cultures:zh-CN -out 'stage\Polaris.msi' 'stage\install.wixobj'
if($LASTEXITCODE -ne 0){exit 1}
Get-Item -LiteralPath stage/Polaris.msi|Select-Object Name,Length
