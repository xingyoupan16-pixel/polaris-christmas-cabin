# 原生打包

下列命令都从仓库根目录执行。先按 README 生成电脑和手机 HTML。仓库已提供所需图标，无需额外处理。

## iPhone 与 Xcode

安装 Python 3.12，在项目根目录执行以下命令。

```sh
python native/src/xcode.py
```

macOS 也可以用 `python3`。脚本仅用标准库，直接生成 `native/stage/Polaris-Xcode.zip` 和 `native/stage/Xcode/Polaris/Polaris.xcodeproj`。用 Mac 上的 Xcode 选择自己的 Team 和唯一的 Bundle Identifier，按目标设备配置签名。生成工程无需预先生成 IPA。

若要从 Windows 交叉编译未签名的 ARM64 测试包，另需 Python 3.12、LIEF 0.16.7、Zig 0.13.0 的 Clang 和支持 Darwin 的 LLVM LLD 23。将 `POLARIS_ZIG` 和 `POLARIS_LLD` 指向 zig 和 rust-lld 可执行文件，运行 `python native/src/build-ios.py`。生成的 `native/stage/Polaris-unsigned.ipa` 仍需有效签名才能安装。

## Android

在 Windows 准备 JDK 17、Android SDK Platform 36 和 Build Tools 36.0.0。可通过 PowerShell 的环境变量传入本机路径。

| 变量 | 内容 |
| --- | --- |
| POLARIS_JAVA | JDK 根目录 |
| POLARIS_BUILD | Android SDK 的 build-tools/36.0.0 目录 |
| POLARIS_ANDROID_JAR | platforms/android-36/android.jar 完整路径 |

运行 `./native/src/build-android.ps1`，结果在 `native/stage/Polaris.apk`。脚本首次运行会生成本机签名材料。备份 `native/private/` 并妥善保管，切勿提交到仓库或发送给他人。不同密钥签名的同包名应用无法直接覆盖安装，分支版本请使用自己的标识和签名。

## Windows x64

准备 .NET Framework C# 编译器、Microsoft.Web.WebView2 1.0.4402.50 NuGet 包和 WiX 3.14.1。将 NuGet 解压到 `native/tools/wv`，WiX 二进制解压到 `native/tools/wix`，也可用 `POLARIS_WEBVIEW`、`POLARIS_WIX` 指定路径。

```powershell
./native/src/build-win.ps1
./native/src/build-msi.ps1
```

输出为 `native/stage/Polaris.msi`，需要 WebView2 运行时。安装包按当前用户安装。对外发布衍生版本时请更新 Product 标识和版本号。桌面端可另行开启局域网分享，仅提供内置游戏页。只在信任的网络内开启，用完关闭。

## 自定义图标

图标脚本与常规构建分离。如需重新绘制，使用可解析 `sharp` 0.35.5 的 Node 环境运行 `node native/src/icon.cjs`，再重新打包。图标脚本会更新 `native/icons/` 内的各尺寸文件。
