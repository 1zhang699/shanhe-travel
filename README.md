# 山河足迹

[打开旅行地图](https://1zhang699.github.io/shanhe-travel/) · [下载软件](https://github.com/1zhang699/shanhe-travel/releases/latest)

记录去过的城市、区县和具体地点。点选省份或搜索地名，填入日期和旅行随记，保存后地图会点亮对应省份。多次到访同一城市会保留每一条足迹。放大地图可查看城市标记。

| 设备 | 使用方法 |
| --- | --- |
| iPhone / iPad | 用 Safari 打开[在线版](https://1zhang699.github.io/shanhe-travel/)，选择分享、添加到主屏幕。从主屏幕图标打开后再开始记录。 |
| 安卓 8.0 及以上 | [下载安卓 APK](https://github.com/1zhang699/shanhe-travel/releases/latest/download/Shanhe-Android.apk)，或用系统浏览器打开在线版。需较新的系统 WebView。 |
| Windows 10 / 11 x64 | [下载桌面版 ZIP](https://github.com/1zhang699/shanhe-travel/releases/latest/download/Shanhe-Windows-x64.zip)。解压全部文件，双击 `Shanhe.exe`。需要 .NET Framework 4.7.2 或更新版本，以及 [Microsoft Edge WebView2](https://developer.microsoft.com/microsoft-edge/webview2/)。 |
| 其他电脑 | 使用在线版，或下载[单文件离线版](https://github.com/1zhang699/shanhe-travel/releases/latest/download/Shanhe-Offline.html)，保存到固定位置后用浏览器打开。 |

<img src="docs/qr.png" alt="手机相机扫描打开 GitHub Pages 版" width="155">

若微信内置浏览器无法访问，请使用系统浏览器。若安卓手机无法下载，可先用电脑下载 APK 后通过数据线传到手机。安卓包使用项目自己的签名，Windows 包未使用商业代码签名。请核对下载来源，系统阻止安装时请勿关闭安全防护。

## 数据和备份

- 无需登录，行程保存在当前应用或浏览器本机存储中。程序不会把足迹上传到 GitHub。不同设备、浏览器、安装方式和网址的记录各自独立。
- 迁移旧记录时，在原来的版本里打开「数据管理」，导出 JSON 文件，然后在新版导入。导入时按记录编号合并，冲突时保留本机版本。
- 卸载、换机、清缓存或更换网址前请备份。请不要把私人备份提交到公开仓库或议题。
- 安卓和 Windows 包内置离线地图。网页版首次使用需要联网，可在「数据管理」查看离线状态。浏览器清除站点缓存后需要联网重新加载。
- 地图仅作个人旅行示意。城市标记采用近似中心坐标，不代表实际定位。自定义城市会使用省级区域中心。

## 构建

使用 Node.js 22+，在项目根目录运行 `npm ci`、`npm run build` 和 `npm test`。网页生成到 `docs/`，GitHub Pages 从 main 分支的该目录发布。客户端使用 `build/index.html`。

- 安卓版需要 JDK 21、Android SDK Platform 35、Build Tools 35、Bash 和 zip。设置 `ANDROID_JAR`、`BUILD_TOOLS`、`KEYSTORE`、`KEY_ALIAS` 与 `SIGNPASS` 后运行 `bash android/build.sh`。自建版本请使用自己的签名，密钥留在仓库外。
- Windows 版需要 Mono 的 mcs、WinForms、zip，以及解压后的 Microsoft.Web.WebView2 1.0.3537.50 NuGet 包。设置 `WEBVIEW2_DIR` 指向解压目录，执行 `bash windows/build.sh`。
- 发布包可用同一 GitHub Release 中的 `SHA256SUMS.txt` 校验。

地图数据来自[阿里云 DataV](https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json)，城市坐标来自[城市索引](https://geo.datav.aliyun.com/areas_v3/bound/100000_full_city.json)，区县参考[行政区划数据](https://github.com/modood/Administrative-divisions-of-China)。界面使用 Vue 和 Lucide，许可声明随网页内嵌。行政区划可能存在更新延迟。
