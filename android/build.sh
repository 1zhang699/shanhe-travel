#!/bin/bash
set -euo pipefail
: "${ANDROID_JAR:?Set ANDROID_JAR to platforms/android-35/android.jar}"
: "${BUILD_TOOLS:?Set BUILD_TOOLS to the SDK build-tools/35.0.0 directory}"
: "${KEYSTORE:?Set KEYSTORE to an external signing keystore}"
: "${SIGNPASS:?Provide the signing password as an environment variable}"
tools="$BUILD_TOOLS"
output=build/android
mkdir -p "$output/assets" "$output/classes" "$output/dex"
cp build/index.html "$output/assets/"
"$tools/aapt2" compile --dir android/res -o "$output/resources.zip"
"$tools/aapt2" link -o "$output/base.apk" -I "$ANDROID_JAR" --manifest android/AndroidManifest.xml -A "$output/assets" "$output/resources.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 \
 -bootclasspath "$tools/core-lambda-stubs.jar:$ANDROID_JAR" -d "$output/classes" android/MainActivity.java
"$tools/d8" --lib "$ANDROID_JAR" --min-api 26 --output "$output/dex" "$output"/classes/app/shanhe/localtravel/*.class
(cd "$output/dex" && zip -q -j ../base.apk classes.dex)
"$tools/zipalign" -f -p 4 "$output/base.apk" "$output/aligned.apk"
"$tools/apksigner" sign --ks "$KEYSTORE" --ks-pass env:SIGNPASS --ks-key-alias "${KEY_ALIAS:-travel}" --out build/Shanhe-Android.apk "$output/aligned.apk"
"$tools/apksigner" verify --verbose build/Shanhe-Android.apk
