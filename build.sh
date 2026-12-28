#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
ROOT=$PWD
BT=${BUILD_TOOLS:-$ROOT/work/android-15}
API=${ANDROID_JAR:-$ROOT/work/android-35/android.jar}
OUT=$ROOT/work/build
mkdir -p "$OUT"/{classes,dex} dist
if [ -f work/ecj.jar ]; then
  java -jar work/ecj.jar -proc:none -source 8 -target 8 -bootclasspath "$API:$BT/core-lambda-stubs.jar" -d "$OUT/classes" android/GameActivity.java
else
  javac -source 8 -target 8 -bootclasspath "$API:$BT/core-lambda-stubs.jar" -d "$OUT/classes" android/GameActivity.java
fi
"$BT/d8" --min-api 26 --lib "$API" --output "$OUT/dex" "$OUT"/classes/games/hartvale/siege/*.class
"$BT/aapt" package -f -M android/AndroidManifest.xml -S android/res -A game -I "$API" -F "$OUT/game.apk"
(cd "$OUT/dex" && "$BT/aapt" add "$OUT/game.apk" classes.dex)
"$BT/zipalign" -f 4 "$OUT/game.apk" "$OUT/align.apk"
if [ ! -f work/local.p12 ]; then
  keytool -genkeypair -keystore work/local.p12 -storetype PKCS12 -alias local -keyalg RSA -keysize 2048 -validity 10000 -storepass android -keypass android -dname "CN=Hartvale Local Build"
fi
"$BT/apksigner" sign --ks work/local.p12 --ks-pass pass:android --out dist/Hartvale.apk "$OUT/align.apk"
"$BT/apksigner" verify -v dist/Hartvale.apk
"$BT/aapt" dump badging dist/Hartvale.apk | head -14
# Give each review build a separate sandbox. Changing the application ID
# leaves the production manifest, Java namespace and previous saves intact.
if [ "${REVIEW_APK:-0}" = 1 ]; then
  code=$(sed -n 's/.*android:versionCode="\([0-9]*\)".*/\1/p' android/AndroidManifest.xml)
  test -n "$code"
  id="games.hartvale.siege.review$code"
  mkdir -p "$OUT/review"
  sed -e "s/package=\"games.hartvale.siege\"/package=\"$id\"/" \
      -e "s|@string/app_name|Hartvale $code|" \
      -e 's/android:name=".GameActivity"/android:name="games.hartvale.siege.GameActivity"/' \
      android/AndroidManifest.xml >"$OUT/review/AndroidManifest.xml"
  "$BT/aapt" package -f -M "$OUT/review/AndroidManifest.xml" -S android/res -A game -I "$API" -F "$OUT/review.apk"
  (cd "$OUT/dex" && "$BT/aapt" add "$OUT/review.apk" classes.dex)
  "$BT/zipalign" -f 4 "$OUT/review.apk" "$OUT/review-aligned.apk"
  "$BT/apksigner" sign --ks work/local.p12 --ks-pass pass:android --out dist/Hartvale-review.apk "$OUT/review-aligned.apk"
  "$BT/apksigner" verify -v dist/Hartvale-review.apk
  "$BT/aapt" dump badging dist/Hartvale-review.apk >"$OUT/review.txt"
  grep -F "package: name='$id'" "$OUT/review.txt"
  grep -F "launchable-activity: name='games.hartvale.siege.GameActivity'" "$OUT/review.txt"
fi
