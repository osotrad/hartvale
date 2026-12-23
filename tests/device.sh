#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
BT=${BUILD_TOOLS:-$PWD/work/android-15}
API=${ANDROID_JAR:-$PWD/work/android-35/android.jar}
OUT=$PWD/work/device-test
mkdir -p "$OUT/classes" "$OUT/dex"
if [ -f work/ecj.jar ]; then
  java -jar work/ecj.jar -proc:none -source 8 -target 8 -bootclasspath "$API:$BT/core-lambda-stubs.jar" -d "$OUT/classes" tests/android/DeviceTest.java
else
  javac -source 8 -target 8 -bootclasspath "$API:$BT/core-lambda-stubs.jar" -d "$OUT/classes" tests/android/DeviceTest.java
fi
"$BT/d8" --min-api 26 --lib "$API" --output "$OUT/dex" "$OUT"/classes/games/hartvale/test/*.class
"$BT/aapt" package -f -M tests/android/AndroidManifest.xml -I "$API" -F "$OUT/test.apk"
(cd "$OUT/dex" && "$BT/aapt" add "$OUT/test.apk" classes.dex)
"$BT/apksigner" sign --ks work/local.p12 --ks-pass pass:android --out "$OUT/signed.apk" "$OUT/test.apk"
"$BT/apksigner" verify "$OUT/signed.apk"
if [ "${1:-}" = "--build-only" ]; then exit 0; fi
adb install --no-incremental dist/Hartvale.apk
adb install --no-incremental "$OUT/signed.apk"
for phase in launch restart; do
  adb shell am force-stop games.hartvale.siege
  adb shell am instrument -w -e phase "$phase" games.hartvale.test/.DeviceTest | tee "$OUT/$phase.txt"
  grep -q "PASS $phase " "$OUT/$phase.txt"
done
