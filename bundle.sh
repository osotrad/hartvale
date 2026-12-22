#!/usr/bin/env bash
# Build a development AAB from the same assets and dex as build.sh.
set -euo pipefail
cd "$(dirname "$0")"
BT=${BUILD_TOOLS:-$PWD/work/android-15}
API=${ANDROID_JAR:-$PWD/work/android-35/android.jar}
TOOL=${BUNDLETOOL:-$PWD/work/bundletool.jar}
OUT=$(mktemp -d "$PWD/work/aab.XXXXXX")
"$BT/aapt2" compile --dir android/res -o "$OUT/res.zip"
"$BT/aapt2" link --proto-format -o "$OUT/base.apk" -I "$API" --manifest android/AndroidManifest.xml -A game "$OUT/res.zip"
mkdir -p "$OUT/base/manifest" "$OUT/base/dex"
unzip -q "$OUT/base.apk" -d "$OUT/base"
mv "$OUT/base/AndroidManifest.xml" "$OUT/base/manifest/"
cp work/build/dex/classes.dex "$OUT/base/dex/"
(cd "$OUT/base" && zip -qr "$OUT/base.zip" .)
java -jar "$TOOL" build-bundle --modules="$OUT/base.zip" --output="$OUT/Hartvale.aab"
java -m jdk.jartool/sun.security.tools.jarsigner.Main -keystore work/local.p12 -storepass android "$OUT/Hartvale.aab" local
java -jar "$TOOL" validate --bundle="$OUT/Hartvale.aab"
cp "$OUT/Hartvale.aab" dist/
