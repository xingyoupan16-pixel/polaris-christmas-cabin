$ErrorActionPreference="Stop"
[Console]::OutputEncoding=[System.Text.UTF8Encoding]::new()
$HomeDir=(Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
Set-Location -LiteralPath $HomeDir
$Jdk=if($env:POLARIS_JAVA){$env:POLARIS_JAVA}else{"tools/jdk"}
$Build=if($env:POLARIS_BUILD){$env:POLARIS_BUILD}else{"tools/build"}
$Boot=if($env:POLARIS_ANDROID_JAR){$env:POLARIS_ANDROID_JAR}else{"tools/sdk/android.jar"}
$out="stage/droid"
$ext='android'
function Confirm-ExitCode { if($LASTEXITCODE -ne 0){throw "Android build error $LASTEXITCODE"} }
New-Item -ItemType Directory -Force -Path "$out/assets","$out/classes","$out/res/values","$out/dex","private"|Out-Null
Copy-Item -LiteralPath 'stage/mobile.html' -Destination "$out/assets/index.html" -Force
Copy-Item -LiteralPath 'src/android/res/values/app.xml' -Destination "$out/res/values/app.xml" -Force
foreach($pair in @('mdpi:48','hdpi:72','xhdpi:96','xxhdpi:144','xxxhdpi:192')){
 $density,$dim=$pair.Split(':')
 New-Item -ItemType Directory -Force -Path "$out/res/mipmap-$density" | Out-Null
 Copy-Item -LiteralPath "stage/icons/round$dim.png" -Destination "$out/res/mipmap-$density/polaris.png" -Force
}
& "$Build/aapt2.exe" compile --dir "$out/res" -o "$out/res.zip"
Confirm-ExitCode
& "$Build/aapt2.exe" link -I $Boot -o "$out/base.apk" --manifest 'src/android/AndroidManifest.xml' -A "$out/assets" "$out/res.zip"
Confirm-ExitCode
& "$Jdk/bin/javac.exe" '-J-Duser.language=en' -encoding UTF-8 -source 8 -target 8 -bootclasspath "$Build/core-lambda-stubs.jar;$Boot" -d "$out/classes" "src/android/CabinActivity.java"
Confirm-ExitCode
& "$Jdk/bin/jar.exe" --create --file "$out/all.jar" -C "$out/classes" .
Confirm-ExitCode
& "$Jdk/bin/java.exe" -Xmx768m -cp "$Build/lib/d8.jar" com.android.tools.r8.D8 --release --min-api 26 --lib $Boot --output "$out/dex" "$out/all.jar"
Confirm-ExitCode
& "$Jdk/bin/jar.exe" --update --file "$out/base.apk" -C "$out/dex" classes.dex
Confirm-ExitCode
& "$Build/zipalign.exe" -f -p 4 "$out/base.apk" "$out/aligned.apk"
Confirm-ExitCode
$ks='private/android-release.p12'
$pwdFile='private/android-release.dpapi'
if(!(Test-Path -LiteralPath $pwdFile)){
 if(Test-Path -LiteralPath $ks){throw 'Signing key exists, missing password.'}
 $rng=[Security.Cryptography.RandomNumberGenerator]::Create()
 $b=New-Object 'byte[]' 36
 $rng.GetBytes($b);$rng.Dispose()
 $enc=ConvertTo-SecureString -AsPlainText ([Convert]::ToBase64String($b)) -Force
 ConvertFrom-SecureString -SecureString $enc | Set-Content -LiteralPath $pwdFile -Encoding ASCII
}
$secret=ConvertTo-SecureString (Get-Content -LiteralPath $pwdFile -Raw).Trim()
$ptr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
try{
 $env:APP_LOCAL_KEY=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
 if(!(Test-Path -LiteralPath $ks)){
  & "$Jdk/bin/keytool.exe" -genkeypair -keystore $ks -storetype PKCS12 -alias cabin -keyalg RSA -keysize 3072 -validity 10950 -dname "CN=Polaris Christmas Flight" -storepass:env APP_LOCAL_KEY -keypass:env APP_LOCAL_KEY -noprompt
  Confirm-ExitCode
 }
 & "$Jdk/bin/java.exe" -jar "$Build/lib/apksigner.jar" sign --ks $ks --ks-key-alias cabin --ks-pass 'env:APP_LOCAL_KEY' --key-pass 'env:APP_LOCAL_KEY' --v4-signing-enabled false --out 'stage/Polaris.apk' "$out/aligned.apk"
 Confirm-ExitCode
}finally{[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr);$env:APP_LOCAL_KEY=$null}
& "$Jdk/bin/java.exe" -jar "$Build/lib/apksigner.jar" verify --verbose --print-certs stage/Polaris.apk
Confirm-ExitCode
& "$Build/zipalign.exe" -c -p 4 stage/Polaris.apk
Confirm-ExitCode
& "$Build/aapt2.exe" dump badging stage/Polaris.apk | Select-String 'package:|sdkVersion:|targetSdkVersion:|launchable-activity:|uses-permission:|uses-gl-es:'
Confirm-ExitCode
Get-Item -LiteralPath 'stage/Polaris.apk'|Select-Object Name,Length
