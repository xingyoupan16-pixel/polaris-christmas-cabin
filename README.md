# 北辰号 · 圣诞夜航

**Polaris Christmas Cabin** · An offline, interactive 3D Christmas cabin built with Three.js and Web Audio.

一艘漂在地球和月球之间的飞船，五份礼物，一封等你拆开的信。可以坐在窗边等驯鹿飞过，也可以关掉重力，跟着玩偶一起飘起来。

![北辰号船舱、圣诞树和窗外的地球](docs/cabin.jpg)

开源版包含五位原创乘客和 Web Audio 音乐盒《星夜小调》。桌面和手机使用同一套场景及交互逻辑。网页打包后全部资源内嵌，运行时无需服务端、账号或外部 CDN。

[![五位乘客的舱内合照](studio/compact/memory.webp)](studio/assets/memory.jpg)

## 构建和自测

推荐 Node.js 22 或 24、pnpm 11。在包含 `package.json` 的项目根目录执行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm test
```

初次安装依赖需要网络或已有的包缓存。构建完成后双击以下文件即可游玩，浏览器需启用 WebGL 2。

| 生成文件 | 用途 |
| --- | --- |
| `native/stage/desktop.html` | 电脑高清版，支持 Spark 粒子 |
| `native/stage/mobile.html` | 轻量横屏版，使用压缩纹理和触控摇杆 |
| `native/qa/test.html` | 开发调试，带场景测试入口，请勿当成正式版分发 |

`pnpm test` 会检查输出脚本语法、贴图、配乐、核心界面和外部资源依赖。改动源码后重新构建。直接修改生成的 HTML 会在下次构建时丢失。

## 操作

| 想做什么 | 电脑 | 手机 |
| --- | --- | --- |
| 移动、环视 | WASD、按住鼠标拖动 | 横放手机，左侧摇杆移动，右侧滑动环视 |
| 拆礼物、查看收藏 | 点击礼盒，再点左下角礼物图标 | 轻触礼盒，再点左下角数量 |
| 漫游、失重、出舱 | T、G、E | 点顶部对应图标 |
| 查看船外 | 拖动环绕，滚轮缩放，E 回舱 | 单指拖动，双指缩放，点返回按钮 |
| 声音 | M 暂停或恢复，也可点音符 | 点音符调整音量或选择本机歌曲 |

第一次点击或触摸会激活音乐。点圣诞树看铃铛散落，点窗户找雪橇，试着掀开被子、拉抽屉、摇圣诞袜。五份礼物全部拆开后，点「来信」读地球寄来的信。

## 代码地图

| 要改的部分 | 源文件 |
| --- | --- |
| 摄像机、路线和触控 | [motion.js](native/game/src/motion.js) · [controls.js](native/game/src/controls.js) |
| 礼物、收藏和失重 | [presents.js](native/game/src/presents.js) · [collection.js](native/game/src/collection.js) · [physics.js](native/game/src/physics.js) |
| 圣诞树、被子和窗外 | [tree.js](native/game/src/tree.js) · [quilt.js](native/game/src/quilt.js) · [sleigh.js](native/game/src/sleigh.js) · [space.js](native/game/src/space.js) |
| 画质和自适应渲染 | [main.js](native/game/src/main.js) · [finish.js](native/game/src/finish.js) |
| 音效、音乐盒、来信文字 | [sound.js](native/game/src/sound.js) · [page.html](native/game/src/page.html) |
| 图标、打包和测试 | [icon.cjs](native/src/icon.cjs) · [buildgame.cjs](native/src/buildgame.cjs) · [check.cjs](scripts/check.cjs) |

换被子下的合照时，请一起替换 `studio/assets/memory.jpg` 和 `studio/compact/memory.webp`。这两份文件分别进入电脑和手机版本。

## 三端原生工程

完成网页构建后，参考 [原生打包说明](docs/native.md)。只改房间、玩法或界面，通常只需运行上面的 Node.js 构建。

## 添加自己的配乐

点音符选择本机音频，文件只在当前会话中使用。若你有可分发的 MP3，也可以将其保存为 `native/music/groove.mp3`，复制 `native/music/loop.example.json` 为 `native/music/loop.json`，填写曲名和循环起止秒数，再重新构建。请保证 `0 ≤ start < end ≤ 音频时长`。自选音频和本地循环配置默认被 Git 忽略。分享构建好的 HTML 前请先检查其中的内嵌素材。

## 许可

项目原创代码采用 [MIT](LICENSE)。第三方素材及库沿用各自的许可，详见 [素材与依赖](CREDITS.md)。
