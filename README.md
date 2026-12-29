# Hartvale • Wars of the Broken Crown
## هارتفيل • حروب التاج المكسور

An original single-player medieval strategy game for Android and the web. Build a working village, fight for river crossings, besiege a rival citadel and decide who inherits the crown.

لعبة استراتيجية فردية تدور في العصور الوسطى. ابنِ قريتك، وسيطر على المعابر، وحاصر قلاع خصومك، واختر من يرث التاج. اختر **العربية** من الشاشة الرئيسية ثم **حملة القصة**.

[Player guide • دليل اللاعب](docs/GUIDE.md) · [Implementation plan • خطة التطوير](PLAN.md) · [Releases](https://github.com/osotrad/hartvale/releases)

[Agent instructions • تعليمات الوكيل](AGENTS.md) · [Current handoff • ابدأ من هنا](PLAN.md#handoff) · [Playtest register • سجل الاختبارات](docs/PLAYTEST.md)

![Hartvale](game/assets/crown.webp)

## 0.4.4 • Prerelease build 10

This preview includes the [round-three fixes](docs/PLAYTEST.md#round-three), [E5 balance changes](docs/PLAYTEST.md#preview-044), compact orders and manual save management. Use the standalone HTML in a browser, the APK for Android testing and the AAB for bundle testing. A new temporary signing key may prevent an in-place update. Keep the installation holding your saves.

تجمع نسخة الاختبار إصلاحات الجولة الثالثة وأوامر الميدان المختصرة وإدارة خانات الحفظ. افتح HTML في المتصفح، واستخدم APK لتجربة أندرويد. حزمة AAB مخصّصة لاختبار التوزيع. قد يختلف توقيع هذه النسخة عن نسختك الحالية، فاحتفظ بالتثبيت الذي يحوي تقدّمك.

## The Royal Court • 0.4.2 preview

Start a classic game, choose the campaign or open **Saved games** from the title screen. Pause to see the current objective and return to the same menu after checking a save. A persistent **Retry** button warns when progress has not reached storage. This build also changes coalition raids, estate payments, fog and ceasefires. [Playtest progress and remaining work](docs/PLAYTEST.md#042-validation-notes).

ابدأ حرب الحدود أو حملة القصة، أو اختر **الألعاب المحفوظة** من الشاشة الرئيسية. يعرض الإيقاف المؤقت هدف المعركة. إذا ظهر زر **إعادة المحاولة**، فوفّر مساحة للحفظ قبل مغادرة اللعبة. يشمل التحديث أيضًا غارات الحلفاء وعوائد الإقطاعيات والضباب والهدنة.

## Supply lines • 0.4.1

Tap the resource bar → **Supply lines** or press **L** to check losses and dispatch patrols. Raid a rival orchard in Skirmish and watch how the lord rebuilds. Classic games keep instant deliveries.

المس شريط الموارد ثم **خطوط الإمداد** أو اضغط **L** لمراجعة الخسائر وإرسال الدوريات. جرّب مداهمة بستان خصمك في المناوشة وراقب كيف يعيد البناء. في الأنماط التقليدية تصل الموارد مباشرة.

## The Frontiers • 0.4.0

For a large battlefield choose **More modes → Skirmish → King’s Reach**. Tap **Change battlefield** and choose **Iron Pass** to fight over the island. A company of four or more follows a shared bridge route. Select the **Map** label and tap **March** or **Attack move** to command it across the whole battlefield.

لخوض معركة على خريطة واسعة اختر **أنماط أخرى ← مناوشة ← أرض الملك**. من **تغيير الميدان** اختر **ممر الحديد** للقتال على الجزيرة. حدّد أربعة جنود أو أكثر، ثم المس **الخريطة** واختر **مسير** أو **تقدّم وهاجم** وحدّد الوجهة.

Select several troop types and tap a name below the orders to command that type alone. Choose **All** to restore your selection. The bracket keys cycle types.

حدّد أكثر من نوع من الجنود والمس اسم النوع أسفل الأوامر لقيادته وحده. اضغط **الكل** لاستعادة التحديد.

- 24 scenarios in five chapters, 72 stars, choices in missions 9 and 19, three possible endings, doctrines and New Game Plus.
- Eight modes including Story, Skirmish, Conquest, Survival, Peaceful Kingdom, Siege Master, Economic Challenge and Kingdom Wars. Classic rules available from More modes.
- 16 regions use four layouts in new non-story matches. Campaign and classic games retain the original valley. Up to three computer-controlled opponents can form a coalition in Skirmish and Conquest. Eight lord profiles set building and recruitment priorities.
- 45 build options, 16 infantry, cavalry and support roles, seven siege engines. Crafting, deliveries, garrisons, gates, truces, fog and scouting.
- English and Arabic text, Arabic right-to-left interface, original illustrations and music. The game runs offline. It uses Canvas 2D, Web Audio and a Java Android WebView host. No multiplayer or network account.

## Play

Download Hartvale.html for a self-contained local browser build. Use a recent Chrome browser. For an installable web app, run the packaged site on HTTPS or localhost, open it online once, then install from Chrome. Close and reopen online to refresh a previous installation.

Hartvale.apk requires Android 8.0 or later with a current WebView. The APK has no Internet permission. Install only trusted builds. The AAB is for Android tooling and cannot be installed directly. All development packages are self-signed. Each fresh CI environment creates a new key. A build with a different signature cannot update an installed copy. The protected local development key is excluded from Git. Do not uninstall a game with important saves.

The language switch appears on the title screen and pause menu. The device locale is the initial default. Choose Story campaign to begin the chapters. Play now starts a classic match. Each profile stores the current game, up to ten manual snapshots, three rotating checkpoints and a separate book of campaign results. The first profile reads compatible 0.2 saves without modifying their old key. Storage is local, origin specific and quota limited. Clearing app data erases it.

## Verification

Use `node tests/storage.cjs` for snapshot fidelity and `node tests/fairness.cjs` for overlapping raids, estates, truces, visibility and blocked carts. After packing, `BUNDLE=1 node tests/menus.cjs` exercises touch navigation, company controls and storage recovery in a disposable Chromium profile.

Run Node 22 or later from this directory. Use the Playwright and Chromium setup in the GitHub workflow. Run node tests/frontiers.cjs, node tests/march.cjs and node tests/deployment.cjs for reachability, formation crossings and mobile map orders. Run `node tests/relief.cjs` for 24 recovery cases, theft, escort orders, routing and save continuity. The script tests/story.cjs simulates a winning path through each mission. Its fixture uses Story difficulty for missions 5, 15 and 20 and Normal for the rest. It does not estimate human playtime. The emulator workflow installs a separate test APK, checks the English title, taps the language switch, selects the Iron Pass skirmish in Arabic, dispatches two guards, force-stops the process and checks that both patrols resume in Arabic. See PLAN.md for results. Hardware performance, all difficulty combinations, exhaustive balance and store readiness remain unverified.

## Build and test

The simulation runs in fixed 50 ms steps. See the two GitHub workflows for exact dependencies, commands and checks.

1. Install Android SDK Platform 35 and Build Tools 35 on Linux, a JDK with javac and keytool, and Node.js. Set `BUILD_TOOLS` to the absolute path of the build tools folder and `ANDROID_JAR` to the absolute path of the platform android.jar. The build also supports Eclipse ECJ in work/ecj.jar.
2. Run `bash build.sh` to create dist/Hartvale.apk. The script creates a local development key on first use. The provided APK's key is excluded from the source archive. A new signing identity cannot update an installed copy signed by another key. Use your own protected release key before distribution.
3. Run `node pack.cjs` for dist/Hartvale.html and the installable web build in dist/site. Run `python -m http.server 3000 --directory dist/site` and `node tests/offline.cjs` for the local installability and offline checks. Run `node tests/simulation.cjs` to exercise the full economy, both victory routes, defeat, and restoration. `node tests/balance.cjs` prints scenario traces for tuning.
4. With Playwright available, run `node tests/play.cjs` or `BUNDLE=1 node tests/play.cjs`. Set `CHROMIUM` if Chromium is outside /usr/bin. These tests supply the game's local files directly to a headless browser. They do not need a web server. The tests use the no-sandbox flag for isolated containers. Enable the browser sandbox for other environments.
   To test the exact files packed into the APK, run `unzip -oq dist/Hartvale.apk "assets/*" -d work/apk` followed by `APK=1 node tests/play.cjs`.
5. The audio files are already built. The original OGG files and MP3 alternatives ship in the HTML, offline site and Android assets. To refresh a fallback after changing an original, use `ffmpeg -i game/assets/marches.ogg -map_metadata -1 -c:a libmp3lame -q:a 5 game/assets/marches.mp3` and repeat for `siege`. Compare decoded duration before committing. Run `node tests/audio.cjs` for interruption and codec failure checks. After packing and installing Playwright WebKit, `node tests/web-audio.cjs` checks the real MP3 decoder. The packaged Chromium play and offline tests also cover audio. Optional score regeneration with `python music/score.py` requires NumPy, FFmpeg, libfluidsynth.so.3 and the TimGM6mb soundfont in the location listed in the script.

6. After building the APK, download bundletool 1.18.3 to work/bundletool.jar and verify its checksum as in the workflow. Run bash bundle.sh to sign and validate the Android App Bundle. Run node tests/campaign.cjs, node tests/blackwater.cjs, node tests/story.cjs and node tests/languages.cjs for scenario and localization checks.

### Test the offline web update

Use a clean working directory with the v0.3.0 tag available. The test uses an isolated browser profile and a temporary loopback server. It creates an Arabic story save and squad on the previous version, applies the new service worker and reloads offline. It checks the current game, compares the manual snapshot byte for byte, loads it and issues a new troop order.

```sh
mkdir -p work/prior
git archive v0.3.0 game web pack.cjs | tar -x -C work/prior
(cd work/prior && node pack.cjs)
node pack.cjs
node tests/upgrade.cjs
```

Run `node tests/convoy.cjs` for the Mission 8 escort. Test migrating a 0.4.2 truce and a second manual save with an old convoy using an isolated Chromium profile and the same local origin.

```sh
mkdir -p work/v042
git archive v0.4.2 game web pack.cjs | tar -x -C work/v042
(cd work/v042 && node pack.cjs)
node pack.cjs
UPGRADE_042=1 node tests/upgrade.cjs
```

For the 0.4.4 → visual preview check, build the previous copy at `work/v044` and use the same local-origin test.

```sh
mkdir -p work/v044
git archive v0.4.4 game web pack.cjs | tar -x -C work/v044
(cd work/v044 && node pack.cjs)
node pack.cjs
UPGRADE_044=1 node tests/upgrade.cjs
node tests/graphics.cjs
```

To upgrade from the first visual review build with High and Reduce Motion saved, use the same local-origin check. The village regression covers work cycles, freight, fog and compact counters.

```sh
mkdir -p work/v011
git archive a28b4b8 game web pack.cjs | tar -x -C work/v011
(cd work/v011 && node pack.cjs)
node pack.cjs
UPGRADE_011=1 node tests/upgrade.cjs
node tests/deliveries.cjs
node tests/villagers.cjs
```

For the Android performance review, verify the previous village build and check field submissions, HUD stability, sprite allocation, settings and pause timing.

```sh
mkdir -p work/v012
git archive 6aeb042 game web pack.cjs | tar -x -C work/v012
(cd work/v012 && node pack.cjs)
node pack.cjs
UPGRADE_012=1 node tests/upgrade.cjs
node tests/pacing-render.cjs
```

<a id="phone-review"></a>
### Phone review

On `perf/android-battles` the workflows set `REVIEW_APK=1`. With the same Android build prerequisites, run `REVIEW_APK=1 bash build.sh` and `REVIEW_APK=1 bash tests/device.sh` on a clean test emulator. The second signed APK `dist/Hartvale-review.apk` has application ID `games.hartvale.siege.review17` for build 17. It uses the regular game assets and a separate Android sandbox. The standard APK and AAB keep their original ID. Preserve valuable saves on installations with different development certificates.

```sh
mkdir -p work/v013
git archive 303c33c game web pack.cjs | tar -x -C work/v013
(cd work/v013 && node pack.cjs)
node pack.cjs
UPGRADE_013=1 node tests/upgrade.cjs
mkdir -p work/v014
git archive 14ef978 game web pack.cjs | tar -x -C work/v014
(cd work/v014 && node pack.cjs)
UPGRADE_014=1 node tests/upgrade.cjs
node tests/phone-pacing.cjs
BASE=1 node tests/phone-load.cjs
node tests/phone-load.cjs
```

Run the last two commands separately on an idle host. Both use software-rendered Chromium with 4× CPU throttling by default. Set `CPU=1` for normal speed. See [field samples](docs/PLAYTEST.md#phone-pacing). Use `node tools/bake-workers.cjs` only when editing the worker poses. It uses Playwright, Chromium and ImageMagick with lossless WebP support to reproduce `game/assets/workers.webp` and `game/worker-frames.js` from the game's own Canvas drawings in `game/villagers.js`. These assets have the same terms as the game code. Repack and test after regeneration.

For the [build 17 field checks](docs/PLAYTEST.md#field17), use the previous branch head for the offline update.

```sh
mkdir -p work/v016
git archive 7bb9dd9 game web pack.cjs | tar -x -C work/v016
(cd work/v016 && node pack.cjs)
node pack.cjs
node tests/field-panels.cjs
node tests/villagers.cjs
node tests/trade.cjs
UPGRADE_016=1 node tests/upgrade.cjs
```

For the [build 16 comparison](docs/PLAYTEST.md#battle16) run these in order on an idle host. Use `node tools/bake-troops.cjs` only to rebuild `game/assets/troops.webp` and `game/troop-frames.js` after changing the troop paintings or stride poses. These assets inherit the terms of the original game artwork. Repack after regeneration.

```sh
mkdir -p work/v015
git archive 53f3e74 game web pack.cjs | tar -x -C work/v015
(cd work/v015 && node pack.cjs)
node pack.cjs
node tests/battle-frames.cjs
node tests/deliveries.cjs
UPGRADE_015=1 node tests/upgrade.cjs
BASE=1 node tests/battle-load.cjs
node tests/battle-load.cjs
```

## Artwork, audio and research

The visual preview uses original Canvas drawing code in `game/villagers.js`, `game/animation.js`, `game/atmosphere.js` and `game/landscape.js` with the project's own painted sprite sheets. These additions belong to Hartvale under the same terms as its game code. No new third-party artwork, font, recording or runtime dependency was added.

The landscape, village, troop and icon sheets are original generated assets. The game draws walls, projectiles, banners, movement, smoke, overlays and other effects in code. The original two-part score was rendered with FluidSynth using Tim Brechbill and David Bolton's TimGM6mb General MIDI instruments. Cinzel, Noto Naskh Arabic and Noto Sans Arabic are bundled under the SIL Open Font License. See game/assets/OFL.txt and game/assets/NOTO.txt. The crown painting, chapter art, guild, citadel and army sheets are original generated illustrations.

The [official Steam description](https://store.steampowered.com/app/40960/Stronghold_2_Steam_Edition/) and [manual](https://store.steampowered.com/manual/40960) informed the focus on castle life, harvest chains, popularity, army management and siege tactics. See manual sections 2.5–2.11, 3.1–3.6, 4.2–4.6, 5.1–5.3 and 6.1–6.5. Hartvale's map, three river crossings, decrees, combat balance and progression are original. No assets or code from that game are included.
