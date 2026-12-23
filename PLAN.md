# Hartvale • Wars of the Broken Crown
## خطة تطوير هارتفيل • حروب التاج المكسور

Build a medieval strategy game for Android and the web. Every milestone must update this ledger in the same commit as the change. A shipped feature requires working player controls, English and Arabic text, offline assets and verification. Partial work stays open. Use feature branches and test the same commit before merging.

تعمل اللعبة دون اتصال بالإنترنت. يدعم كل إصدار اللغتين العربية والإنجليزية، مع خطوط مضمّنة واتجاه صحيح للنص وأزرار واضحة على الهاتف. يُحدّث هذا السجل عند إنجاز كل مرحلة، وتبقى الميزات غير المكتملة قيد التطوير.

## Roadmap and release gates

- [x] v0.2 • Private repository, reviewed source, original assets, tag and simulation baseline.
- [x] Foundation • Build automation, issue templates, milestones and release downloads. Track local signing separately from Play signing.
- [x] Languages • Switch Arabic and English without resetting progress. Localize menus, story, map labels, notifications, orders, settings, accessibility and Android recovery. Test RTL, Arabic shaping, keyboard shortcuts and offline fonts.
- [ ] Engine • Versioned saves, three profiles, ten manual and three rotating automatic snapshots, legacy import. Seeded maps, fixed ticks, data-driven objectives. Test Android cold starts and recovery.
- [ ] Field command • Formation facing, width, guard, retreat, regroup, shared routes, animation states and 200-soldier performance.
- [ ] Village • Physical deliveries, roads, market, workshops, grain, meat, beer, iron, bows, armour and luxuries. Add crime, sanitation and fire. Target 45 buildings.
- [ ] Siege • Occupied walls, towers, gates, stairs, moat, drawbridge, destruction, 16 soldier classes, morale and seven siege tools.
- [ ] Rivals • Eight lords, scouting, fog, diplomacy, equal budgets, coordinated attacks, four independent kingdoms.
- [ ] Blackwater • Demonstrate a complete battle from two equally funded halls to siege and surrender, with sustainable provisioning, recovery and narrative on Android.
- [ ] Campaign • Five chapters, 24 scenarios, two decisions, three endings, doctrines, optional stars and replay. Aim for 15–25 minutes per standard mission and 10–15 hours with side goals.
- [ ] Modes • Story, skirmish, conquest, survival, peaceful building, siege, economy, twelve-province war. Five difficulty levels, 16 handcrafted maps in eight environments, 60 achievements, cosmetics and New Game Plus.
- [ ] Presentation • Painted original assets, portraits, seasonal lighting, weather, layered score, localized narration, volume settings and WebGL2 batching with Canvas fallback.
- [ ] Release • 100 seeded matches per map and difficulty, both languages, all endings, no blockers, external playtests, two-hour hardware runs, 30/60 FPS device tiers, under 10 s startup and under 100 ms input feedback. Signed APK and AAB, offline web edition, guide, credits and changelog.
- [ ] Later • Multiplayer and 3D research after the offline release.

## Implementation log

1. Verified private osotrad/hartvale and main commit 77bff43. Pushed v0.2.0. Original simulation suite passed.
2. Added this ledger, bug reporting template and CI workflow. Remote checks and releases require a successful GitHub run.
3. Created ten GitHub milestones. Added original title illustration, in-game language switch, bundled Cinzel, Noto Naskh Arabic and Noto Sans Arabic, Android labels, recovery messages and an offline asset manifest. Arabic QA follows game integration.
4. Added 24 bilingual missions, two persistent choices, three coronations, three doctrines, stars, replay and New Game Plus. Added 16 regional variations on the river map, eight rival build and draft profiles, difficulty and skirmish settings, seven non-story modes and twelve province bonuses.
5. Added an expanded troop roster and 16 original trade and defense structures. Implemented support, cavalry and pike counters, new production chains, snowfall and rain. Existing defense and conquest simulations passed. Physical logistics, four-way combat, occupied fortifications and full animation sets remain open.
6. Added versioned local profiles with legacy import, ten manual and three rotating save slots per profile. Changed the GitHub runner to Ubuntu 24.04 after the Playwright package rejected Ubuntu 26.04.
7. Verified all 24 openings, the first two economic victories, every region and the v0.2 control regression suite. Fixed a missing second wall in the siege setup. Added an Android emulator launch, tap and cold-resume check.
8. Added an Arabic text audit over the interface, tablet-sized phone screenshots, profile switching, manual load, conquest persistence and mission progression tests. Corrected the orchard translation and installed the SDK command-line environment in CI. Restricted release writes to tagged builds.
9. Added a local AAB build from the APK assets and dex with Google bundletool validation. Replaced the retired Android SDK tools package in both runners.
10. Bilingual UI audit passed with no unmatched phrases. GitHub workflow 51158078836 passed. Added drag-to-face with formation preview and retreat, controllable gates, archer posts, armour counters, visible deliveries and interception for timber, stone, orchard food and bread. Added skirmish scouting, fog, food deals and paid truces. Base geometry is still shared. Gates and wall posts do not simulate walking on parapets.
11. Delivered a 45-option construction menu, 16 soldier roles and seven siege types. Added stables, training facilities, a forge, supply post, citadel, wool/cloth sales and district buildings. Verified economic expansion and a funded assault by each of the eight rival profiles. Added CI validation of the Android bundle.
12. Allied-opponent skirmishes now run four households with separate budgets, staff, queues, building plans and attack timers. Missions 15 and 20 use two and three opponents. Verified equal starts, funded growth, deterministic resume, elimination, fog scouting, garrison withdrawal and freight. Alliances are fixed at deployment.
13. Added 60 persistent honours for campaign wins, three-star results and captured provinces. Added four selectable banner colours, cycling daylight and independent music and effects settings.
14. Completed a scripted victory in each of 24 missions, including a separate standard Blackwater siege. Levels 5, 15 and 20 use Story difficulty in the suite. Other levels use Normal. Tuned campaign muster ceilings and strategy. Adjusted the emulator data partition after its disk requirement exceeded the hosted worker capacity. Remaining work includes playtest pacing and device validation.
15. Added five original illustrated chapter strips, an English and Arabic guide, recovery from an unreadable current snapshot, corrected production descriptions and left-to-right isolation for Arabic numeric ratios. Local signed APK and validated development AAB are available. Tested offline relaunch in Chromium.
16. Full campaign CI run 51160676101 passed. Configured the emulator directory explicitly after avdmanager used an unexpected default. The local APK asset tests passed on Chromium touch and desktop with offline reloading.

