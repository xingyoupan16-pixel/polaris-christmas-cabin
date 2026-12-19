$ErrorActionPreference='Stop'
$root=(Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
Set-Location -LiteralPath $root
$p='stage\win'
New-Item -ItemType Directory -Force -Path $p,'stage\verified' | Out-Null
$compiler=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$wv=if($env:POLARIS_WEBVIEW){$env:POLARIS_WEBVIEW}else{'tools/wv'}
foreach ($file in @('Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll')){
  Copy-Item -LiteralPath "$wv/lib/net462/$file" -Destination $p -Force
}
Copy-Item -LiteralPath "$wv/runtimes/win-x64/native/WebView2Loader.dll","$wv/LICENSE.txt","$wv/NOTICE.txt" -Destination $p -Force
Copy-Item -LiteralPath 'stage/desktop.html' -Destination "$p\Cabin.html" -Force
$flags=@('/win32icon:stage\icons\polaris.ico','/nologo','/codepage:65001','/platform:x64','/optimize+','/reference:System.Drawing.dll','/reference:System.Windows.Forms.dll')
$refs=@("/reference:$p\Microsoft.Web.WebView2.Core.dll","/reference:$p\Microsoft.Web.WebView2.WinForms.dll","/win32manifest:src\windows\Flight.manifest")
& $compiler @flags @refs /target:winexe /main:Flight "/out:$p\Polaris.exe" src\windows\Polaris.cs
if($LASTEXITCODE -ne 0){exit 1}
$image=if($env:POLARIS_MEMORY){$env:POLARIS_MEMORY}else{'..\studio\assets\memory.jpg'}
$lan=@('/resource:stage\mobile.html,polaris.game',"/resource:$image,polaris.jpg")
& $compiler @flags @lan '/target:winexe' '/main:StartPoint' "/out:$p\PhoneLink.exe" src\windows\LocalPlay.cs
if($LASTEXITCODE -ne 0){exit 1}
& $compiler @flags @lan '/target:exe' '/main:TestLocal' '/out:stage\verified/TestLocal.exe' src\windows\LocalPlay.cs src\windows\TestLocal.cs
if($LASTEXITCODE -ne 0){exit 1}
Copy-Item -Path "$p\*.dll","$p\*.html" -Destination stage\verified -Force
& $compiler @flags @refs '/target:exe' '/define:VERIFY' '/main:Flight' '/out:stage\verified/Check.exe' src\windows\Polaris.cs
if($LASTEXITCODE -ne 0){exit 1}
Get-ChildItem -LiteralPath $p|Select-Object Name,Length
