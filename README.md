# Hartvale

An offline, single-player real-time strategy game for Android. Lead a settlement in a contested river valley. You can defeat Redspire with a siege train, or turn the roads into killing grounds and withstand four raids.

## Start playing
 
For Android, start with the browser edition. Open the game URL in Chrome, wait for the assets to load, then use **Add to Home screen** or **Install app** if offered. The installable version caches the battlefield, music and controls for offline play. The local Chromium phone simulation passed installation checks and an offline reload with a saved game. The private preview link requires access to the original cloud workspace.

The APK is experimental. A previous build installed on a software-emulated Android 12 system, but the system UI stalled and the WebView renderer crashed during startup. A recovery dialog is included in the latest build. Version 0.2 passed packaging and signature checks. Its web assets passed the Chromium interaction tests. Launching the new APK and playing on a physical Android device are unverified.

Open **Hartvale.apk** on an Android phone with an up-to-date Android System WebView. The manifest requires Android 8.0 or newer. This is a locally signed development build for sideloading. It has no Internet permission and needs no account. Only install APKs you trust. Your campaign is saved in the app's local data. Clearing the app's data or uninstalling it removes the save.

The standalone **Hartvale.html** file also works offline in a current desktop Chromium browser. Browser saves are separate and depend on local storage being available. Alternatively run `python -m http.server 3000 --directory game` in the source folder and load the root page.

## First battle

Hartvale 0.2 starts a fresh campaign. Older saves remain in a separate storage key because the geography and armies have changed. An installed web app that still shows the original walled castle may need to be closed and reopened online for the new cache to take over.

You and Redspire each begin with a timber hall, a cottage, a sawmill, eight villagers, two swordsmen, one archer and equal supplies. The 4,480 × 2,560 valley has three river crossings. The rival uses a scripted strategy with its own budget, workers, construction sites and training queue. It can rebuild, send scouts, choose a less defended bridge and upgrade its hall. All rival activity is visible.

1. Tap **Build → Food → Orchard**. Place it on clear grass. Add a quarry, market and barracks while your workers finish the first orchard. The royal decree on the left gives the next short objective. Construction and training advance on the field. Opening a panel pauses time.
2. Tap the lord to set taxes, rations and feasts. Keep loyalty above 64 to attract settlers. The top bar shows stores and changes at the last harvest. Orchards give food directly. Fields need a windmill and a bakery. Your hall provides some emergency timber. Add cottages if you run out of workers.
3. Train troops in **Army** and choose a rally point. Tap **Map → Estates** to visit a crossing. Hold the flag circle with uncontested infantry to earn goods every six seconds and build up to 470 paces from that estate. Pinewatch pays timber, King’s Ford pays gold and Amber Fields pays food.
4. Tap **Redspire** for the opponent's treasury, muster reports and a jump to the enemy town. Try taking out a barracks to interrupt recruitment. A smithy converts timber to steel for catapults. Keep infantry nearby to protect them. Spend honour on volleys, better defenses or a hall upgrade.
5. In Border war, survive four attacks or destroy the rival hall. Conquest requires destroying the rival hall. Last stand continues until one hall falls. Peaceful valley removes the enemy and gives extra goods. Choose a mode under **Pause → New game**. A confirmed new game replaces your current 0.2 save.

## Field controls

| Action | Phone | PC |
| --- | --- | --- |
| Select soldiers | Tap one, double tap for its type, or hold and drag a box. The selection icon also arms the next drag. | Click, double click for type, left drag for a box, Ctrl+A for all |
| March or attack a target | Select a group, then tap ground or an enemy | Right click ground or an enemy |
| Add to selection or queue waypoints | Turn on Shift in the squad bar | Hold Shift |
| Save and recall squads | Tap a numbered plus to save. Tap the number to center and recall. Hold to replace. | Ctrl+1 through Ctrl+9 to save, number to recall, double press to center |
| Attack move or patrol | Pick the order, then a destination | Q or T, then a destination |
| Hold or stop | Hold prevents pursuit. Stop cancels orders and allows defense. | H or X |
| Line, block or wedge | Cycle the formation before the next move | F |
| Pan and zoom | Drag, pinch or tap the minimap | WASD, arrow keys, right or middle drag and mouse wheel |
| Return home or focus selection | Castle button or selected count | Home or Space |
| Clear selection | × | Escape |

The minimap also accepts right-click commands. The speed control cycles through 1×, 2×, 3× and 0.5×. Keyboard shortcuts B, R and P open construction, recruitment and pause.

## Build and test

The game uses the Canvas 2D API, Web Audio, classic JavaScript, and a small Android WebView host. All resources ship in the APK. There are no external runtime dependencies beyond WebView. The simulation advances in fixed 50 ms steps. The game has simplified steering and combat, one hand-composed battlefield, and no online service, multiplayer, story campaign or map editor.

1. Install Android SDK Platform 35 and Build Tools 35 on Linux, a JDK with javac and keytool, and Node.js. Set `BUILD_TOOLS` to the absolute path of the build tools folder and `ANDROID_JAR` to the absolute path of the platform android.jar. The build also supports Eclipse ECJ in work/ecj.jar.
2. Run `bash build.sh` to create dist/Hartvale.apk. The script creates a local development key on first use. The provided APK's key is excluded from the source archive. A new signing identity cannot update an installed copy signed by another key. Use your own protected release key before distribution.
3. Run `node pack.cjs` for dist/Hartvale.html and the installable web build in dist/site. Run `python -m http.server 3000 --directory dist/site` and `node tests/offline.cjs` for the local installability and offline checks. Run `node tests/simulation.cjs` to exercise the full economy, both victory routes, defeat, and restoration. `node tests/balance.cjs` prints scenario traces for tuning.
4. With Playwright available, run `node tests/play.cjs` or `BUNDLE=1 node tests/play.cjs`. Set `CHROMIUM` if Chromium is outside /usr/bin. These tests supply the game's local files directly to a headless browser. They do not need a web server. The tests use the no-sandbox flag for isolated containers. Enable the browser sandbox for other environments.
   To test the exact files packed into the APK, run `unzip -oq dist/Hartvale.apk "assets/*" -d work/apk` followed by `APK=1 node tests/play.cjs`.
5. The audio files are already built. Optional score regeneration with `python music/score.py` requires NumPy, FFmpeg, libfluidsynth.so.3 and the TimGM6mb soundfont in the location listed in the script.

## Artwork, audio and research

The landscape, village, troop and icon sheets are original generated assets. The game draws walls, projectiles, banners, movement, smoke, overlays and other effects in code. The original two-part score was rendered with FluidSynth using Tim Brechbill and David Bolton's TimGM6mb General MIDI instruments. The font is Cinzel, distributed under the SIL Open Font License in game/assets/OFL.txt.

The [official Steam description](https://store.steampowered.com/app/40960/Stronghold_2_Steam_Edition/) and [manual](https://store.steampowered.com/manual/40960) informed the focus on castle life, harvest chains, popularity, army management and siege tactics. See manual sections 2.5–2.11, 3.1–3.6, 4.2–4.6, 5.1–5.3 and 6.1–6.5. Hartvale's map, three river crossings, decrees, combat balance and progression are original. No assets or code from that game are included.