## Version 0.3.0 verification

**Playable preview.** The release tag points to a003d3d. The implementation log above records each step and the roadmap keeps broader goals open until their acceptance criteria are met.

| Delivered and exercised | Remaining work |
| --- | --- |
| English and Arabic interface, story, original illustrations, offline fonts, locale switching, device labels | Independent Arabic editorial review and physical-device accessibility testing |
| Five chapters, 24 winnable scenarios, 72 stars, two choices, all ending combinations and three coronations | Human pacing and replay testing. The scripted route took about 110 simulation minutes. The campaign length target is still open. |
| Three profiles, 10 manual slots, three rotating checkpoints, legacy key retention, offline web launch | Storage quota stress and a transactional save database |
| 45 build options, deliveries, worker assignment, 16 soldier roles, seven siege types, archer posts, gates and formation controls | Real wall traversal, moats, drawbridges, fire propagation, combat morale, detailed animation cycles and road building |
| Four households, eight rival priorities, fog, trades, temporary truces and eight modes | Flexible diplomacy, better counter-strategies, full visibility parity, more varied battlefields and a large-scale balance sweep |
| 16 variations on one valley with different crossings, woods, tints and weather | Distinct geographic layouts with coastline, elevations and several map sizes |
| 200 units in a Chromium simulation smoke test | Android frame rate, memory and thermal tests, WebGL2 batching and external playtesting |
| Two adaptive music layers, original effects and volume controls | Additional score, recorded voices and localized narration |

The 0.3.0 preview is a development build. Production signing, store submission, multiplayer and a 3D edition are outside this release.

17. Verified v0.3.0 APK, HTML and AAB on the private GitHub prerelease. Verified all four choice combinations, touch drag facing and 200 simulated units in Chromium. Added explicit AVD registration and diagnostics after the emulator could not resolve its new storage path.

18. Covered all 640 combinations of 16 regions, 5 difficulties and 8 lords against an idle player. Every rival established barracks and launched a successful attack before the ten-minute cutoff. Mean first attacks by tier were 221, 161, 118, 93 and 78 simulation seconds. This is a deterministic opening and pathfinding check. The full randomized balance and human testing goals remain open. Reproduce the sweep with node tests/matrix.cjs followed by an offset from 0 through 7, once per offset.
19. The Android 13 image enforces its 7.2 GB userdata minimum despite the smaller partition request. Free unused SDK space on GitHub-hosted smoke-test VMs before checkout. Capture structured title, gameplay and resume evidence in CI.

## Version 0.3.1 • Company orders

20. Added a scrolling list of troop types with individual counts, a fixed All button, bracket shortcuts and bilingual labels for icon controls. Command one type at a time without changing saved groups or including new recruits. Updated both player guides and refreshed the offline cache. A short-screen tap test caught an overlap near the clear button. Reduced the toolbar height and verified the original waypoint tap, patrol, group recall, filtering and all 23 troop and engine types in both languages using the packaged APK assets in Chromium. Built and signed version code 4 and validated the development AAB.

يمكن الآن اختيار نوع واحد من الجنود داخل الفرقة وإصدار أوامر له وحده. يعيد زر «الكل» تحديد الناجين من الفرقة الأصلية، ولا يضمّ المجنّدين الجدد.

21. Android 13 run 51251649366 installed the app and launched its activity, then the emulator lost its connection during screen capture. Replaced screenshot-based navigation with a separate Android instrumentation APK. It checks the English title, injects touchscreen events to switch to Arabic and start a battle, then force-stops the game and checks the saved Arabic match after a cold launch. The harness builds and verifies locally with bash tests/device.sh --build-only. It is excluded from game builds.
