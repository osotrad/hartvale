# Hartvale • Wars of the Broken Crown
## خطة تطوير هارتفيل • حروب التاج المكسور

Build a medieval strategy game for Android and the web. Every milestone must update this ledger in the same commit as the change. A shipped feature requires working player controls, English and Arabic text, offline assets and verification. Partial work stays open. Use feature branches and test the same commit before merging.

تعمل اللعبة دون اتصال بالإنترنت. يدعم كل إصدار اللغتين العربية والإنجليزية، مع خطوط مضمّنة واتجاه صحيح للنص وأزرار واضحة على الهاتف. يُحدّث هذا السجل عند إنجاز كل مرحلة، وتبقى الميزات غير المكتملة قيد التطوير.

<a id="handoff"></a>
## تسليم العمل للوكيل التالي • Current handoff

اقرأ [تعليمات العمل والتسليم](AGENTS.md) أولًا. حدّث هذا القسم في نهاية كل مهمة، واترك التفاصيل التاريخية في سجل التنفيذ أدناه.

**مراجعة الميدان • 0.4.5-field.1 • بناء 17** — تمّت متابعة [فرع الأداء](https://github.com/osotrad/hartvale/tree/perf/android-battles) من `7bb9dd9` دون دمج. لحزمة `games.hartvale.siege.review17` حفظ مستقل وتوقيع تطوير. ذاكرة الويب `hartvale-field-preview-1`. حافظ على النسخة السابقة.

- يصل العامل بالحمولة إلى باب المقر أو المخزن. تُعرض خطوط الإمداد أيضًا في النمط الكلاسيكي، مع الاحتفاظ بالدخل المباشر. السوق يدعم الكميات حتى أقصى عدد من العشرات. تستمر المحاكاة والحفظ التلقائي خلف نوافذ اللعب. يبقى الإيقاف في القائمة الرئيسية وفروعها والنتيجة واختيار المكافأة وعند مغادرة التطبيق.
- راجع [حالات 07 و09 و14 و18](docs/PLAYTEST.md#field17) و[اختبار التحديث](README.md#phone-review). نجحت فحوص اللمس واللغة و44 حالة لرحلة العامل والسوق. التالي مراجعة التسليم على الهاتف، وتجربة صفقة كبيرة أثناء الحصاد والتحقق من المؤقت في القوائم. لا تدمج قبل موافقة المالك. تبقى مراجعة الأداء على الهاتف للبناء 16 وما بعده مفتوحة.
- اجتاز [f5321e5](https://github.com/osotrad/hartvale/commit/f5321e51e633fa808788d4bd2bc9b37bd6c2dc86) [فحوص اللعبة](https://github.com/osotrad/hartvale/actions/runs/52477265840) و[محاكي أندرويد 13](https://github.com/osotrad/hartvale/actions/runs/52477272084). نجح بيع 100 حجر من 137، ونجح الفحص الموسّع في 136 بداية بالمتصفح. راجع الحالة التي يحددها المالك إذا بقي اختلاف بين مراحل بعينها.

**مراجعة المعارك • 0.4.5-battle.1 • بناء 16** — فرع [perf/android-battles](https://github.com/osotrad/hartvale/tree/perf/android-battles) من `53f3e74`. أبقِه منفصلًا حتى يختبره المالك ويوافق. لا نشر ولا وسم. يبقى قياس الهاتف الفعلي مفتوحًا.

- خفّضنا كلفة رسم الجنود والضباب وجهّزنا لافتات الميدان مسبقًا. لم تتغير خطوة المحاكاة أو قواعد الرؤية أو صيغة الحفظ. ذاكرة الويب `hartvale-battle-preview-1`. لتطبيق المراجعة `review16` حفظ مستقل.
- راجع [اختبار 210 جنود](docs/PLAYTEST.md#battle16) و[أوامر المقارنة](README.md#phone-review). نجحت محليًا فحوص الرسم والترقية من 0.4.4 و15 والبوابة المزدحمة. نجح [اختبار أندرويد 13](https://github.com/osotrad/hartvale/actions/runs/52455132954) في التشغيل والاستئناف. بلغ الاشتباك على المحاكي البرمجي 5.2 إطارًا/ث، وعلى Chromium المبطّأ 28.8 تلقائيًا و42.2 عند تثبيت الدقة على 497×223. ظهرت فواصل طويلة، فتبقى الحالة مفتوحة. التالي قياس الاشتباك على الهاتف الفعلي مع الضباب والتحريك ومعاينة البناء. الهدف 30 إطارًا/ث على الأقل بلا توقف ملحوظ، مع استجابة اللمس واستعادة الحفظ.
- اجتاز [f9e1511](https://github.com/osotrad/hartvale/commit/f9e15117a7b8613dc501357b591a7c8d7a42eec6) [فحوص اللعبة والحزم](https://github.com/osotrad/hartvale/actions/runs/52455129736). طابقنا حزمة المراجعة بملفات الفرع. اختبرها بجانب النسخة القديمة، واحتفظ بالحفظ السابق.

**الدمج المعتمد • بناء 15 على `main`** — وافق المالك على الدمج. دُمج `feature/visual-polish` عند [eb1fafb](https://github.com/osotrad/hartvale/commit/eb1fafb0c950d3e6f29c631e3308e5d4f7d29339) بمحتوى مطابق لآخر مراجعة. لم ننشر إصدارًا أو وسمًا جديدًا. آخر إصدار تمهيدي منشور هو `v0.4.4`. تظل نسخة المراجعة `review15` مستقلة عن حفظ التطبيق العادي.

- نجحت [اختبارات الدمج](https://github.com/osotrad/hartvale/actions/runs/52365799443) و[استعادة الحفظ على محاكي أندرويد 13](https://github.com/osotrad/hartvale/actions/runs/52365893574). سجّل المتصفح 53.93 إطارًا في الثانية أثناء دورية 210 جنود و44.44 مع الضباب. بقي المحاكي دون الهدف. لا تتوفر قياسات من هاتف فعلي للبناء 15.
- **خطة ما بعد الدمج E2 / 01 / 09 / 23** — ابدأ من `main` على فرع جديد لاختبار ضغط المعارك على أندرويد. قِس أداء 210 جنود متحركين مع ضباب الحرب أثناء تحريك الكاميرا ومعاينة البناء. كرر القياس أثناء الاشتباك وسجّل أطول فاصل بين الإطارات واستجابة اللمس. الهدف 30 إطارًا في الثانية على الأقل دون توقفات ملحوظة. اختبر الحفظ والاستئناف ومرور العربات عبر بوابة مزدحمة قبل أي إصدار. راجع [نتائج الدمج](docs/PLAYTEST.md#merged-visuals).

### سجل المراجعات السابقة • Review history

**رحلة العامل • 0.4.5-visual.5** — اختُبر بناء 15 على `feature/visual-polish` بعد تحسّن أداء 14 على هاتف المالك. الموافقة على الدمج مسجّلة أعلاه. تبقى قياسات الأداء على الهاتف الفعلي مفتوحة.

- Review [worker returns](docs/PLAYTEST.md#worker-returns) in Arabic at normal zoom. Track one sawmill and one field from pickup to storage and back. Repeat with a closed gate and a resumed save. Inspect Graphics after sweeping the field. Require a continuous round trip, one shipment credit, no duplicate at the bench and no visible stalls.
- `game/logistics.js` keeps real outbound freight in `carts` and empty returns or hand deliveries in `haulers`. Keep the 50 ms tick. Rebuild the baked poses with `node tools/bake-workers.cjs` only if changing artwork. Offline cache `hartvale-visual-preview-5`. Existing Web saves resume. Android review15 has independent saves.
- Run `node pack.cjs`, `node tests/deliveries.cjs`, `node tests/villagers.cjs`, then the [phone checks](README.md#phone-review). [Game checks for 2b5b461](https://github.com/osotrad/hartvale/actions/runs/52362355676) and two Android 13 runs passed. All 64 test shipments returned across 16 maps. The emulator measured 8.8 and 11.7 FPS in the Performance village. E2 remains open on physical hardware. See [timings and verified downloads](docs/PLAYTEST.md#worker-returns).

**مراجعة أداء الهاتف • 0.4.5-visual.4** — بناء 14 على `feature/visual-polish`. أرسل المالك قياسًا لبناء 13 على متوازن، بدقة 1356×609 ومعدل 4 إطارات في الثانية وفاصل أقصى 483 مللي ثانية. راجع [الاختبار والتغييرات](docs/PLAYTEST.md#phone-pacing). لا تدمج أو تنشر قبل اختبار المالك وموافقته. استخدم نسخة Hartvale 14 المنفصلة لحماية تقدّم النسخة السابقة. لا تشارك النسختان ملفات الحفظ.

- اجتاز [14ef978](https://github.com/osotrad/hartvale/commit/14ef978607ad57719ed1245a437497eaa06cf673) فحوص GitHub وتثبيت النسختين معًا واسترجاع الحفظ على محاكي Android 13. دقة الميدان التلقائية حسّنت اختبار القرية المقيّد في المتصفح، لكن المحاكي البرمجي بقي دون 30 إطارًا في الثانية. طابقت الحزم مصدر اللعبة. آخر تعديل توثيق فقط. اختبر على هاتف المالك قبل اعتماد الأداء.
- E2 / 09 / 23. `adaptiveField` in `game/graphics.js` limits field scale under sustained pressure. Inspect `fieldTiming` in Graphics and distinguish the JavaScript costs from frame presentation. `paintVillager` reads the original 557 poses from `workers.webp`. Regeneration and comparison commands are in the [build guide](README.md#phone-review). Web cache `hartvale-visual-preview-4`. No gameplay or save schema changes. Repeat the owner's village, sweep and combat on the reporting device. Aim for sustained 30 FPS or better without visible stalls. Keep physical acceptance open.

**مراجعة الأداء السابقة • 0.4.5-visual.3** — بناء 13 على `feature/visual-polish` لمعالجة التقطّع الذي رصده المالك في بناء 12. لا تدمج أو تنشر قبل اختبار المالك وموافقته. [التشخيص والقياسات](docs/PLAYTEST.md#android-pacing). حافظ على ملفات الحفظ الحالية عند اختلاف توقيع التطوير.

- Cache `hartvale-visual-preview-3`. No save or setup changes. Test build 13 on the reporting phone during play, camera drag, zoom and placement. After each test inspect Recent play in Graphics. Compare the longest gap as well as the average. The WebView emulator is software rendered and cannot certify a device.

- اجتاز [بناء 13](https://github.com/osotrad/hartvale/commit/303c33c2365a273ed001af50826f679368a157c4) [اختبارات اللعبة والحزم](https://github.com/osotrad/hartvale/actions/runs/52308577930). في اختبار المتصفح المقيّد تحسّن عرض الخريطة من 15 إلى 59 إطارًا في الثانية. بقيت وقفات عند المرور الأول بالكاميرا. يختلف توقيع APK عن بناء 12. اختبر على جهاز خالٍ من الحفظ المهم. آخر تعديل للتوثيق فقط.
- [Android 13](https://github.com/osotrad/hartvale/actions/runs/52308578126/attempts/3) passed launch and restart after two initial WebView timeouts. The overview improved on software rendering. Village timing worsened in the short emulator sample.
- E2 / 09 / 23. Start in Performance, repeat a full sweep with fog and three rivals, then repeat under combat load. Check the first pass separately. Target sustained 30 FPS or better without visible stalls. Check `useOverview`, `blitView`, `stamp` and `fieldTiming` alongside the [measured results](docs/PLAYTEST.md#android-pacing).

**مراجعة القرية • 0.4.5-visual.2** — بناء 12 على `feature/visual-polish` بعد ملاحظات المالك على بناء 11. اختبر العمّال والعربات وشريط الموارد المختصر قبل الدمج. يبقى الفرع مستقلًا حتى يختبره المالك ويوافق على الدمج. لا تنشر إصدارًا.

- اجتاز [التزام اللعبة 6aeb042](https://github.com/osotrad/hartvale/commit/6aeb0426e417acd70f741e1a5d37dfa37e437c77) فحوص GitHub ومحاكي Android 13. طابقت الحزم الموقّعة المصدر. شمل اختبار القرية في المتصفح 19 عاملًا وتسع عربات كحد أقصى. راجع [القياسات](docs/PLAYTEST.md#village-review) قبل اختبار الهاتف. آخر تعديل للتوثيق فقط.
- [Village checks](docs/PLAYTEST.md#village-review). `game/villagers.js` draws the yard and interpolates visible freight. Keep transport, stock and work assignments in the simulation. The new script is packaged with the game. Cache `hartvale-visual-preview-2`. No changes to saves, settings or dependencies.
- Next, on a separate Android phone, watch the crew at high zoom through two harvests, block and reopen a supply route and inspect the six counters in both languages. Check touch, timing and heat. Keep the physical 30 FPS check and owner approval open. Protect existing saves if development signatures differ.

**مراجعة الرسومات السابقة • 0.4.5-visual** — بناء 11 على `feature/visual-polish` من `main` عند `65141e0`، وهو الإصدار التمهيدي 0.4.4. طلب المالك تقديم الرسومات والحركة وخيارات الجودة. اترك الفرع منفصلًا حتى يتسلّم المالك النسخة ويختبرها ويوافق على الدمج. لا تنشر إصدارًا.

- اجتاز [التزام اللعبة a28b4b8](https://github.com/osotrad/hartvale/commit/a28b4b8d0c33b74dae80f9289f30557e192885d9) فحوص البناء ومحاكي Android 13. التحديث التالي للوثائق فقط. سجّل المتصفح 34.58 إطارًا في الثانية مع 210 وحدات متحركة والضباب ووضع البناء على الإعداد المتوازن. ينتظر الفرع اختبار المالك على هاتف فعلي.
- [Visual checks and open device work](docs/PLAYTEST.md#visual-review). The game keeps the 50 ms simulation, save schema and local profiles. Graphics choices use `hart.graphics` only. Web cache `hartvale-visual-preview-1`. Follow [the guide](docs/GUIDE.md#graphics) to switch presets. No external assets or setup changes.
- Next, test both languages and moving armies with fog and construction on a separate Android phone. Check frame pacing, input, selection and reloading at each quality. Keep the 30 FPS hardware gate open. Development signatures can differ. Preserve any installation with valuable saves.

**Previous handoff · 0.4.4 prerelease • Round three and E5** — Owner approved merging [#16](https://github.com/osotrad/hartvale/pull/16) and publishing a prerelease from its verified merge. Android code 10, cache `hartvale-preview-044-v10`. Verify [the prerelease and its three assets](https://github.com/osotrad/hartvale/releases/tag/v0.4.4) against the build linked on #16. Discard the earlier 4c0e84c benchmark as a release reference. Keep installations holding saves because test signatures vary.

- [Release checks and remaining field work](docs/PLAYTEST.md#preview-044). The opening and Survival changes apply to existing rules and paid units. Saved raid deadlines survive reload. Reproduce the latest results with `tests/opening.cjs`, `tests/pacing.cjs --early`, `tests/ford.cjs` and `tests/survival.cjs` using Node. Check #16 for hosted test logs and final SHA-256 values.
- Next, field-test the released APK on a separate Android phone. Measure moving 210-unit FPS with fog and placement, audio focus, TalkBack, cutouts, manual save deletion under quota and Back. Retest Hard mission 18 and mission 7 on the two highest tiers. Use the seven-agent register before resuming expansion.

## Current priority • أولويات ما بعد الاختبار

**توجيه المالك** — الأولوية لحل ملاحظات الوكلاء السبعة بأرقامها الأصلية. نؤجل التوسّع في خطة التنفيذ العامة، ونحتسب التقدّم فيها حين يحقّقه إصلاح إحدى الملاحظات مباشرة.

[Playtest register and menu redesign](docs/PLAYTEST.md) · [Menu screens and acceptance tests](docs/PLAYTEST.md#menu-redesign)

The independent 0.4.0 review changes the order of work after 0.4.1. Resolve the following issues before resuming expansion. The register tracks the evidence, owner area and retest for each finding. Use the current handoff above and the register to distinguish verified cases from open acceptance tests.

1. **Protect progress and access.** Test storage exhaustion, New Game+ doctrines and crowded mobile controls first. Measure and remove the recurring canvas filter cost in large battles.
2. **Redesign the menus.** Begin with Title, Continue, Back, Pause and Saves. Give mode selection, briefings, doctrines, settings, construction, battle orders and honours the same navigation rules. Test real taps, keyboard navigation and Arabic reading order on every affected screen. This starts alongside step 1.
3. **Restore fair battles.** Separate raid schedules and estate payouts. Close truce, visibility, escort and blocked-cart gaps.
4. **Make sieges require a breach.** Protect both flanks at deployment and retest 16 Siege Master regions and story missions 10, 18 and 24. Integrate gate traffic and garrison checks here.
5. **Tune the corrected rules.** Compare all 120 mission and difficulty combinations, a 22-wave Survival run, all 45 build options and the full Kingdom Wars cycle before adjusting progression or adding new modes.

بعد مراجعة تقرير الاختبار، نبدأ بحماية الحفظ والمذاهب وإصلاح الأوامر المحجوبة وبطء المعارك. نعيد تصميم القوائم من الشاشة الرئيسية حتى الحفظ والإعدادات، ونتحقق من الرجوع واللمس واتجاه القراءة بالعربية والإنجليزية. يلي ذلك إصلاح التحالفات والهدن وضباب الحرب والحصار، ثم نعيد قياس صعوبة المهمات والاقتصاد. نُفّذ جزء من الإصلاحات. يوضّح ملخص التسليم أعلاه وسجل الاختبارات ما أُنجز وما بقي.

## Roadmap and release gates

- [x] v0.2 • Private repository, reviewed source, original assets, tag and simulation baseline.
- [x] Foundation • Build automation, issue templates, milestones and release downloads. Track local signing separately from Play signing.
- [ ] Language follow-up • Verify populated event logs, dynamic rival names, Arabic number order and plurals in the [menu matrix](docs/PLAYTEST.md#menu-redesign).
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

## Field roadmap • مراحل تطوير الميدان

Keep existing profiles playable. Set the map rules in the save when a match starts, preserve the old valley rules for existing saves and rerun the bilingual and offline checks after each change.

| Order | Player experience | How to verify |
| --- | --- | --- |
| 1 • Maps / الخرائط | Choose a larger frontier, a coastal pass or a valley split by two rivers. Show starts, resources and crossings before deployment. | Check reachability for every start, flag and supply route. Verify touch panning, zoom, the minimap and restoration at each size. Run the 640 opening cases again. |
| 2 • March / المسير | Give the formation one route, narrow it to cross gates and bridges, then reform on open ground. Separate walk, turn, fire, reload and fall animations. | March a mixed force through two bottlenecks, reverse it, save mid-crossing and resume. Compare casualties, paths and arrival times at each game speed. |
| 3 • Rivals / الخصوم | Rivals use the same starting resources and scouting rules. They can rebuild lost industry, intercept supplies and protect siege trains. | Record budgets, scouting and construction. Cut timber and food deliveries, then verify recovery without free resources or knowledge of hidden targets. |
| 4 • Siege / الحصار | Add stairs, walkable ramparts, breach paths and bridge controls. Add civilian roads, fire crews and repair priorities. | Win and lose a Blackwater siege from both sides. Break a gate while a column is inside and inspect every displaced unit. |
| 5 • Story / القصة | Refine the 24 missions with independent English and Arabic playtesters. Adjust pacing and teach company orders in the opening chapter. | Log time to first order, retries, unused systems and where players leave. Review both choices and all three endings with native speakers. Keep any future narration optional and subtitled. |
| 6 • Android / أندرويد | Stabilize long sessions on entry-level and mid-range phones. Keep all game assets available offline. | Measure cold start, memory, frame pacing and battery use for two hours. Test interruption, low storage, update and recovery with real saves before production signing. |

تشمل خطة الميدان توسيع ساحات القتال وتنظيم عبور التشكيلات للجسور والبوابات وتحسين قرارات الخصوم والحصار. نختبر كل مرحلة بالعربية والإنجليزية مع الحفاظ على ملفات الحفظ القديمة. تسبق تجربة اللعبة على هواتف فعلية أي إصدار نهائي.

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

22. GitHub verified the company controls, full campaign, languages, offline run and both Android packages in 51252890513. The v0.3.1 private prerelease was published by 51253308153. All 34 game files match between the local APK, AAB and source. Android 13 run 51252888996 installed both APKs before the emulator process crashed with an invalid color buffer. Disable host GPU emulation for the next check and log each input and assertion from the device. Added a prioritized map, movement, rival, siege, story and hardware checklist.

23. Tested an actual offline web upgrade from the v0.3.0 tag to v0.3.1 with a fresh Arabic profile. The new worker took control and the previous mission resumed without a network connection. The manual slot was byte-for-byte unchanged. We loaded it, recalled the original numbered squad and issued Hold to the longbow alone. Added tests/upgrade.cjs and reproduction steps in README.md. This covers web storage on the same origin. The Android signing key still determines whether an APK can update an installed game.

24. Android 13 run 51253960824 confirmed real touch switching from English to Arabic and live gameplay. The test killed the process at 0.25 simulation seconds, before the first timed save. Arabic persisted but the current game did not. Require a snapshot with positive elapsed time and allow WebView eight seconds to commit before testing cold resume. Abrupt termination immediately after creation remains a known risk. Add durable Android snapshots with explicit write acknowledgements in the engine milestone.

25. Run 51254722209 switched to Arabic but stayed on the title when the next touch came less than a second later. Wait for fonts, scroll the target into view and synchronize the test with the WebView visual state before calculating each touch. Documented Android save timing and force-stop risk in the English and Arabic player guide.

26. [Android 13 run 51255434277](https://github.com/osotrad/hartvale/actions/runs/51255434277) passed on the 600 × 1280 emulator in landscape. Verified the English title, a touch switch to Arabic with RTL layout, a touch launch into live gameplay, a positive-time autosave, force-stop, Arabic Resume and live play with the three original troops. The test allows eight seconds for WebView storage to settle. It does not guarantee recovery from immediate termination or establish frame rate on hardware. The game files are unchanged from v0.3.1.

نجح اختبار أندرويد 13 على المحاكي. بدّلنا اللغة من الإنجليزية إلى العربية وبدأنا معركة باللمس. بعد الحفظ التلقائي وإيقاف التطبيق قسريًا، استأنفنا المعركة بالعربية مع الجنود الثلاثة. ما زال قياس الأداء على هواتف فعلية مطلوبًا.

## Version 0.4 • The frontiers / التخوم

27. Replaced fixed valley geometry for new non-story games with four layouts across 16 regions. The high frontier has three ridge passes and 89% more area than the old valley. Coastal maps have an impassable inlet. Twin rivers enclose three island estates and use six bridges. Campaign, classic matches and saves without a layout field retain their original geography. Adapted fog, camera, minimap, route grids, allied seats, raids and the cart network. The 48 deployment configurations passed 1,260 reachability checks. All 640 idle-player trials mustered an AI army and defeated the idle hall.

28. Added an English and Arabic deployment survey with resources, crossings, landmarks and starting halls. The survey runs separately from the live world. Added layout groups to the battlefield picker and defaulted new skirmishes to King’s Reach. Chromium mobile tests passed in English and Arabic, including four households, fog, a cold restart and loading a coastal save from the island. These are four rule-based layouts. The 16 handcrafted map target remains open.

تضمّ المعارك خارج القصة أربع بيئات جغرافية. تعرض خريطة ما قبل المعركة مواقع المقرّات والإقطاعيات والجسور. احتفظت ملفات الحفظ القديمة وشخصيات الحملة بخرائطها الأصلية.

29. Ground orders for at least four soldiers and orders against stationary objectives now use a shared route to choose bridges. Troops file across in three columns, follow the selected sequence on twin rivers and recover their assigned places. New orders cancel previous crossing instructions. Fixed a stall when soldiers crowded the same corner. Verified 18-unit marches across all 16 regions, with a mid-crossing save, reversed route and cancellation on the island. All 24 scripted victories passed again. Mission 10 uses the existing Blackwater siege strategy and mission 18 uses a smaller initial sortie with a longer reinforcement interval. Difficulty settings did not change. Shared routing through gates and new character animation cycles are still open.

30. Added a tactical map with View, March and Attack move. A selected force can travel to a distant estate without moving the camera. Shift appends a route. The map and minimap display the lead soldier’s planned route and final destination. Verified these commands in an Arabic browser session with 12 soldiers crossing both rivers and queuing the return journey. Extended the Android emulator test to open the new battlefield picker and check the dimensions of Iron Pass after cold restart. Bumped Android version code to 5 and rotated the offline cache.

31. An additional Siege Master audit found woodland overlapping the defender’s wall and fixed coordinates that displaced the attacking workshops on larger maps. Reserve the wall corridor only for newly created Siege Master games, save that terrain rule, and place the workshops relative to the keep. All 16 siege starts now have both wall segments and clear starting sites. Repeated the 640 skirmish tests after movement changes with zero stalls.

32. Reviewed a 24-soldier crossing in motion. Added clearance at each bridge entrance using the actual positions of approaching soldiers, steered units toward three separate files and kept health bars visible for wounded soldiers during the crossing. The Blackwater script now commits 15 troops earlier and reinforces after 90 seconds. It won on Normal at 427 simulated seconds. The game rules and AI difficulty were unchanged.

33. Android run 51261225886 switched languages and opened More modes, but Android rejected a system-wide tap aimed outside the test app's active window. The instrumentation now dispatches Android touch events directly to the in-bounds WebView. This tests the app and web input together and excludes system overlays.

34. The release candidate 8f93eb3 passed [GitHub verification](https://github.com/osotrad/hartvale/actions/runs/51261862426), including all 24 campaign victories, movement, deployment, localization, offline tests and Android packaging. The local development APK and validated bundle contain all 34 game files byte for byte. Verified offline web updates from 0.3.0 and 0.3.1. An Arabic 0.3.1 Iron Pass skirmish retained its original valley terrain, manual slot and saved squad. Updated the player guide and changelog in both languages and captured a 24-soldier training march over the two rivers.

35. [Android 13 run 51261861314](https://github.com/osotrad/hartvale/actions/runs/51261861314) passed both launch and cold restart on Iron Pass with Arabic, three troops, a 5880 × 3360 map and two river channels. Verified all three assets on the [private 0.4.0 prerelease](https://github.com/osotrad/hartvale/releases/tag/v0.4.0) after run 51262388044. The 30-second recording of Peaceful kingdom shows 24 trained soldiers crossing both bridges and returning to formation.

36. Added supply emergencies for all eight lord profiles in new-rules battles outside the campaign. Rivals remember the ambush site, can send two reserves there and prioritize paid reconstruction, food purchases and vital jobs. Carts now credit the actual intercepting faction and respect truces. Added saved cargo totals, route planning, escort orders and depot changes to the simulation. The new regression test destroyed the sawmills, markets and orchards of three simultaneous opponents and emptied their reserves. All 24 settlements resumed food, timber and military production. A save during reconstruction reproduced the same final state. Campaign scripts keep their existing economic priorities. Coordinated siege escorts and free-for-all diplomacy are still open.

تستطيع الممالك المنافسة إعادة بناء المناشر والبساتين من مواردها وإرسال الحرس إلى موقع الكمين. تُسجّل الغنائم باسم المملكة التي استولت على الشحنة، وتتوقف عمليات النهب أثناء الهدنة.

37. Added Supply lines to the resource bar in English and Arabic, with keyboard shortcut L, totals for each cargo type and the last six ambushes. Players can visit an incident, follow a route and send their selected field troops or up to two idle guards. The overlay distinguishes gold and green routes and marks losses for 60 seconds. Adjusted the camera for the selection bar and for ambushes near the edge of a zoomed-out battlefield. Added touch, translation and save checks, including an Android patrol and forced restart. Advanced Android to 0.4.1 (6) and refreshed the web cache. Verified offline updates from 0.3.0, 0.3.1 and 0.4.0 with Arabic progress, saved squads and the expected terrain. The GitHub API currently lists the repository as public. Visibility was left unchanged.

افتح «خطوط الإمداد» من شريط الموارد. اعرض حصيلة الشحنات، وانتقل إلى موقع الكمين، واختر دورية لحماية الطريق. تستمر الدورية بعد الحفظ والعودة إلى اللعبة.

38. Android run 51305874995 reached Iron Pass and wrote its first save, then a tap on the resource bar failed to open Stores. The bar used to replace every child every 350 ms. Kept the icons and controls in place, refreshed only the amounts and made the parent buttons the touch targets on coarse pointers. The browser test checks target stability across a refresh. Android instrumentation now checks for occlusion and sends both touch events in one UI task so slow frames cannot stretch a tap into a long press. A fresh emulator run is required.

39. Commit a6227f2 passed [game verification](https://github.com/osotrad/hartvale/actions/runs/51307077215) and [Android 13 launch and restart](https://github.com/osotrad/hartvale/actions/runs/51307077097). Android opened the Arabic ledger and sent two guards on Iron Pass. Both survived a forced restart with their patrol orders. Ten Chromium touches spanning a counter update reached the right controls in both languages. The APK and AAB contain the same 34 game files as the source. Replayed 80 idle-player matches covering all 16 regions at five difficulty settings. All opponents built barracks and defeated the idle player. The mean Normal first muster was 118 simulated seconds. A scripted success establishes reachability only. Human pacing, device performance and balance remain open.

نجح اختبار أندرويد ١٣ على المحاكي. بعد إيقاف اللعبة وإعادة فتحها بقيت الواجهة عربية وتابع الحارسان دوريتهما. ما زلنا بحاجة إلى اختبار الأداء على هواتف حقيقية.

40. [Release run 51307743071](https://github.com/osotrad/hartvale/actions/runs/51307743071) passed. Confirmed the APK, Android App Bundle and offline HTML on the [0.4.1 prerelease](https://github.com/osotrad/hartvale/releases/tag/v0.4.1). The development APK uses a different signing identity from the hosted workflow. The web edition and Android app keep separate saves.

41. Reviewed the seven-agent 0.4.0 audit against 0.4.1 and recorded [open work and retest criteria](docs/PLAYTEST.md). Reproduced the missing north wall, 16 siege bypasses, blocked lead raids, triple estate income, truce effects, blocked carts, New Game+ perk loss, quota failure, untranslated logs and English control overlap. Measured the canvas filter cost in a short Chromium comparison. Added a dedicated bilingual menu redesign at the owner's request. This entry records planning and diagnosis only.

راجعنا تقرير سبعة مختبرين وأعدنا اختبار عدد من المشكلات على الإصدار 0.4.1. أضفنا مسارًا مستقلًا لتحسين القوائم. لم تتغيّر ملفات اللعبة في هذه الخطوة.

### The Royal Court • البلاط الملكي

42. Stage A, 07 and 08. Added lossless compression for large snapshots with a legacy JSON reader, a campaign storage reserve, failed-write status and retry. Fixed recovery from an unreadable current save and retained all three doctrine slots in New Game+. Briefings show the actual capped difficulty. Added doctrine descriptions in both languages. A 200-unit match across 42 simulated slots replayed identically, including queued movement and patrols. Device storage checks remain open.

أضفنا ضغطًا للحفظ دون فقدان البيانات وتنبيهًا عند تعذّر الحفظ. تحتفظ اللعبة الجديدة الإضافية بخانات المذاهب الثلاث وتعرض الصعوبة الفعلية.

43. Stage A, 01 and 23. Replaced per-frame canvas filters with cached cloth colors for each opposing faction. Corrected fill and stroke drawing and banner zero. Placement markers reuse legal static sites and check moving rivals. On Chromium 156 at 1280 × 800 with simulation paused, 12 warm intervals averaged 31.9 ms for 60 mixed units and 40.2 ms for 210, previously 60.9 and 378.6 ms. These short desktop checks do not qualify phone performance. Sustained physical-device runs remain open.

44. Stage A, 09 and M1–M3. Rebuilt the title, pause, settings and save screens. Added parent navigation, restored focus and scroll, labelled damaged slots and separated company orders from the minimap. Added automated checks in English and Arabic at five sizes including 640 × 360. Tested all ten command taps, closing Help, cancelling overwrite, company selection after casualties, a populated Arabic report, New Game+ and real browser storage exhaustion through Retry and reload. M5 and M6 follow-up corrected training estimates, damage bonus text, signed numbers and rival labels. Physical phone usability and native language review remain open.

أعدنا تصميم الشاشة الرئيسية والإيقاف المؤقت والإعدادات والحفظ. يعود زر الرجوع إلى الشاشة السابقة، وتبقى أوامر الفرقة بعيدة عن الخريطة المصغرة. اختبرنا اللغتين بخمسة أحجام للشاشة واختبرنا إعادة الحفظ بعد امتلاء مساحة المتصفح.

45. Stage B, first battle corrections. Coalition lords can launch independently. Overlapping attacks award supplies once per defeated force. Each captured estate pays one household and succession goes to the first surviving lord. Peace freezes capture, domination and wagon damage. Ceasefire checks include every hall and the restart delay applies to allies. Foundations grant no sight. Undiscovered keeps have no map shortcut or Assault, and stalled shipments can be looted. Added tests/fairness.cjs. All 24 scripted campaign paths won, including missions 15 and 20. Continue with sustained 1v3, movement near keeps during truces, the Mission 8 convoy route and siege perimeters.

يخطّط كل خصم لغارته بشكل مستقل. تذهب عوائد الإقطاعية إلى حاكم واحد، وتتوقف السيطرة وإصابة عربة المهمة أثناء الهدنة. لا تكشف أساسات الأبراج أرض العدو، ويمكن اعتراض العربات العالقة. نجحت المسارات الآلية للمهمات الأربع والعشرين.

46. [Game verification](https://github.com/osotrad/hartvale/actions/runs/51314497704) and [Android 13 emulator](https://github.com/osotrad/hartvale/actions/runs/51314495944) passed on `8ef77a5`. An Arabic Iron Pass restart restored both guards at 8.05 s after a 10.15 s observation. The offline update from 0.4.1 preserved the match, manual save and squad in Chromium. A 20-minute artificial defense recorded ten launches, seven resolved and three still dealing damage in the final second. See the [playtest register](docs/PLAYTEST.md) for test conditions and remaining checks.

نجح اختبار المحاكي بالعربية واستُعيد الحارسان بعد إيقاف التطبيق قسريًا. عادت المعركة إلى آخر حفظ قبل ٢٫١ ثانية من آخر قراءة. كما احتفظ تحديث المتصفح دون اتصال بالمعركة وخانة الحفظ والفرقة.

47. Timed 60.01 s of active simulation with 210 units holding orders in headless Chromium 156. Recorded 22.43 FPS, median frame interval 39.8 ms and 95th percentile 76.9 ms. At the end 208 of 210 units were in view. Target remains 30 FPS on the baseline phone. Profile the spikes and retest on physical Android hardware.

بلغ متوسط الأداء في المتصفح ٢٢٫٤٣ إطارًا في الثانية مع ٢١٠ جنود في المحاكاة. يبقى الهدف ٣٠ إطارًا في الثانية على هاتف أندرويد فعلي.

48. [Release verification](https://github.com/osotrad/hartvale/actions/runs/51364334930) passed and [0.4.2](https://github.com/osotrad/hartvale/releases/tag/v0.4.2) is available as an Android APK, AAB and standalone HTML preview. All 34 local game files matched the signed APK and bundle. The local and automated builds have different development signatures. Keep important saves on their original installation.

نشرنا النسخة التجريبية 0.4.2 لأندرويد والمتصفح. احتفظ بالتثبيت الذي يحوي تقدّمك، لأن اختلاف توقيع نسخ التطوير قد يمنع التحديث المباشر.

49. Added [AGENTS.md](AGENTS.md) and the [current handoff](#handoff) so a new agent can resume from the repository. The owner requires a documented and verified GitHub push after every work session with changes. Use a named branch for incomplete work. Documentation only on `docs/agent-handoff`. Verified 38 local links and anchors, 35 tracked code and test paths, shell and Node script syntax, Git setup and whitespace. Ran `node tests/fairness.cjs`, `node tests/storage.cjs` and `node tests/relief.cjs` successfully. The game version and playtest findings are unchanged.

أضفنا تعليمات دائمة للوكيل وملخص تسليم يُحدّث بعد كل مهمة. يشمل التسليم رفع العمل إلى GitHub والتحقق من وصوله وتسجيل ما يحتاجه الوكيل التالي. نجح فحص الروابط والمسارات واختبارات المعارك والحفظ والإمدادات. لم تتغيّر اللعبة أو حالة ملاحظات الوكلاء في هذه الخطوة.

50. B/06, branch `feature/truce-convoy`. Moved payment and muster timing into the simulation. Added a troop-only grid for reciprocal 670-pace protection, legacy withdrawal on load, dashed rings and bilingual treaty terms. Reproduced a 131-pace incursion before the fix. Node 24 fairness, relief, storage, march and simulation tests passed. See the [case log](docs/PLAYTEST.md) for reproduction and remaining checks.

أضفنا حماية متبادلة للمقرات خلال الهدنة، واختبرنا الحفظ والإلغاء المبكر والانتهاء الطبيعي ومنع الدفع المكرر.

51. B/13. Replaced the straight x-coordinate check with a legal route and a 30-pace arrival radius. Added bilingual wagon orders, field and map routes, a scout from the starting roster and automated tests for five difficulties, detours, blockages, interception, reload, truce and defeat. See `tests/convoy.cjs` and the [register](docs/PLAYTEST.md).

صارت مرافقة العربة أمرًا من شاشة المهمة الثامنة. أضفنا مسارًا ظاهرًا وكشّافًا من جنود الخصم واختبرنا الوصول الفعلي إلى المخاضة في الصعوبات الخمس.

52. Development build `0.4.3-dev` (Android code 8). Verified all 24 scripted wins, truce and convoy scenarios, storage and relief. Offline updates from v0.3.0 and v0.4.2 passed in Chromium with the original Arabic data. The latter loads a legacy encroachment and a separate mid-escort save. Use `UPGRADE_042=1 node tests/upgrade.cjs` after building both versions per README. Local development APK and AAB contain the same 34 game files. A simultaneous browser and build run exceeded the four-second timeout on the New game tap. The same four-second limit passed when running the language suite alone on the extracted APK assets. The merchant now uses the ox cart from frontier cell 14. Centering the camera no longer hides it under a flag.

تحققنا من فوز المسارات الآلية للمهمات الأربع والعشرين ومن التحديث دون اتصال من نسختين سابقتين. حزمة التطوير موقّعة بمفتاح محلي، وقد يختلف عن توقيع نسخة GitHub.

53. B/13. During review of the first passing [game build](https://github.com/osotrad/hartvale/actions/runs/51568135619) and [emulator test](https://github.com/osotrad/hartvale/actions/runs/51568134051), the escort crowded the wagon. Reproduced 18-pace spacing. Added `escortRanks` in `game/chronicle.js` to assign lead and flank positions relative to the route, fold them in at narrow gates and leave combat targets intact. Derive ranks from unit type and ID without new save fields. Node 24 passed `tests/convoy.cjs`, `tests/fairness.cjs` and `tests/story.cjs 8`. See B/13 for the spacing and gate assertions. Refreshed the offline cache to v8b.

عدّلنا توزيع الحرس بعد ملاحظة التزاحم في تسجيل اللعب. اجتاز الجنود الثلاثة والعربة فتحة البوابة ثم اتسع التشكيل من جديد، وبقي التشكيل بعد استعادة الحفظ.

54. Fast-forwarded `main` to [8b7d6b1](https://github.com/osotrad/hartvale/commit/8b7d6b1298e5dc6047f7cb848799a5915398ca57) after both feature workflows passed. [Main verification](https://github.com/osotrad/hartvale/actions/runs/51569273016) uses the same code. Added the convoy regression to the agent checklist. Android 13 launched and restored the Arabic patrol on restart. The workflow exercises launch and restart separately from campaign testing. Local Chromium 156 passed `APK=1 node tests/languages.cjs` and both [offline upgrade checks](README.md#test-the-offline-web-update) with cache v8b. APK signatures v2 and v3 verified. Bundletool validated the AAB. All 34 files matched the source in both packages. Development signatures may differ between local and hosted builds. Fifteen Node 24 mission 8 runs found a short path with the same timing on all settings. See [playtest notes](docs/PLAYTEST.md) for the setup. No phone performance or human balance conclusions. Next address B/18. Keep the separate workflow upgrade on the tooling backlog.

نجح التشغيل وإعادة التشغيل على المحاكي، وتحققنا من التحديث دون اتصال ومن تطابق ملفات أندرويد. في اختبار محدّد خسر حارس واحد ونجح اثنان أو ثلاثة في الصعوبات الخمس. لم نختبر هاتفًا فعليًا. الخطوة التالية هي حجز عدة شحنات اقتصادية خلف بوابة واحدة ومراجعة أصحاب الحمولات بعد استعادة الحفظ.

55. B/18. Reproduced loss of the patrol assignment at a closed gate. Keep posted guards in place, resume when passable, block theft across walls and route freight on civilian terrain. Do not merge fresh cargo with a load stuck away from the producer. See the [gate test](tests/relief.cjs) and [register](docs/PLAYTEST.md). Node 24 passed relief, convoy and storage.

ثبتنا الحراسة عند إغلاق البوابة، وتحقّقنا من تسليم كل حمولة أو نهبها مرة واحدة بعد استعادة الحفظ وسقوط الحاكم الأول.

56. B/17. Fog now invalidates hidden focus, retaliation and path data on sight changes and reload. Direct attacks become advances to the last known position. The same sight rules cover carts, hidden raid cues and combat effects. No save format change. Refresh old cart routes on first tick. Node 24 fairness and Chromium bundled deployment checks passed. Offline cache v8c.

تتوقف المطاردة عند آخر موقع معروف وتبقى الأوامر التالية. يشمل الاختبار اللاعب والخصم وحليفه واستعادة حفظ يحمل بيانات رؤية قديمة.

57. C/02 and C/05. Reproduced 16 open flanks and a missing wall in mission 24. Added completed perimeters, a second gate line in Blackwater, a royal keep in the finale and an equipped Siege Master force. New layout version 2 reserves the footprint without changing boolean terrain generation for old saves. Node 24 passed `tests/siege.cjs`, campaign and frontiers. Replayed story missions 10, 18 and 24 to victory. See [playtest register](docs/PLAYTEST.md) for attack orders and remaining risks. Updated workflow and offline cache v8d.

في البدايات الجديدة تتطلب القلاع فتح ثغرة. اجتازت الخرائط الست عشرة اختبار الفوز على الصعوبة العادية، منها خمس احتاج فيها مسار الاختبار إلى تعزيزات. بقيت تضاريس ملفات الحفظ القديمة مستقلة.

58. C/15. On `bd9dc5a`, ten crews yielded 60 shots per minute for each of three weapons. In `game/guild.js` each support pulse now assists an engine once and never carries unused help forward. Preserve the existing one-crew rate. `node tests/crews.cjs` covered 48 combinations of speed, crew count and weapon, plus range, recovery and household isolation. All 16 victories in `node tests/siege.cjs` passed again. No new save fields. Cache v8e.

حصرنا مكافأة إعادة التلقيم في مساعدة واحدة لكل آلة في الثانية، ونجحت اختبارات السرعات الأربع. تبقى حماية الحاميات وأولويات الاستهداف قيد المراجعة.

59. Verified [the game revision](https://github.com/osotrad/hartvale/commit/c719f20db12f1817f59539c04bb6eb3b59ad6cb9) on the work branch and fast-forwarded `main`. See [test evidence and coverage](docs/PLAYTEST.md#audit-status). Confirmed the local APK v2/v3 signature, AAB validation and identical copies of all 34 files from `game/` in both packages. Reproduced the next open issue C/16 on this revision. The [reproduction](docs/PLAYTEST.md#garrison-repro) is self-contained. GitHub reported action runtime deprecations. Keep tooling updates separate from gameplay fixes. The main workflow passed. From a clean archive of tracked files, repeated the four C/16 observations and passed `tests/fairness.cjs`, `tests/relief.cjs`, `tests/crews.cjs`, `tests/siege.cjs` and `node tests/story.cjs 10 18 24` with Node 24.

أضفنا خريطة لحالة جميع بنود تقرير الوكلاء ومثالًا لتكرار مشكلة الحامية. الخلل 16 ما زال مفتوحًا. لا يحتاج الوكيل القادم إلى مرفقات المحادثة أو ملفات محلية مؤقتة.

60. C/16 on `fix/garrison-melee`. Reproduced 70 → 62 HP through an intact wall before changing `game/sim.js`. Resolve posts before acquisition in `Realm.fight`, preserve direct focus while attacking the fort, reject melee in `Realm.hit` and call `leavePost` immediately on destruction. Updating every unit's aim on each step shifted unrelated story timings, so the final change preserves normal scan timing. No new save fields. See the [regression and outstanding cases](docs/PLAYTEST.md#garrison-retest).

    Local Node 24.24.0 passed `node tests/garrison.cjs`, `node tests/story.cjs 10 18 24` and all 12 workflow simulation scripts via `node tests/<name>.cjs` (simulation, campaign, frontiers, siege, crews, march, relief, fairness, convoy, storage, blackwater, story). All 16 Normal siege victories passed. The complete 24-mission story log matched the base revision byte for byte. Local checks used verified source files through the GitHub connector after Git transport failed TLS validation. Check remote CI for packaging and browser results. No local Android, offline upgrade or physical device run in this session.

61. C/16 on `fix/siege-priorities`. The shared siege roster in `game/guild.js` drives automatic breach priority, estate eligibility, scouting, workshop speed, crew support, assignment filters and the siege tab. Direct focus is unchanged. See [evidence and the map 12 correction](docs/PLAYTEST.md#engine-retest).

    Node 24.24.0 passed `node tests/engines.cjs`, all 12 simulation commands listed in entry 60 and the separate `node tests/story.cjs 10 18 24` run (270, 563 and 319 seconds). The final 16 siege strategies and all 24 campaign scenarios won. No local browser, offline upgrade, Android emulator or phone test. Verify remote CI on the reviewed commit.

62. 20b on `fix/siege-priorities` after [the engine commit](https://github.com/osotrad/hartvale/commit/3300281257d78bb678493738ea0490d2603ce520). Centralized defensive capabilities in `game/sim.js`. Shared slots and eligibility with controls, visibility and the building panel. Preserved existing watchtower-only scoring and clarified the objective. Replaced reach-based equipment allocation with explicit melee infantry eligibility in `game/guild.js`. Preserve issued armour on reload. Defensive arrows now use the same mitigation as longbows. See [the capability table](docs/PLAYTEST.md#defense-retest).

    Node 24.24.0 passed `node tests/defenses.cjs`, `node tests/garrison.cjs`, the 12 simulation commands in entry 60 and `node tests/story.cjs 10 18 24`. All 24 story traces matched the engine commit. The 16 Siege Master victories passed. Static syntax and whitespace checks passed. See the PR checks for bundled browser and packaging tests. No local upgrade, emulator or phone test.

63. Audit 14 on `fix/steel-inputs`. Reproduced a four-steel mine payment after a fletcher spent all timber. Moved smithy spending into `produceGoods` in `game/guild.js` and removed the separate payment from `Realm.harvest`. Preserve bow, stockpile, forge and smithy order and existing armour timing. Share the actual player market transaction between `game/app.js` and `Realm.trade`. The [trade comparison](docs/PLAYTEST.md#economy-retest) supports keeping specialist trade and current prices.

64. Audit 20c and 22. Split bread freight by producing bakery in `Realm.harvest` while preserving winter rounding and progress. Clarified treasury and Classic rules in both languages. Reproduced fast wins on 16 maps. A short list of candidate sites missed legal placements on two maps, so the scripted player tries more sites through the normal placement check. Reset region selection for Classic and after the challenge because the final challenge map leaked into the existing river crossing test.

   Local Node 24.24.0 passed all 12 [simulation commands](AGENTS.md) after the fixture correction. Story output matched the previous revision for all 24 missions. Repeated 10, 18 and 24 separately. The new suites covered 768 steel cases, 36 trade cycles, nine treasury pairs, 128 bakery cases, two recoveries and 96 Economic Challenge matches. Eight additional local reload checks used both sides, old and new code, plain JSON and packed saves. Start with five flour, two bakeries, a smithy, mine, fletcher and no wood. Save after harvest, reload and deliver 22 food once. Existing steel remains intact. The next harvest sends separate carts and grants no unfunded steel. No local browser, phone, Android emulator or cross-version offline update run. Use the PR checks for automated packaging and browser evidence.

65. Further 20c checks on the same branch after [the production fix](https://github.com/osotrad/hartvale/commit/0a69f8e781a978c353aafeb48a75144213645d79). `node tests/services.cjs` passed 24 healing and 36 warehouse cases on Node 24.24.0. The generic upgrade promise overstated the measured benefit. Updated `upgradeDetail` in `game/app.js` and bilingual healer descriptions in `game/guild.js` to show current effects. Kept durability, prices, healing and travel rules unchanged. See the [measurements](docs/PLAYTEST.md#economy-retest).

66. Audit 20c and M5 on `fix/training-specialists`, from GitHub `3b62262`. Reproduced stale base times in recruitment. Shared `trainingTime` between the cards and HUD in `game/app.js`, using `Realm.trainingRate`. Clarified building effects in both languages. Added `tests/training.cjs` and `tests/buildings.cjs` to the simulation runner and extended `tests/languages.cjs`. See the [test matrix](docs/PLAYTEST.md#training-retest).

   A separate experiment ignoring residual work below 1e-9 in `Realm.produce` changed battle outcomes. Mission 18 timed out at 900 seconds instead of winning at 563. Discarded that experiment. All 12 simulation commands in [AGENTS.md](AGENTS.md) passed on Node 24.24.0 with the original timing. All 24 story traces matched the preceding run. A local check loaded 24 partial queues from both revisions, both sides, all three schools and JSON or packed snapshots. Suspend the barracks after ten steps, reload, resume and verify two recruits in order without extra payment.

   Direct Git fetch failed certificate validation. Verified the relevant source and test blobs via GitHub and used the connector for delivery. The local Chromium launcher lacks its executable. Use the linked PR for full browser, offline and Android build evidence. No physical device, emulator or cross-version web upgrade test in this session.

67. Kingdom Wars 20a on `fix/kingdom-wars`, based on the owner-approved PR #4 merge. Reproduced missing tribute and the 12/12 dead end. `warPanel` and deployment in `game/hall.js` share the existing tribute rule with `warTribute` in `game/records.js`. Added an explicit confirmation and a storage check before replacing the active map. Each new war retains earned claims and increments a profile-local identifier so old slots cannot rewrite new ownership. Kept the normal campaign cycle independent. Updated Arabic, English, touch layout and offline cache.

   All 12 local simulation commands in [AGENTS.md](AGENTS.md) passed on Node 24.24.0. All 24 story traces matched the previous revision. The first isolated test harness lacked the snapshot name tables. Supplying them from `tests/realm.cjs` allowed the actual save decoder to run. See [20a evidence](docs/PLAYTEST.md#kingdom-retest) and the branch checks for the browser, offline and Android build results. Direct Git fetch failed certificate validation. Used verified GitHub blobs and the GitHub connector. Local Chromium was unavailable. No physical device, emulator or cross-version web upgrade test this session.

68. Phase D on `fix/phase-d-campaign` from the owner-approved PR #5 merge. Updated winter objectives, delivery cards and bilingual briefings in `game/chronicle.js`, `game/app.js` and `game/hall.js`. Verified 24 delivery cases, five idle/active comparisons and M13 completion boundaries. Removed the food penalty on new alliance grants. Tested all four decision paths, three endings, medal retention across legacy cycles and the three-slot doctrine limit. Added banners through 60 medals and optional Patronage at 20. See [20d and 21](docs/PLAYTEST.md#phase-d-retest).

69. Compared 24 missions on five difficulties using `tests/pacing.cjs`. The standard pass rose from 112 to 114 victories. Six alternative plans by mission and tier completed coverage. M23 now offers an optional earlier muster without bypassing the regroup period or a treaty. In Survival, isolated engines regain orders and existing reserves at a scheduled muster. Repeated 22 waves each against Aldric, Elara and Veyron with identical traces. Tested 96 delayed Economic Challenge openings in addition to the regular five plans and idle control. No price, deadline or default raid schedule changes.

70. All twelve local simulation commands in AGENTS.md plus the standalone trade and wealth checks passed on Node 24.24.0. All 24 default story runs won. M15 changed from 361 to 360 rounded-up seconds and M20 from 472 to 455 with the ration correction. The other story traces matched. Added bilingual browser checks for winter objectives, early muster, the honours hall and switching doctrines. Direct Git fetch failed certificate validation. Verified GitHub text blobs and used the connector. Local Chromium was unavailable. See branch CI for bundled browser, offline and Android package results. No physical phone, emulator, human balance session or previous-version upgrade run here.

71. Round two on `fix/round-two-e1`. Reproduced the protected convoy victory and failed ordinary slot retry before editing. Now a treaty stops the M8 wagon, and a subsequent save retries the exact pending slot. Added confirmed cancellation of a pending copy without deleting the existing save or changing profiles. New assaults during peace are rejected while existing orders survive.

72. Resolved the other round-two cases in simulation and presentation code. See the [NEW-01–14 matrix](docs/PLAYTEST.md#round-two) for specific checks and limits. Added bilingual feedback, targeted number formatting, audio preference guards, wall geometry, faction colors and tiled ground detail. Updated the offline cache. No release tag.

73. All twelve simulation commands in AGENTS.md passed locally on Node 24.24.0. Replayed all 131 Phase D campaign rows and 66 Survival waves with identical CSV results. The original convoy and quota checks had missed both high-priority regressions. Added focused tests, nine browser viewports and more bilingual flows. Direct Git fetch failed certificate validation. Used the GitHub connector and verified 58 source, test and documentation blobs against main. Local Chromium lacked its binary. Check the PR runs for packaged UI, offline and Android builds. Physical device, Safari, cross-version upgrade and human balance checks remain open.

74. E2 baseline on `perf/e2-battlefield` from the owner-approved PR #7 merge. Added an active Chromium field fixture and entry timing to the packaged play checks. See [E2 protocol](docs/PLAYTEST.md#e2).

75. E2 reuses the current landscape, merges sorted vegetation with moving objects and invalidates fog on exact sight inputs. Both maps and captured estates distinguish rival colors. Added browser pixel checks for issues 01, 23 and round-two visual findings. All twelve Node suites passed locally. See [field checks](docs/PLAYTEST.md#e2).

76. Added a bilingual map key limited to known coalition seats and matched the setup preview colors. Display calls read the surviving estate claimant without modifying saved ownership. All twelve Node suites passed again on Node 24.24.0. Packaged CI uses short frame samples by default. The [E2 protocol](docs/PLAYTEST.md#e2) retains full minute runs.

77. Recorded [E1 and E2 timings](docs/PLAYTEST.md#e2) from two successful packaged Chromium runs. At 210 holding units with fog, the averages were 32.44 and 55.72 FPS. Separate hosted runners limit attribution. Added terrain checks to `node tests/frontiers.cjs`. Local checks matched E1 vegetation for all 48 deployments and stable drawing order in 144 views. Physical Android, sustained fighting and movement remain open.

78. E3 on `fix/e3-offline-audio` from the approved PR #8 merge. Added MP3 alternatives made from both existing project recordings, per-track decoder recovery, instant mute, zero-volume cancellation and camera-aware combat. Added audio tests for simulated failures, packaged browsers and offline startup. See the [E3 register](docs/PLAYTEST.md#e3).

79. Prepared 0.4.3 build 9 from the owner-approved E3 merge. Android and HTML identify the same version. Build branches run the Android emulator and the web upgrade from v0.4.2. Check Android signatures, validate the bundle and compare SHA-256 values against the downloaded files. This build does not publish a release.

80. Verified the 0.4.3 preview publication after PR #10. The merged build branch alone did not publish the three packages. See the publication run in the handoff above.

81. E4 addresses audit items 10–12 and 24. Updated Arabic counts and direction, rival reports, construction feedback, squad gestures, accessible names and volley outcomes. Damage notifications exclude unseen targets and a volley cannot raise a dead target to one HP. Tests cover both languages and preserve 15 honour, 35 seconds, 110 paces and 70 damage. See [E4](docs/PLAYTEST.md#e4).

82. Reproduced the four-resident food stall. Added an optional priority in Realm.staff and Council controls for assigning, releasing or buying food at normal cost. Tested supply routes, winter, reload, suspension and rival isolation. Existing settlements keep their original staffing unless the player opts in.

83. Replayed 19a and 19b, repeated audit 14 market trades and compared lethal volleys in 120 paired trials. Recorded [recruitment](docs/survival-recruitment.csv) and [volley results](docs/volley-study.csv). Both gold-rich lords filled all slots at the final five launches. Lethal volleys changed three outcomes. Kept balance rules intact and clarified the current rule in English and Arabic.

84. Extended voluntary raid requests to the five defense missions. Kept the original pacing script and added an early-request variant. Of 25 matched pairs, 21 ended sooner and four tied, with the same required wave counts. See [defense results](docs/defense-pacing.csv).

85. Added a single affordable rival barracks upgrade after wave 12 in Survival. Raised the pilot cash threshold to preserve recruitment reserves. Compared three lords on three maps over 22 waves each. See [Survival results](docs/survival-expansion.csv).

86. Changed primary defender recruitment and raid priorities on five campaign assault missions. The [paired sample](docs/assault-comparison.csv) improved from 45 to 49 victories in 50 attempts. Hard and Brutal still overlap. Preserve fog, escort orders and existing paid queues.

87. Extended the Survival driver to allow a 32-wave target. Tested all five tiers on Hartvale and two other maps on Normal. [Seven runs](docs/survival-32.csv) cleared 224 waves. Late gold accumulation remains uneven and warrants a separate comparison.

88. Compared direct and queued ground orders in Mission 5 with matched opening forces. The [Amber Fields detour](docs/ford-routes.csv) won on all five tiers. Added a bilingual player tip and an Arabic touch and save regression. Corrected the snapshot comparison to match JSON handling of undefined optional fields. The standard Hard script still times out.

89. Tested two extra recruitment schedules in isolated Survival simulations. All 256 additional waves cleared. Nine repeat runs measured casualties, recruitment gold and destroyed buildings. Higher spending did not consistently increase pressure. Kept production rules unchanged and logged the [measurements](docs/PLAYTEST.md#e5-ford).

90. Replaced the long command row with six primary buttons and an expandable order list. Compact settlement shortcuts and five-second side badges free field space. Updated both languages and the touch tests. Node 24.24.0 passed campaign, simulation, march, storage and convoy. The first browser run flagged Arabic Clear overflow at 844×390. Switched the three symbol buttons to SVG and added a selection reset check. The next run caught 4 px of Arabic caption overflow at 768×1024. Use Naskh and proportional icons. See [PR #15](https://github.com/osotrad/hartvale/pull/15) for the browser rerun and packaging.

91. Verified the two approved heads, merged #14 and retargeted #15 to main. Refreshed the handoff and audit summary with the completed bilingual HUD checks and current campaign results. Release and physical device testing remain separate.

92. Prepared 0.4.4 for testing. Reproduced NEW-12, guarded new destinations and added explicit manual deletion for NEW-02. Fixed compact order state, truce feedback, garrison displacement, Arabic captions and dates. Measured Mission 5 losses and late Survival rebuilding. Added a paid housing option when a mature rival lacks barracks workers. See [round three](docs/PLAYTEST.md#round-three) for open cases.

93. Prepared the owner-approved 0.4.4 prerelease. Balanced first assault departures, late Survival market sales, taxes and staffing. Batched placement dots and added live patrol measurements. [E5 evidence](docs/PLAYTEST.md#preview-044) includes failed timing trials, queue lag, and 118/120 standard campaign victories plus two alternate wins.

94. Visual review on `feature/visual-polish` from 65141e0. Added per-installation quality controls and a paused field preview in `game/graphics.js`. Kept motion reduction separate from quality. In `game/landscape.js` use a separate detail seed to preserve grove geometry. Project silhouettes and draw courtyard stones, different road surfaces, river wakes and changing sky, fire and lantern light with original Canvas code. See [visual checks](docs/PLAYTEST.md#visual-review).

95. Sample visible poses around the existing tick in `game/animation.js`. Use gait frames, distance-based steps and read-only projectile trajectories. Avoid writing any visual state into the match. Replaced per-unit shadow projection with cached footings after a busy field slowed down. Added packaged Chromium regression tests and a same-origin 0.4.4 upgrade scenario. Test the candidate on its own branch before any integration.
96. Checked the [review build](docs/PLAYTEST.md#visual-build) on a28b4b8. Verified hosted packaging, emulator restart, all 39 Android assets against source, the single-file web build and six one-minute E2 measurements. Preserve the separate preview until owner approval.

97. Replaced the fixed walking cutouts and floating shipment icons after owner review. In `yardPose` mix tool beats, lift, carry, release and a return trip within each workplace. Reuse clipped parts of the original painted atlas after the first procedural joints looked too round. Snapshot only visible axles in `fieldTick`. `freightPose` uses actual distance and stops the wheel when blocked. See [cases 17, 18 and 23](docs/PLAYTEST.md#village-review).
98. Reduced the top strip and retained the numeric font size, six resources and full store action. Added packaged bilingual tests for long values, motion, fog, blocked carts and the build 11 offline upgrade. Check touch clearance and stability on a physical phone before acceptance.
99. Verified the [build 12 packages and checks](docs/PLAYTEST.md#village-review) on 6aeb042. Matched the Actions digest, Android game files and standalone HTML. Retested E2 in isolation after recording the preview. Keep physical device checks and the merge pending owner review.

100. Reproduce Android stutter on the visual review branch. Extend the disposable emulator restart test with Performance mode village, pan and overview samples. Keep metrics outside the game and measure prior to changing the renderer.

101. Reuse a terrain-only overview in `landscape.js`, crop to the camera, cache fog discs, materialize sprite cells on first use and reuse reverse animation poses. Keep world geometry, unit depth at close zoom, orders and visibility logic. Remove the full-screen shade at 1× with lighting disabled.
102. Update existing HUD nodes only when the displayed value changes. Add a local rolling frame report in Graphics and the packaged `tests/pacing-render.cjs` regression. Test the upgrade from build 12 with Performance retained. See [E2 / 09 / 23](docs/PLAYTEST.md#android-pacing).
103. Compare build 12 and 13 under CPU throttling and on Android WebView. Verify the uploaded APK, AAB and HTML against 303c33c, check certificate compatibility and retest extracted APK assets. Record the remaining first-pass stalls and phone acceptance criteria in [PLAYTEST](docs/PLAYTEST.md#android-pacing).

104. Reproduce the build 13 report at 1356×609. Bake the worker poses and shadows' source once from project art to avoid repeated procedural drawing and frame-cache eviction. Keep the original joints and contact points. Add the repeatable `tests/phone-load.cjs` workload.
105. Add automatic resolution with sustained-load thresholds, gradual recovery and an opt-out. Expand the local timing report with logic and draw costs. Replay the reported 4 FPS and 483 ms peak in `tests/phone-pacing.cjs` and test the offline update from build 13.
106. Build an isolated Android review APK alongside the regular APK for this branch. Test co-installation and cold restart under the review ID. Log loading duration separately from field sampling. See [Android pacing](docs/PLAYTEST.md#phone-pacing).
107. Verify build 14 co-installation, Android restart and shipped files. Compare the reported view, patrol and combat, including lowered resolutions and remaining stalls. Record results in [the phone register](docs/PLAYTEST.md#phone-pacing).

108. Replace the local workyard circuit with tracked journeys in `game/logistics.js`, `sim.js` and `guild.js`. Keep the crew slot occupied during travel, unloading and the return walk. Carry save state across route revisions in `records.js`. Waiting for a free porter delayed paid batches in trade and relief tests, so overlap uses an extra carrier. Direct recipes keep their original accounting.
109. Anchor the visible journey at the workstation in `villagers.js` and `render.js`. Moving the simulation origin to match the artwork disrupted mission 24, siege map 5 and patrol coverage. Restored the original loading cell and adjusted only the painted approach. Bake 591 frames from project art. Add return, save, upgrade and regression checks in [the playtest register](docs/PLAYTEST.md#worker-returns).
110. Verify build 15 on GitHub and two Android 13 emulators. Match the signed packages, all game files and standalone HTML. Check save continuity from a build 14 cart and two build 15 reloads. Compare phone-style loads on the same host and record both emulator samples in [the test register](docs/PLAYTEST.md#worker-returns). Await the owner's phone test and approval on the branch.

111. Merge the owner-approved visual branch into `main` at [eb1fafb](https://github.com/osotrad/hartvale/commit/eb1fafb0c950d3e6f29c631e3308e5d4f7d29339). Verify the merge tree against `309cfca`, the game files against `2b5b461` and the packed HTML against the reviewed build. Record the [integration checks and E2 baseline](docs/PLAYTEST.md#merged-visuals). No tag or release.
112. Bake 804 trimmed troop frames for field scale from existing game art. Keep full paintings and procedural strides above 1.6 physical pixels per world unit. Reuse selection, contact and projectile artwork in `game/animation.js`.
113. Replace per-observer canvas erases with reusable scanlines in `game/logistics.js`. Preserve live visibility. Warm estate signs after fonts load and reference each embedded icon bank once in `pack.cjs`.
114. Add equivalent browser and Android army scenes, fog and frame comparisons, an upgrade from 15 and an occupied gate recovery test. Build an isolated Android review copy. See [battle checks](docs/PLAYTEST.md#battle16).
115. Verify [build 16](https://github.com/osotrad/hartvale/actions/runs/52455129736) and [Android 13 recovery](https://github.com/osotrad/hartvale/actions/runs/52455132954) at `f9e1511`. Record [adaptive and fixed comparisons](docs/PLAYTEST.md#battle16), long gaps and package checks. Pending physical phone review on the performance branch.
116. Align the final worker steps with the hall, warehouse, stockpile and granary art in `storageDoor` and `deliveryPose`. Park the cart on the road. Extending simulation routes instead broke six-second production checks and the campaign. Keep the existing accounting, patrol and gate rules.
117. Add full-lot market quantities, maximum affordable and sellable orders and atomic transactions in `marketPanel` and `Realm.trade`. Keep single-lot default prices.
118. Run and refresh field panels while keeping pause navigation and mandatory choices safe. Provide a Classic supply route view. Add [cross-mode checks](docs/PLAYTEST.md#field17), a build 16 save upgrade and an Android touch transaction.
119. Verify [build 17](docs/PLAYTEST.md#field17) in 136 local starts, on the Android 13 emulator and against the extracted review APK. Keep the physical performance gate open.

### Next field test • اختبار الميدان المقبل

- Complete the outstanding battle and menu cases in the [playtest register](docs/PLAYTEST.md). Start with the integrated Android build and repeat the 0.4.4 device checks. Retain the gate, fog and breach regressions. Keep phone performance and save continuity as release gates.

- March a mixed company through a gate and two bridges, turn it around, then block or destroy the gate during transit. Preserve queued orders, separate troops from carts at the opening and check recovery from a save. Record any stragglers and compare arrival times across speeds.
- Review the new turn, walk, charge, strike, reload and fall animations on each troop type. Check facing and foot contact at normal speed on a phone. Recheck the frame budget with 200 soldiers before adding more effects.
- Let a lord scout a supply route and organize an interception or siege escort. Test that a broken supply line changes decisions without revealing hidden enemies. Keep campaign scripting stable until battle outcomes are reviewed.
- Before a wider Android test, provide a way to move saves between development builds and use a stable, protected release signing identity. Do not uninstall an existing build containing valuable progress. Refresh deprecated GitHub workflow actions in a separate verified tooling change.

الخطوة المقبلة هي تنظيم المرور عبر البوابات مع العربات، وتحسين حركة الجندي أثناء الانعطاف والهجوم وإعادة التلقيم، وتطوير استطلاع طرق الإمداد وحراسة آلات الحصار. نختبر حفظ الأوامر والأداء عند ازدحام الميدان.
