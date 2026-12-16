#!/bin/bash
set -euo pipefail
: "${WEBVIEW2_DIR:?Set WEBVIEW2_DIR to the extracted Microsoft.Web.WebView2 1.0.3537.50 package}"
out=build/Shanhe
mkdir -p "$out/app"
cp build/index.html "$out/app/"
cp "$WEBVIEW2_DIR"/lib/net462/Microsoft.Web.WebView2.{Core,WinForms}.dll "$out"
cp "$WEBVIEW2_DIR/runtimes/win-x64/native/WebView2Loader.dll" "$out"
cp "$WEBVIEW2_DIR"/{LICENSE,NOTICE}.txt "$out"
cp windows/README.txt "$out"
mcs -target:winexe -optimize+ -platform:x64 -win32icon:windows/Shanhe.ico -win32manifest:windows/app.manifest -out:"$out/Shanhe.exe" \
 -r:System.Drawing -r:System.Windows.Forms -r:"$out/Microsoft.Web.WebView2.Core.dll" -r:"$out/Microsoft.Web.WebView2.WinForms.dll" windows/Shanhe.cs
(cd build && zip -rq Shanhe-Windows-x64.zip Shanhe)
