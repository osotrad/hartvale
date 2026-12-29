# Hartvale playtest register and menu redesign
## سجل اختبارات هارتفيل وخطة تحسين القوائم

[تعليمات الوكيل • Agent instructions](../AGENTS.md) · [آخر تسليم وأول خطوة تالية • Current handoff](../PLAN.md#handoff)

**Decision** · Start with progress loss, blocked controls and slow battles. Give the menus a dedicated design and testing pass. Fix combat rules before tuning difficulty. Continue the [longer roadmap](../PLAN.md#roadmap-and-release-gates) after the affected systems pass their checks.

**Source** · The seven-agent audit in `hartvale_user_testing_report_en.md` covers **0.4.0**. Numbers below match its section 3. The follow-up checks use [0.4.1](https://github.com/osotrad/hartvale/tree/v0.4.1) at `a6227f2`. Menu design also reflects the owner's separate request. The report references images outside the attachment. Only the text and fresh checks informed this register.

نبدأ بحماية التقدّم وإتاحة الأوامر وتحسين أداء المعارك. نخصّص مرحلة مستقلة لتصميم القوائم بالعربية والإنجليزية. نصحّح قواعد القتال والتحالفات قبل تعديل صعوبة الحملة. الأرقام تشير إلى تقرير الإصدار 0.4.0، وأعدنا اختبار مجموعة من المشكلات في الإصدار 0.4.1. تحتفظ الجداول بالأدلة الأصلية. راجع نتائج التحقق اللاحقة لكل حالة قبل اعتبارها مفتوحة أو مغلقة.

<a id="audit-status"></a>
## حالة الملاحظات بعد دمج البناء 15 • Audit status

**07 / 09 / 14 / 18** — [مراجعة البناء 17](#field17) تشمل موقع التسليم والتجارة واستمرار اللعب خلف نوافذ الميدان وتوافق المراحل.

**E2 / 01 / 09 / 18 / 23** — [مراجعة البناء 16](#battle16) تشمل المعارك والضباب واستئناف الحفظ عند البوابة. يبقى القبول على هاتف فعلي مفتوحًا.

**حالة الدمج** — وافق المالك على [دمج الرسومات ورحلات العمّال](#merged-visuals) في `main`. تستمر اختبارات الهاتف قبل الإصدار المقبل.

**نقطة الاستئناف** — [أداء المعارك على الهاتف](#merged-visuals) بعد [رحلات نقل البضائع](#worker-returns) و[حركة العمّال وشريط الموارد](#village-review) بعد [مراجعة الرسومات](#visual-review) بعد [نتائج الإصدار التمهيدي](#preview-044) بعد [اختبار 0.4.4 وملاحظات الجولة الثالثة](#round-three) بعد [واجهة الميدان المختصرة](#compact-hud) و[مسارات المهمة الخامسة وإنفاق الذهب](#e5-ford) بعد [دفاع الحصون والبقاء](#e5-siege) بعد [توقيت الغارات وتجنيد الخصوم](#e5-pacing) بعد [قياسات E5](#e5) بعد [المرحلة E4 واللمس](#e4) و [المرحلة E3 والصوت](#e3) بعد [أداء الميدان](#e2) و[الجولة الثانية](#round-two). هذا الملخص يميّز نتيجة كل اختبار عن إغلاق البند بكامل فروعه. الجداول اللاحقة تحتفظ بالملاحظات التاريخية. أعِد تحديث هذا الملخص عند تغيير الحالة واحتفظ بأدلة الاختبارات السابقة.

| أرقام التقرير | ما ثبت | ما بقي |
| --- | --- | --- |
| 01، 23 | سجّل [اختبار E2](#e2) في Chromium مع 210 جنود ثابتين 59.92 إطارًا في الثانية دون ضباب و55.72 معه، خلال دقيقة لكل حالة. | قياس 30 إطارًا على الهاتف، استجابة التحكم، الرسم وحركة التشكيلات أثناء القتال. |
| 07، 08، 09 | نجحت استعادة المذاهب والحفظ عند ضغط التخزين واختبارات اللمس والرجوع. نجحت [الواجهة المختصرة](#compact-hud) باللغتين على 11 مقاسًا في المتصفح. | تخزين Android شبه الممتلئ، انقطاع الكتابة، القوائم الكبيرة وأطراف الشاشة على جهاز فعلي. |
| 10–12، 24 | تغطي [E4](#e4) صيغ العدد والتقارير ورسائل البناء ونتيجة الوابل واستبدال الفرق. | تحقّق على هاتف فعلي من اللمس والقراءة والصوت. راجع [M1–M7](#menu-redesign). |
| 03، 04 | تزامنت غارات ثلاثة خصوم. حصل مالك واحد على دخل كل إقطاعية. | انسحاب الغارات عند إغلاق المعبر وسقوط القائد والنتائج المتزامنة وتجارب اللاعبين. |
| 06، 13 | نجحت اختبارات الهدنة المتبادلة ومرافقة عربة المهمة 8 والوصول الفعلي للمخاضة على الصعوبات الخمس. | تقييم المرافقة بفرق أكبر والتوازن في 19a. |
| 17، 18 | نجح منع التتبّع بعد فقدان الرؤية، وصمد الحرس عند إغلاق البوابة دون تكرار الشحنات. | الاستماع على جهاز فعلي واختبار ازدحام عدد أكبر من العربات. راجع [الأدلة](#fog-freight). |
| 02، 05 | نجح فتح ثغرات في خرائط الحصار الـ16 والفوز فيها على الصعوبة العادية، وفازت مسارات القصة 10 و18 و24. | قابلية اللعب البشري على شاشات صغيرة وباقي الصعوبات. راجع [اختبار الأسوار](#siege-works). |
| 15 | استقرت سرعة التلقيم مع تعدّد الطواقم في 48 حالة. | تقييم الطواقم المتحركة مع اللاعبين. راجع [عدد الطلقات](#crew-rate). |
| 16، 20b | دُمجت [حماية الرماة](#garrison-retest) و[إصلاحات الآلات السبع](#engine-retest) و[الدفاعات والدروع](#defense-retest). | تجربة الهاتف والتوازن البشري. |
| 14، 22 | نجحت [اختبارات الفولاذ والتجارة](#economy-retest) على فرع الإصلاح. فازت خمس خطط آلية على كل الخرائط. | مقارنة أداء لاعبين مبتدئين ومتمرّسين قبل تغيير الأسعار أو المهلة. |
| 20c | اختُبرت شحنات المخابز، ومكافأة بيت المال، وعودة إنتاج الطعام بعد تعليق وظائف أخرى. قِيست آثار ترقيات العلاج والتخزين. | شمل [فحص البناء والتدريب](#training-retest) الخيارات الـ45 وترقياتها. راجع نتيجة فحوص الفرع وتجربة القراءة على هاتف فعلي. |
| 19a، 19b | فازت الخطة الأساسية في [118 من 120 حالة](#preview-044)، وفازت خطة بديلة في الحالتين الباقيتين. اكتملت 512 موجة في 16 تجربة وفاز مسارا المهمة الخامسة على الصعوبات الخمس. | قارن أداء اللاعبين في المهمتين 7 و18 على أعلى مستويين وتحقق من الأداء على الهاتف. |
| 20a | دُمجت [عوائد المقاطعات وإعادة البدء](#kingdom-retest) وعزل الحفظ القديم في الطلب 5. | جرّب اللمس والرجوع على هاتف فعلي. |
| 20d، 21 | اختُبرت [شحنات الشتاء وأهداف المهمات وقرارات القصة](#phase-d-retest) والنهايات الثلاث ومكافآت الأوسمة. | راجع فحوص الواجهة وجرّب الخيارات وتبديل المذاهب على الهاتف. |

### Verification for the handoff

- [E5 verification](https://github.com/osotrad/hartvale/actions/runs/51901101285) passed on 3997ad8. [Combined verification](https://github.com/osotrad/hartvale/actions/runs/51904916861) passed on 5172ee6 after the Arabic overflow fixes. Chromium covered the compact controls in English and Arabic, including touch targets, timer suspension, one-card reveal, fog, saved orders and offline play. Android packages were built with test signing. Physical device checks remain open.

### Earlier verification

- [Game code c719f20](https://github.com/osotrad/hartvale/commit/c719f20db12f1817f59539c04bb6eb3b59ad6cb9) contains [freight and fog](https://github.com/osotrad/hartvale/commit/dd51aef27769c192f5229522c98321139ebd86a4), [fortresses](https://github.com/osotrad/hartvale/commit/bd9dc5a360414351d4d5b55b3bd7f7e4c2db6345) and [crew assistance](https://github.com/osotrad/hartvale/commit/c719f20db12f1817f59539c04bb6eb3b59ad6cb9). [GitHub tests](https://github.com/osotrad/hartvale/actions/runs/51573976491) used Node 22 and bundled Chromium checks. [Main run](https://github.com/osotrad/hartvale/actions/runs/51618932148) passed on the same game revision.
- Local Node 24.22.3 ran the simulation regressions. Chromium 156 passed `APK=1 node tests/deployment.cjs` and `APK=1 node tests/languages.cjs` against extracted APK files. See [offline upgrade setup](../README.md#test-the-offline-web-update) for the two prior releases. The 0.4.2 check now covers four saved scenarios including old Siege Master terrain and the original mission 24 wall. Both upgrades passed.
- The [Android 13 emulator](https://github.com/osotrad/hartvale/actions/runs/51573976153) passed launch and restart. It restored Arabic, the Iron Pass map and two patrol guards. This test covers recovery. Siege win counts come from Node. Physical device performance, near-full storage and human balance remain open.

### How to manage this register

- **State** · The tables preserve the initial evidence. See validation notes below for current status. **Reproduced** means a focused test exposed at least the named behavior. **Code** means source inspection supports the concern. **Partial** means some behavior changed in 0.4.1. **Retest** means the scope or design needs confirmation. A row can contain several cases. Close each case separately.
- **Ownership** · The lead area in each row owns the change. Before starting, record a named maintainer, issue or branch and failing case under its ID. Split independent fixes with suffixes such as 06a and 06b. Link duplicate reports to the same case. QA repeats the original scenario on the candidate build.
- **Workflow** · Open → reproduced or design agreed → in progress → ready for retest → verified. Log the build, language, device or viewport, save fixture, expected and observed outcomes, evidence and regression test. Reopen a failure. Record a reason and next review point for a deferral. Update this register and PLAN.md in the same commit as each step.
- **Release rule** · A–C cover all nine P0 findings. A preview may ship a subset with known issues disclosed. Hold a wider release until all P0 cases pass, P1 cases pass or have an explicit risk decision, and the hardware checks in PLAN.md pass. Version labels below describe order only. No dates or staff assignments are assumed.

| Order | Scope | Exit condition |
| --- | --- | --- |
| A · First fixes | 08, 07, 09, 01 and menu navigation | Progress survives pressure and restart. Every command is usable. The renderer passes the device benchmark. |
| B · Fair battles | 03, 04, 06, 17, 18 and 13 | No duplicated income, hidden intelligence, frozen raid schedules or damage during peace. |
| C · Siege | 02, 05, 15, 16 and defense capabilities in 20 | A breach is necessary and sufficient. All story siege maps and 16 Siege Master openings pass. |
| D · Systems and pacing | 14, 19, remaining 20 and section 4 | Re-run the campaign and economy comparisons against the corrected rules. |
| E · Polish | Remaining menus, visual, audio and accessibility checks | Recheck each named screen and interaction with players in both languages. |

## 0.4.2 validation notes

Branch `feature/first-fixes` · Stage A remains open for hardware and usability checks.

- **07, 08** · [Storage tests](../tests/storage.cjs) passed with a 200-unit game across 42 snapshots. One snapshot fell from 139,252 to 20,984 JavaScript characters and replayed identically. [Menu tests](../tests/menus.cjs) exercised actual Chromium quota exhaustion on an isolated origin. A first update used the campaign reserve, a second showed Retry and the restored stars and three doctrine slots survived reload. Invalid map slots have no Load action. Check near-full Android storage, interrupted writes and deployed campaign difficulty separately.
- **09, M1–M3** · Five Chromium viewport sizes in both languages passed header, command, map size and save footer checks. All ten orders received touch input in Arabic. Help returned to Title, cancelling replacement returned to Saves and Back then returned to Pause. Filtered selection retained hidden members on add and recovered when the selected troop type died. Retest edge gestures, large rosters and unassisted navigation on phones.
- **01, 23** · Cached sprites reduced the two short baseline intervals below to 31.9 and 40.2 ms on the same setup. The 210-unit result misses the 33.3 ms budget. Placement markers reuse static legality checks. Record sustained Android frame time, input and memory before closure.
- **M4–M7** · Effective campaign difficulty and doctrine effects are visible. A populated Arabic building report passed. The training estimate shares the production rate and the boon states the actual 30% bonus. Further work includes plural forms, construction feedback, audio and review with players.

اجتازت القوائم اختبارات المتصفح باللغتين، ونجح الحفظ بعد توفير مساحة وإعادة المحاولة. تحسّن أداء المعارك الكبيرة، لكن قياس الأداء على هاتف حقيقي ومراجعة الاستخدام مع اللاعبين ما زالا مطلوبين.

## First fixes and evidence

| ID · lead | 0.4.1 evidence | Planned change and acceptance test |
| --- | --- | --- |
| 08 · Saves | **Reproduced.** With an isolated Chromium origin filled to quota, changing a star and calling `saveBook()` left the stored book unchanged. An Arabic warning did appear. The exact failure slot varies. | Protect the campaign book first. Stage versioned saves, validate before replacement and keep the last valid copy. Evaluate IndexedDB and compact snapshots against deterministic replay. Never discard manual saves or another profile. Test 3 × (current + 10 manual + 3 auto) with large four-household games, forced write failures, limited storage, corruption and cold restart. Keep a visible unsaved state and Retry. Confirm a successful retry restores stars, choices, patrols and queued orders after reload. |
| 07 · Campaign | **Reproduced.** Reset the cycle with three perks, remove one, then select it again. Only two remain. The briefing shows base difficulty. | Separate earned capacity from current stars. Migrate existing cycles. Show cycle and capped effective difficulty before deployment. Toggle all three immediately after reset, save, reload and compare the deployed setting at all five levels. |
| 09 · Interface | **Reproduced.** Center, Stop, Shift and facing failed English center-point hit tests at 390×844 and 768×1024. The story title overlapped Close by roughly 33 and 64 CSS pixels. Map measured 63×20 at 844×390. | Start [menu pass M1–M7](#menu-redesign). Reserve space for both panels and the minimap. Require every command to receive a real tap, with no header overlap, in the full matrix below. Keep touch, mouse and keyboard paths. |
| 01 · Rendering | **Reproduced.** Repeated canvas filtering greatly increased frame time in a local comparison. See benchmark below. | Cache faction art once, keep clear faction emblems, remove per-soldier filters from the frame loop and budget texture memory. Test core and mixed groups, enemy buildings, fog, placement and full zoom. Require sustained 30 FPS on the agreed baseline phone and target 60 on the higher tier. Record median and 95th-percentile frame times, peak memory and input latency. Check colors with both banners and silhouettes. |

### Benchmark for 01

A short headless Chromium 156 comparison at 1280×800 used the same visible unit positions and types, with combat paused. Each run sampled 12 frame intervals after warm-up. The comparison bypassed the canvas filter setter in memory. It tested a cause, without implementing a production sprite cache.

| Scene | Mean frame interval | With filter bypassed |
| --- | ---: | ---: |
| 60 units, 15 filtered enemies | 60.9 ms | 28.6 ms |
| 210 units, 105 filtered enemies | 378.6 ms | 36.5 ms |

The audit measured 1.3 FPS in a different setup. This check confirms the bottleneck. Android performance remains unmeasured. Repeat for 60 seconds after warm-up on each target phone with the simulation running. Include the idle 18-unit village, both 210-unit groups, King's Reach placement at full zoom-out and a cold map launch. Measure placement checks, terrain drawing and fog separately before changing them. Keep placement legality and fog visibility identical to simulation results.

## Menu redesign

**Goal** · A first-time player can choose a mode, understand the objective, resume a save and get back to the same screen without losing progress. Keep the painted medieval artwork. Use one primary action per screen, consistent headings, clear pressed and disabled states, and the existing Cinzel and Noto Arabic fonts. Prototype both directions before implementing shared components.

| ID · priority | Screen and planned behavior | Test before closing |
| --- | --- | --- |
| M1 · A | Title, pause and Back. Put Continue first when a valid game exists. Make Story, other modes, saved games, settings and help easy to find. Label the classic start explicitly. Use a common navigation history. | Title → Help → Back returns to Title. Pause → Saves → Back returns to Pause. Close, Escape and Android Back respect the parent screen. Only explicit Resume returns to play. Protect unfinished choices and confirm replacement. |
| M2 · A | Field commands and headers. Keep selection, orders and type filters clear of Loyalty and the minimap. Reserve a separate close-button area. Align the pinned All button. | Hit-test center and edges of all ten commands, Map, Close and the last roster entry. Shift-add while filtered preserves hidden members. Losing the selected type returns to surviving troops. Rotation and language changes keep the company and queued orders. |
| M3 · A | Profiles, saves and recovery. Show active profile, mission, play time, last successful save and save type. Make scrolling obvious. Keep Back and failure recovery visible. | Reach every slot and footer by touch. Verify Cancel, overwrite confirmation, corrupt-slot fallback and Retry under quota pressure. At 1280×712 the footer was reachable after scrolling. The problem includes discoverability and navigation. |
| M4 · B | Campaign, doctrines and setup. Show chapter progress separately from the title. Explain each doctrine's effect, locked requirements, base and effective difficulty, win conditions, map size, rivals and fog before committing. | Complete Mission 1, inspect stars, change doctrine, preview a region, return and resume. Check the final chapter, both choices and New Game+. Previewing a map must leave the current save untouched. |
| M5 · B | Construction, Orders, Stores and trading. Keep important costs, staff needs, training times, deltas and route status legible. Show why a site or action is unavailable. | Invalid placement gives feedback at the tile. Build markers exclude occupied ground. Actual and displayed recruitment timers agree with training bonuses. Toasts cannot cover controls. |
| M6 · A–E | English and Arabic. Separate text cells before localization. Bind rival, estate and region names to the current match. Use bidirectional isolation for signed values, ratios and percentages. Review plural forms and labels with native speakers. | Test populated reports, not just empty screens. An Arabic raid log showed `0:00Building` beside Arabic text. Verify names after the lead rival falls, no untranslated strings, correct number order and readable time units. Check 0, 1, 2, 3, 10, 11 and 100. Remove duplicate ticks and distinguish medals from stars. Covers 10–12. |
| M7 · E | Settings, audio, results and honours. Consolidate sound controls, keep language switching available, separate music from effects and display earned endings. | Change language while paused. Restore screen, focus, scroll and settings after returning. Mute survives a restart. Zero music volume stops playback work. Suppress distant combat noise. Verify banners, crowns and reward thresholds. |

**Matrix** · Test English and Arabic at 844×390 landscape, 390×844 portrait, 768×1024 tablet and 1280×712 desktop. Android currently locks to landscape. Portrait checks cover the browser. Add Android landscape safe areas, tablet split view, keyboard focus, long labels, the largest roster and mid-menu language switches. Target at least 44×44 CSS pixels for web taps and 48 dp on Android, expanding hit areas without overlaps. Check actual input dispatch as well as screenshots. Track first successful deployment, wrong taps and Back errors in a short unassisted session in each language.

**اختبار القوائم** · جرّب البدء والمتابعة والمساعدة والحفظ والإعدادات واختيار المهمة باللغتين. يجب أن يعيد زر الرجوع اللاعب إلى الشاشة السابقة مع بقاء التحديد وموضع التمرير. افصل زر الإغلاق عن العنوان وأبقِ أوامر الجنود بعيدة عن الخريطة المصغّرة. افحص ترتيب النسب والأعداد والإشارات في العربية، ووضّح سبب تعذّر البناء أو الحفظ وكيفية إعادة المحاولة.

## Battle rules and siege

| ID · lead | 0.4.1 evidence | Planned change and acceptance test |
| --- | --- | --- |
| 03 · Rival AI | **Reproduced.** With a ready lead force, setting one ally on a raid suppressed launch. Clearing the flag allowed launch. | Track active attacks and cooldowns per lord. Keep a separate combined warning. Determine rewards once per resolved attack. In a 20-minute defended 1v3, log each eligible muster, launch, delay reason and return. Verify overlaps, death of the lead lord, retreat, reload and recovery. Recheck ally taxes, trading, scouting and lane choices. |
| 04 · Economy | **Reproduced.** One enemy gold estate paid 4 each to three households in one harvest, 12 total. | Track who captured the estate and pay a single yield. Specify succession for a fallen owner and legacy team-only saves. Test one, two and three opponents. The coalition's combined bonus must be exactly 4 gold or 7 timber or food per harvest. Replay M15 and M20. |
| 06 · Diplomacy | **Partial.** A test with troops holding all three flags accumulated 52.9 seconds of domination within a 58-second truce window. The M8 wagon fell from 160 to 146 HP in two seconds. Cart theft already respects peace. | Apply peace consistently to capture, domination, wagon damage and all attacks. Check every signatory at purchase. Prevent surrounding a keep during peace with reciprocal exclusion zones or a tested withdrawal rule. Define payment distribution and restart delays for all lords. Test early cancellation, expiry, save and reload. No free siege position, extra payment, instant allied launch or objective progress from capture during peace. |
| 17 · Visibility | **Partial.** The ally threat check now uses exposure. Hidden-keep Assault and Travel were still offered. Foundation sight and exact raid messages remain in code. | Use one visibility policy for targeting, map actions, reports, field rendering and AI. Test all five leaks before discovery, after scouting, after vision is lost and after reload. A foundation grants no tower range. Keep last-known markers distinct from current intelligence. |
| 18 · Freight | **Partial.** In a forced stuck-cart fixture the raider could not loot until movement resumed. The moving shipment credited the intercepting ally correctly. | Check interception before skipping stalled movement. Recreate an actual closed gate, accumulated loads, an escort, truce and reopening. Eliminate the lead rival and verify exactly one transfer to the surviving interceptor. No duplicate cargo after reload. |
| 13 · Mission 8 | **Reproduced.** Wagon y stayed 1280 while the ford was at 896 and the bridge at 980. | Follow a legal road to the actual objective. Keep escort proximity meaningful and let a scouting rival intercept it. Test loss, unescorted stop, detour, truce, resume and arrival within the objective radius on all difficulties. |
| 02 · Story maps | **Reproduced.** At spawn M24 had only a southern segment. M10 and M18 had both. All three had level-one halls and unfinished walls. | Reserve campaign wall corridors in new saves. Validate north and south connections separately at tick zero and after AI construction. Give the finale an appropriate defended palace. Preserve old terrain on load. Recheck all three victories, including the Blackwater script, after changing defenses. |
| 05 · Siege Master | **Reproduced.** Treating every building as solid still left a path to the keep in 16/16 regions. The start had two swordsmen, a longbow and no engine. | Provide a usable siege force and completed perimeter. On every map require no path from attacking ground to a melee position around the keep before breach. Then break a wall or gate and require a valid path. Verify spawn clearance, camera framing and a playable victory without exploiting the edges. Wall count alone is insufficient. |
| 15 · Combat | **Code.** Each nearby crew subtracts 0.4 seconds per support pulse. | Combine bonuses per engine and bound sustained reload speed. Prototype a 1.4× maximum. Compare 0, 1, 2 and 10 crews over 60 seconds with catapult, trebuchet and ballista at every game speed. |
| 16 · Combat | **Code.** Ground targeting, siege priorities and capture rules depend on scattered unit IDs. Ladders currently amplify wall damage. | Tag siege roles and protect garrisons from ordinary ground melee until breached. Check ranged counters, ram and trebuchet building priorities, capture eligibility and listed costs for all seven engines. Recheck displaced archers. Describe current ladder and tower behavior accurately until boarding and climbing are playable. |

## Balance, building coverage and polish

These are open work packages. The original timings and returns guide retests. An early victory or profitable workshop alone does not establish an exploit.

| ID · lead | Decision and retest |
| --- | --- |
| 14 · Economy | **Code.** Isolate the mine and smithy bonus from the hall's two free timber. Require paid inputs for steel. Measure wheat → bread, timber → forge and timber → smithy over a complete buy, produce, deliver and sell cycle. Include labour, consumption, levels and starting investment. Compare with wool, livestock, extraction, cottages and courts. Retain a viable specialist trading strategy. |
| 19a · Campaign | **Retest after 03, 04 and 06.** Run 24 × 5 difficulties with the same documented player strategy, supplementing with human play. Compare times to first threat, first reward, victory, losses, idle waits and retry rates. Inspect short M2/7/8/9/17/22, cliffs M5/10/15/20, M18, M23's reversed waiting time and M24 versus M20. Adjust wave strength separately from waits and reward farming. Keep a distinct fair win path on every setting. |
| 19b · Survival | **Retest.** Defend at least 22 waves. Record staffing, population, idle gold, force composition and unresolved attackers. Resolve isolated artillery stalemates by retargeting, withdrawal or reinforcements. Avoid automatic victory while real threats remain. Verify later waves grow in challenge without unearned resources. |
| 20a · Kingdom Wars | **Code.** Show each province's tribute before selection. Offer a confirmed new war after 12/12, retaining earned honours and other profiles. Verify cancel, restart and New Game+ separately. |
| 20b · Defenses | **Code.** Build a capability table for towers, citadel, guard post, gates and walls. Specify garrison slots, attachment, range, damage, sight and objective credit. Test every supported and unsupported combination, including level upgrades and destruction. Restrict infantry armour to eligible units and check mitigation against tower arrows. |
| 20c · Buildings | **Code.** Audit all 45 build options at levels 1–3 in classic and scenario rules. Resolve Treasury wording versus actual market bonus. Verify healer, infirmary and warehouse upgrade value. Hide or explain inactive warehouse, caravan post and court effects in classic games. Dispatch bread per producing bakery. Verify a starving village can reassign workers to food without breaking manual suspensions. |
| 20d · Winter chapter | **Retest.** Define which outputs winter affects and show exceptions for honey and livestock. Test M12 with no input versus an active response. Give M13 a visible contamination and recovery objective or revise its briefing. |
| 21 · Campaign rewards | Compare both M9 and M19 choices across peaceful and combat missions. Avoid a hidden food penalty for mercy. Show retained endings, meaningful doctrine trade-offs and rewards beyond 15 medals. Compare four decision paths and three coronations. |
| 22 · Economic Challenge | Repeat the reported fast 450 gold and 350 food openings, including a casual orchard and market run. Compare novice time, expert time, active decisions and spare resources against the 12-minute limit before changing goals. |
| 23 · Art and controls | Correct oval fill and stroke calls, diagonal and vertical wall faces, faction banners and default banner zero. Check selected-unit rings and placement previews. Compare group speeds for March, Assault and Attack move with siege equipment. Retest gate traffic and twin-river formations. |
| 24 · Combat text and audio | Align Tempered Blades text with measured damage (currently 40% advertised versus 30% applied). Decide and describe whether Volley is lethal. Test before and after values and the training ETA. Use M5–M7 for feedback, grammar and audio. |

### Regression and expansion boundaries

Keep the current deterministic replays, bridge arrival and dry-ground checks, profile isolation, automatic checkpoint fallback and displaced garrisons. For each change run the relevant suites below. Add a failing case first where the current suite only checks counts or empty panels.

| Area | Starting tests |
| --- | --- |
| Saves, language and menus | `tests/languages.cjs`, `tests/play.cjs`, `tests/upgrade.cjs`, `tests/offline.cjs`, Android launch and restart |
| Combat and economy | `tests/simulation.cjs`, `tests/relief.cjs`, `tests/campaign.cjs`, `tests/matrix.cjs` |
| Siege and routes | `tests/frontiers.cjs`, `tests/march.cjs`, `tests/deployment.cjs`, `tests/blackwater.cjs` |
| Progression | `tests/story.cjs` plus the proposed 120-case comparison. Today's scripted wins use a mix of Story and Normal. |

After stabilization, evaluate shared entity definitions and modules, walkable ramparts and stairs, civic emergencies, more doctrine choices and a crown gallery, guild-building AI and individual diplomacy. Treat a map editor and multiplayer as separate proposals. A fixed tick alone cannot establish cross-device lockstep. Evaluate background rendering and storage migration using the evidence from 01 and 08.

<a id="battle-checks-042"></a>

### 0.4.2 battle checks • مراجعة قواعد المعركة

[Automated scenarios](../tests/fairness.cjs) on `feature/first-fixes`. These cases supplement the baseline table. Retain open items for the next pass.

| Case | Observed in simulation | Retest still needed |
| --- | --- | --- |
| 03 | A ready leader marched while another lord was attacking. Two staggered defeats after reload paid two supply awards. | See sustained defense below. Check simultaneous outcomes, withdrawal and balance. |
| 04 | Each estate yielded once across 1–3 rivals. Closest soldier at capture wins the grant, with unit ID breaking ties. Dead or unknown owners pass it to the first surviving lord. Building rights stay shared. M15 and M20 won. | Replay with players. |
| 06, 13 | Enemies near any hall blocked a treaty. During peace, flags and domination froze, and the M8 wagon retained 160 HP. After peace the same attack dealt 14 damage. The negotiating lord receives the fee. All lords wait until at least five seconds after scheduled expiry to muster. | Approach restrictions during peace, early cancellation, actual wagon route and five difficulties. |
| 17 | A tower at 510 paces granted sight only when finished. Leaving sight retained discovery. Fog suppressed the exact raid report. Map travel needs discovery and direct Assault needs live sight. | Check AI focus, audio and stale intelligence after reload. |
| 18 | A blocked shipment stayed safe with a guard or truce. After reload an unguarded cart transferred six timber once to lord three. | Test a real gate closure and reopening with multiple carts. |

### Sustained three-lord defense · 0.4.2

For finding 03, ran 24,000 simulation ticks at 0.05 s on Iron Pass with three rivals, Normal difficulty, fog and Garran as lead. To keep the target alive, the fixture gave the player's hall 1,000,000 HP, added six level-three watchtowers at x = 1090, y = 1380 + 118i for i = 0…5 and set food to 20,000 and population to 14. Rewards were taken in order. Count a launch when a household first has raiders on the field and a resolution when the last one leaves. Only count strikes that reduce hall HP.

| Household | Launch times in seconds | Resolved | Last strike in seconds |
| --- | --- | ---: | ---: |
| Lead | 117, 229 | 1 | 1199.60 |
| Second | 144, 285, 525, 898 | 3 | 1199.85 |
| Third | 171, 311, 521, 864 | 3 | 1199.15 |

At least two forces were active for 949.7 of the 1,200 simulated seconds. Seven raids resolved. Three were still dealing damage in the last second, explaining the long active period. The artificial health pool rules out using these numbers to estimate a player's survival time. Remaining checks include the reasons for each delayed muster, leader loss and withdrawal with a blocked crossing.

في اختبار مدته عشرون دقيقة من وقت المحاكاة، شنّ ثلاثة خصوم عشر غارات. انتهت سبع غارات، وظلت القوات الثلاث الأخرى تُصيب المقر حتى الثانية الأخيرة. رفعنا متانة المقر عمدًا لمراقبة الغارات، فلا تقيس هذه التجربة صعوبة اللعب الفعلية.

### Android and offline recovery · 0.4.2

The [Android 13 emulator test](https://github.com/osotrad/hartvale/actions/runs/51314495944) on commit `8ef77a5` switched to Arabic, deployed to Iron Pass and assigned two guards. After a forced stop, it restored Arabic, the map and both guards. The last observed time fell from 10.15 to 8.05 simulated seconds, a 2.1-second difference consistent with periodic saves. Retest on a physical device. In Chromium the 0.4.1 → 0.4.2 service worker update preserved the Arabic twin-river match, manual slot and squad offline. The web test covers a single browser origin. It cannot verify Android updates across signing keys.

### Active simulation benchmark · 01

The packaged 0.4.2 assets ran in headless Chromium 156 at 1280 × 800 and device scale 1. Start a classic match with two groups of 105 mixed units holding position, camera at (1450, center), zoom 1 and normal game speed. Warm up for four seconds. Sample animation frame callbacks for 60 seconds with simulation, UI and autosaves active. This fixture measures a crowded field with holding orders. Repeat with moving units and active combat on real devices.

| Wall time | Frames | Mean FPS | Median interval | 95th percentile | Simulation time | Visible at finish |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 60.01 s | 1346 | 22.43 | 39.8 ms | 76.9 ms | 60.05 s | 208 / 210 |

This misses the 30 FPS target in this environment. The earlier 12-interval comparison isolates renderer costs with simulation paused. Use the same fixture and device for future comparisons. Inspect frame spikes during HUD, visibility, simulation and storage updates separately before trading detail for speed.

### B / 06 • Reciprocal protection during peace

Branch `feature/truce-convoy`. The 0.4.2 negotiation check allowed a soldier to march to 131 paces from an allied hall after purchase. The intended distance is 670. A separate movement grid now protects all opposing halls for troops, including queued orders and separation. Civilian freight retains its normal grid. Previously saved incursions withdraw on load. Ending peace does not bring the scheduled muster forward.

Run `node tests/fairness.cjs`. In a four-household match, queue orders on both sides, sign, retry, resume at 7.5 seconds and compare early cancellation at 15 seconds with expiry at 60. Check distances on every tick, one transfer of 75 gold, all three muster delays, resumed movement, frozen flags and wagon damage. Also test legacy incursions and a fallen lead lord. Local Node 24 passed along with relief, storage, march and simulation suites. Touch purchase, language switch and cancellation passed in Chromium with `BUNDLE=1 node tests/languages.cjs`. Physical phone checks remain open.

### B / 13 • The road to King’s Ford

Branch `feature/truce-convoy`. With the original y = 1280 route, the mission ended 384.26 paces from the actual flag. The convoy now uses the civilian navigation grid and replans on building and gate changes. Hostile buildings are impassable to the merchant. Require a staffed market, living escort within 215 paces and an arrival distance of at most 30. Enemy proximity under 130 still damages a departed wagon unless peace is active. A rival starting swordsman scouts the ford and reacts within 415 paces. No additional unit spawns. The mission remains playable by manually escorting the wagon.

Run `node tests/convoy.cjs` for a five-difficulty detour with a tower, scout interception, mid-route restore, closed gate, reopening, guard release, truce and loss. Run `node tests/story.cjs 8` for a normal economy start using the new player command. Both passed locally in Node 24. The scripted win at 37 seconds checks rules only. Review pacing and difficulty with players. Mission panel, language switching, save/load and Stop passed with `APK=1 node tests/languages.cjs` on extracted assets in Chromium. Use the [offline update steps](../README.md#test-the-offline-web-update) to verify legacy truce and convoy saves.

كانت المهمة تنتهي قبل بلوغ العربة العلم بنحو ٣٨٤ خطوة. بات النصر يتطلب الاقتراب إلى ٣٠ خطوة. شمل الاختبار الصعوبات الخمس، وتغيير الطريق، وفتح البوابة، والحفظ، والاعتراض والخسارة.

**B/13 formation retest.** All guards used to pursue one point. With a market built at (717, 1083), the closest pair separated by only 18 paces after four seconds. The new open-road check in `tests/convoy.cjs` requires more than 48 between guards, a guard on each flank and all three within 120 of the wagon from six to thirteen seconds, including a restore. At (1020, 1280) the closed gate held everyone inside. After opening, all four passed through the gap on walkable ground and flank separation exceeded 100. Node 24 passed. Check readability at low zoom and larger escorts with players.

### 0.4.3-dev • B/13 and campaign balance 19a

On `8b7d6b1`, replayed 15 runs in Node 24.22.3. Start mission 8 on map 7, mode 1, lord 7 without perks. For each difficulty 0–4, build market 7 at (717, 1083), wait until staffed and use `escortWagon(g,g.soldiers.slice(0,count))`. Resume from a JSON copy after 220 more ticks. Issue no further orders.

| Starting guards | Result across five difficulties | Time from start | Wagon HP |
| --- | --- | ---: | ---: |
| First swordsman | Defeat | 49.40 s | 0 |
| Both swordsmen | Victory | 33.40 s | 132.7 |
| Both swordsmen and archer | Victory | 33.40 s | 139.4 |

The three-guard run finished 28.30 paces from the flag. All winning runs finished before the earliest scheduled raid. The five settings produced identical results for each escort size. Keep 19a open. Compare a late market, a diversional attack and human play before adjusting the scout or initial raid timing. This fixture has a different build order from `tests/story.cjs 8`.

تغيّرت النتيجة مع عدد الحراس، وتشابهت عند تغيير الصعوبة وحدها في هذا المسار القصير. تبقى موازنة المهمة مفتوحة حتى تجربة استراتيجيات أخرى واللعب البشري.

**Verification for B/06 and B/13.** The [game workflow](https://github.com/osotrad/hartvale/actions/runs/51568772523) ran on the same [commit](https://github.com/osotrad/hartvale/commit/8b7d6b1298e5dc6047f7cb848799a5915398ca57) as the [Android 13 emulator](https://github.com/osotrad/hartvale/actions/runs/51568771891). Both passed. The emulator covered Arabic launch and restart with a saved patrol. Mission 8, truce interaction, language switching and upgrades were exercised separately in Chromium 156. Both `UPGRADE_042=1 node tests/upgrade.cjs` and `node tests/upgrade.cjs` passed. No physical phone results yet.

<a id="fog-freight"></a>
### 0.4.3-dev • B/18 and B/17

- **18.** On `b757a2a`, closing a real gate discarded post 25 at the next patrol refresh. Run `node tests/relief.cjs`. Two loads of six timber wait in an enclosure behind a gate at (1250, 1280). The patrol holds and resumes after reopening. Save during peace after the lead lord falls. With the guard, 12 arrive. Release the guard and end peace to deliver six and credit lord three with exactly six. Verify every crossing, both ledgers and the second lord's unchanged stock. Also check fresh loads at the mill, enemy gates and theft across a wall. A first guard position was screened by the mill. The test now places the guard on the clear approach. Node 24 passed. Check larger queues and player feedback on a phone.
- **17.** In a fog match an unseen moving target remained selected and its new coordinates appeared in the pursuit path. Run `node tests/fairness.cjs` for both sides and an allied lord. Check current and queued orders, lost retaliation, route reset, renewed sight and hidden raid state. `BUNDLE=1 node tests/deployment.cjs` checks decoding stale visibility before the first frame, travel after discovery and live Assault permission. Both passed. Listen for cues on hardware and check large battles separately.

تثبت الدورية عند انسداد الطريق. بقي مجموع الخشب ١٢ وحدة في حالتي الحراسة والنهب. اختبرنا انقطاع التتبّع عند اختفاء الخصم وعودة الاستهداف بعد رؤيته من جديد.

<a id="siege-works"></a>
### 0.4.3-dev • C/02 and C/05

On `dd51aef` all 16 Siege Master openings allowed a path around the two unfinished walls. The army had two swordsmen and a longbow. Mission 24 had just the southern segment. New siege starts use layout version 2. Keep legacy boolean layouts for existing saves. The opening stock grant remains scenario-specific. Finished defenses are part of the scenario and do not spend AI stone.

- **02** — `node tests/siege.cjs` checks both ends of each gate and all reachable melee approaches in missions 10, 18 and 24 at deployment and after 22 seconds. Blackwater has two successive gates on the main road. A flank breach opens an alternative. The finale has a level-three hall. `node tests/story.cjs 10 18 24` won in about 270, 559 and 314 simulated seconds respectively using normal player commands.
- **05** — For every Siege Master region, verify spawn clearance, no reachable melee tile before a breach, then routes after destroying the gate or a side segment in separate copies. Play a fresh Normal battle with lord 0, no fog and no artificial damage. An immediate assault repeated every 60 seconds won on 11 maps after spacing the engines. On map IDs 5, 6, 8, 10 and 13 train two catapults (replace one with a trebuchet on map 5) and three longbows, attack at 40 seconds and repeat every 80 seconds. All 16 won after breaking defenses. Node 24 passed `tests/siege.cjs`, `tests/frontiers.cjs` and `tests/campaign.cjs`. These are functional tests. Check the difficulty curve, mobile framing and legibility with players. For 15 see the subsequent crew retest. Cases 16 and 20b remain open.

في اختبار مستقل لكل خريطة لم يصل المشاة إلى المقر قبل فتح ثغرة. اختبرنا كسر البوابة وكسر جزء من السور الجانبي كلًّا على حدة. نجحت مسارات الفوز في الخرائط الست عشرة وفي مهمات القصة الثلاث.

The first arrangement overlapped the siege sprites. Increasing both row spacings placed an archer on a blocked cell on map 3. Spread only the machines and their crew. This changed some battle outcomes. Map 5 needed the heavier engine in our test. Before changing spacing again, run the full 16-map assault script. The Chromium upgrade from 0.4.2 kept the old woods and wall counts in Siege Master and mission 24. A separate deployment check exercised new royal-keep save/load.

<a id="crew-rate"></a>
### 0.4.3-dev • C/15 siege crew stacking

On `bd9dc5a` every nearby crew shortened the same reload. Run `node tests/crews.cjs` for a 60-second stationary target at 0.5×, 1×, 2× and 3×. Node 24 batches 1,200 simulation steps according to speed. This measures simulation time, independent of rendering. The fixture gives the target extra HP to last the full minute. The rates below held at each speed.

| Weapon | Before, 0 / 1 / 2 / 10 crews | After, 0 / 1 / 2 / 10 crews |
| --- | --- | --- |
| Catapult | 23 / 30 / 40 / 60 | 23 / 30 / 30 / 30 |
| Trebuchet | 15 / 20 / 26 / 60 | 15 / 20 / 20 / 20 |
| Ballista | 24 / 30 / 40 / 60 | 24 / 30 / 30 / 30 |

Check the same-household requirement, range and zero floor. One nearby living crew gives at most 0.4 seconds of cooldown reduction per simulated second. Additional crews do not stack. All 16 Normal siege wins passed again. Test the feel of moving crews with human players separately.

حافظنا على فائدة الطاقم الأول ومنعنا تراكم المكافأة عند حشد طواقم حول الآلة نفسها.

<a id="garrison-repro"></a>
### C/16 and 20b • إصابة الحامية قبل فتح ثغرة

**Baseline on `c719f20` and `1686748` before the [fix](#garrison-retest).** Run from the repository root with Node 22 or later. This uses a temporary in-memory battle. An archer takes up a post beside an intact wall. A ground swordsman then acquires the target automatically or receives a direct order. The example tests both owners. It does not modify player saves.

```sh
node - <<'JS'
const R=require('./tests/realm.cjs')
for(const red of [false,true])for(const direct of [false,true]){
 const g=R.setupBattle({mode:0,map:0,difficulty:2,lord:0})
 g.u=[]
 const wall=g.add(16,1320,1280,red)
 wall.a={x:1320,y:1180};wall.b={x:1320,y:1380}
 const archer=g.unit(1,1290,1280,red)
 g.issue(archer,{x:1290,y:1280,cmd:'move',post:wall.id})
 g.fight(.05)
 const soldier=g.unit(0,1265,1280,!red)
 if(direct)g.issue(soldier,{x:archer.x,y:archer.y,cmd:'attack',focus:archer.id})
 const before=archer.hp
 g.fight(.05)
 console.log({red,direct,posted:archer.garrison===wall.id,before,after:archer.hp,wallHP:wall.hp,wallMax:wall.max})
}
JS
```

All four cases returned `posted: true`, `before: 70`, `after: 62`, `wallHP: 245`, `wallMax: 245` in Node 24.22.3. The archer and attacker occupy walkable cells on the same side of the wall. The visible archer is drawn on the parapet. A clear path between those ground coordinates therefore does not establish that a sword can reach the archer.

1. Turn the example into assertions in a tracked combat test. Require the post to be active and the archer to retain 70 HP while the wall stands. Test both orders and both unit iteration orders. Use an unposted archer as a control.
2. Inspect `garrisonAt` and `orderAt` in `game/controls.js`, post assignment, focus, retaliation and damage in `Realm.fight` and `Realm.hit` in `game/sim.js`, `damageFor` in `game/guild.js` and the visual anchor in `person` in `game/render.js`. Halving damage alone still permits melee hits.
3. Exercise ranged fire, manual withdrawal, a destroyed or inactive post, a queued order and a save between assignment and arrival. After a breach verify legal placement, cleared post references and resumed ground attacks. Protect ordinary non-garrison combat. Check ram and trebuchet targeting separately.
4. For 20b compare walls, gates, towers, the citadel and guard post at each supported level. Record garrison slots, range, sight, objective credit and armour eligibility. Rerun `node tests/siege.cjs`, `node tests/crews.cjs`, `node tests/fairness.cjs` and `node tests/story.cjs 10 18 24`. Include the new regression in the workflow.

شغّل المثال أولًا. المطلوب أن تبقى صحة الرامي 70 أمام ضربة السيف ما دامت الحامية سليمة. بعد سقوطها يجب إخلاء الموقع وعودة القتال الأرضي. تأكّد من بقاء الرمي عن بُعد ممكنًا ومن عدم تعطّل الأوامر المحفوظة. ترد نتيجة إعادة الاختبار أدناه.

<a id="garrison-retest"></a>
### C/16 • Garrison retest on `fix/garrison-melee`

Run `node tests/garrison.cjs` for the focused regression. The existing CI command `node tests/siege.cjs` runs it before the map checks. The original test above returned 62/70 for all four cases on `1686748`. The first assertion also failed with 62 instead of 70 before the fix.

- On Node 24.24.0, all 16 combinations of side, direct or automatic attack, unit order and arrival timing preserved 70/70 HP and 245/245 wall HP on the first step. After a breach the same sword inflicted 16 damage. A ram targeting the archer struck the wall for 154. On the next strike a following swordsman could hit the archer in the same step.
- Longbows, archers and crossbowmen fired from watchtowers, gates, walls, round towers and wooden towers. Incoming longbow and trebuchet attacks dealt 5.5 and 12 damage. Losing staff removed cover before the next attack. The checks also cover withdrawal, an unfinished approach, dismantling, cached targets, retaliation and a hidden fort.
- The production decoder restored JSON and compressed `HV1:` snapshots on the approach and on the parapet. A blocked ground position was corrected on release, and the queued march resumed. All saves were in memory.
- **Prior baseline for the [engine retest](#engine-retest).** With a posted longbow at (1290, 1280) on the wall above, replace the swordsman with a trebuchet at (1265, 1280). With no direct order the trebuchet currently selects the archer (58/70 HP, wall 245/245). Compare automatic priorities with a ground escort and an exposed gate for kinds 2, 17 and 19. Preserve explicit ranged focus. Audit all seven engines for estate capture, contesting and displayed cost. Follow with 20b, including level effects, sight, objective credit and armour. Phone interaction and balance still need playtesting.

<a id="engine-retest"></a>
### C/16 • Engine targeting, estate eligibility and recruitment

At `da3f998` the first new targeting assertion failed on the ram. With an engine at (1250, 1280), a swordsman at (1260, 1290) and a rival gate at (1320, 1280), only the catapult chose the gate. All six other siege types could take or contest a neutral estate alone.

Run `node tests/engines.cjs` or the existing CI entry `node tests/siege.cjs`. The tests use Node 24.24.0 locally and share the simulation with the game.

- All 180 combinations of nine unit kinds, two sides, five orders and two visibility states passed. Automatic breach weapons prefer a visible building in reach. A direct shot at the original posted archer leaves 58 HP. Automatic trebuchet fire instead leaves the wall at 60/245 and the archer at 70/70. Both orders survived a JSON round trip.
- All seven engines are excluded from estate progress, blocking and claimant selection for the player, rival and allied household. The rival selects soldiers for scouting. Rechecked workshop speed and insufficient balances for each charged resource on both sides. No price change. `tests/languages.cjs` compares the seven cards with the charged amounts in Arabic and English in bundled Chromium.
- The first version preferred an out-of-reach structure over an immediate strike and lost Siege Master map 12. The final rule keeps the existing 30-pace approach only when no troop is within reach. All 16 original strategies won without fixture changes. All 24 story victories passed. Mission completion times changed for 5 (+1 s), 18 (+4 s), 20 (+16 s), 23 (−2 s) and 24 (+5 s). Human balance remains unmeasured.
- **20b baseline before the [defense retest](#defense-retest).** Compare garrison eligibility, attachment, firing range and damage, vision, objective credit and destruction across every level. Exercise actual recruitment with armour in stock, including a ram, a scout and infantry. Compare a tower shot with and without armour and preserve the crossbow exception.

<a id="defense-retest"></a>
### 20b • Defensive buildings and infantry armour

At `3300281`, range below 70 qualified 15 types for armour. The first new assertion failed on the scout. Rams, ladders and mantlets also consumed armour. An unarmoured and an armoured swordsman each lost 14 HP to a level-one watchtower. On the corrected branch they lose 14 and 11.2 HP. Longbows deal 11 and 8.8, crossbows deal 26 to both.

| Building | Posts | Friendly wall junction | Range L1 / L2 / L3 | Arrow damage L1 / L2 / L3 | Sight | Campaign credit |
| --- | ---: | --- | --- | --- | ---: | --- |
| Watchtower | 4 | Yes | 215 / 230 / 245 | 14 / 20 / 26 | 565 | Active levels |
| Gatehouse | 4 | Yes | 150 / 165 / 180 | 14 / 20 / 26 | 415 | Gate for first wall |
| Stone wall | 4 | Yes | None | None | 415 | Segment for first wall |
| Round tower | 4 | No | 265 / 280 / 295 | 14 / 20 / 26 | 565 | None |
| Wooden tower | 4 | No | 154 / 169 / 184 | 14 / 20 / 26 | 415 | None |
| Citadel | 0 | No | 290 / 305 / 320 | 14 / 20 / 26 | 415 | None |
| Guard post | 0 | No | 110 / 125 / 140 | 14 / 20 / 26 | 415 | None |

Run `node tests/defenses.cjs` or `node tests/siege.cjs`. All 19 building levels passed locally on Node 24.24.0. Checks include the firing boundary, armour, foundation and finished sight, friendly attachment, all troop types, a fifth reservation, destruction and watchtower credit. A wall has one level and no automatic shot. A junction permits a friendly wall endpoint inside a building footprint. A post takes a longbow, archer or crossbowman. No new slot can be obtained by restoring an unsupported order.

Both armies trained every kind with one suit available. Only kinds 0, 3, 4, 5, 6 and 12 consumed it. Previously issued armour remains effective. `tests/languages.cjs` checks the upgraded watchtower and citadel readouts in both languages. Human play and device performance still need verification.

**Original 14 test brief.** Compare a smithy alone with the mine and forge combinations in `Realm.harvest` and `produceGoods`. Start with identical households, record the hall's two timber separately and exhaust the available inputs. Require paid inputs on both sides before tuning prices or production.

<a id="economy-retest"></a>
## 14, 20c and 22 • Production and trade retest

On `c3e2c5b`, start a smithy, iron mine and fletcher with zero timber. The hall grants two timber and the fletcher spends both. The smithy still receives four steel. On `fix/steel-inputs` the same harvest yields one bow and zero steel. A level-three smithy with a level-three mine and just the hall grant now produces six steel, all from one batch. Forge and smithy can share mine capacity but spend separate timber. The armourer still has access to the paid mine bonus on that harvest.

Run `node tests/steel.cjs` for 768 combinations of side, economy rules, opening wood, levels, layouts and one or ten harvests. Additional cases cover coalition households, construction, staffing, suspension, stockpile income and armour timing.

### Ten harvests at a staffed market

Run `node tests/trade.cjs`. Each line builds the named chain and a level-one market, pays for upgrades, then measures recurring cash separately. No army, estate income, raids or route obstruction. Default tax and rations, full housing and six seconds of freight per harvest. Buy all inputs up front. At the end sell the equivalent of the hall's 20 timber, replace consumed food or sell surplus and clear all output in lots of ten. With only the market, 20 tax + 40 market income + 16 timber sales − 36 food purchases gives 40 gold.

Capital is level-one gold / timber / stone / honour including the market. Each non-market building costs an additional 25 / 22 / 14 / 8 for level two and 50 / 44 / 28 / 16 for level three. Input gold is per production level for ten harvests. Staff includes the market. Eight residents consume 40 food except in the cottage rows, where 20 / 32 / 44 residents consume 100 / 160 / 220 food. Cash changes exclude capital.

| Chain | Capital | Staff | Input gold | L1 gold | L2 gold | L3 gold |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Market alone | 15/30/0/0 | 1 | 0 | 40 | 40 | 40 |
| Wheat to mill and bakery | 15/84/18/0 | 3 | 24 | 122 | 188 | 254 |
| Smithy | 25/60/15/0 | 3 | 28 | 56 | 72 | 88 |
| Smithy and mine | 25/95/27/0 | 5 | 28 | 144 | 248 | 352 |
| Forge and mine | 15/105/27/0 | 5 | 14 | 92 | 144 | 196 |
| Smithy, forge and mine | 25/135/42/0 | 7 | 42 | 196 | 352 | 508 |
| Sheep, weaver and bazaar | 15/125/18/0 | 4 | 0 | 180 | 320 | 460 |
| Pig farm and butcher | 15/76/6/0 | 3 | 0 | 126 | 196 | 266 |
| Sawmill | 15/55/0/0 | 3 | 0 | 88 | 136 | 184 |
| Quarry | 15/60/0/0 | 3 | 0 | 92 | 144 | 196 |
| Two cottages | 15/66/0/0 | 1 | 0 | 16 | 2 | −22 |
| Two cottages and court | 15/108/32/0 | 3 | 0 | 26 | 12 | −2 |

Specialist trade remains viable. At level one the combined steel line beats wool by 16 gold but ties up three more workers and requires more capital. Larger populations need a food supply. A court saves some taxes without covering imported food. Keep prices unchanged until tested with disruption and human play.

### 20c • Buildings

Run `node tests/bakeries.cjs`. With five flour and two active bakeries, the old first cart carried 22. The new carts carry 18 and 4 from their respective buildings. The same example in winter delivers 9 and 2. All 128 cases passed, including partial production, suspensions, multiple sides and direct Classic credit. Two further checks freed workers for an orchard during starvation and kept the sawmill suspended after reload and recovery. All nine market and treasury level pairs yielded five gold per matched active level in the trade suite. Check both languages for these descriptions and Classic exceptions with `BUNDLE=1 node tests/languages.cjs` after packing.

### 22 • Economic Challenge

Run `TRACE=1 node tests/wealth.cjs` to see each outcome. On all 16 maps, Normal, the five paid openings reached 450 gold and 350 food within 720 seconds. Idle controls lost at the next simulation step. Actions count successful placements and trades. The final columns show remaining gold / timber / food on map 0.

| Opening | Simulated seconds across maps | Actions | Map 0 stores |
| --- | ---: | ---: | --- |
| Idle | 720.05 | 0 | 278 / 1099 / 0 |
| Two orchards and a market | 407.60–425.65 | 3 | 638 / 619 / 350 |
| Three orchards and three markets | 172.45–185.05 | 6 | 508 / 225 / 350 |
| Same with timber sales and food purchases | 128.65–134.05 | 30–32 | 452 / 9 / 354 |
| Four markets, mill, bakery and bought wheat | 170.85–183.80 | 17–18 | 507 / 195 / 350 |
| Three orchards, market, smithy, mine and steel sales | 172.45–185.05 | 21–23 | 646 / 166 / 350 |

The three-action opening finished placing buildings at second 2. Six placements by second 7 also won with ample time remaining. This confirms long periods without required decisions. Measure human novice and experienced play, including time spent navigating menus, before changing the timer or targets.

### 20c • Healing and warehouse upgrades

Run `node tests/services.cjs`. Pay each upgrade, compare health and measure a simulated second in Classic and Peaceful Kingdom. For each of levels 1–3, the healer (28) restored six health at 229 paces and zero at 230. The infirmary (47) restored six at 419 and zero at 420. Suspension stopped both. In a fixed timber test from (1240, 1280) a staffed warehouse (45) at (1000, 1280) cut travel from 154 to 50 steps of 50 ms. Destination and delivery time remained constant across warehouse levels for timber, stone and food. Classic credited all three instantly. All 24 healing and 36 freight cases passed.

Each upgrade adds 120 building health. The old general upgrade description implied an additional benefit. The panel now specifies durability alone for these buildings, plus the court and caravan post in Classic. Retain current prices and effects pending broader balance evidence.

**Original training brief.** Continue the 45-option inventory with stables (33), archery range (34) and siege workshop (36). Time training at levels 1–3 against a barracks-only control, with active and suspended staff and a partially trained queue. Check actual unit eligibility, caps and the bilingual cards.

<a id="training-retest"></a>
## 20c and M5 • Training retest

**Reproduced on 3b62262, assigned to `fix/training-specialists`.** With one staffed level-one barracks, open Mounted and inspect Horse archer. The card still said 6s with a staffed level-one or level-two stable. The queue finished in 61 or 40 simulation steps respectively. Expect an estimate of 3s or 2s, reverting to 6s on suspension.


Run `node tests/training.cjs`. The 5,244 timing checks use 23 kinds × two sides × two rule sets × three barracks levels × 19 setups (control and three schools at three levels, active or suspended). Each check pays for a recruit and advances production in 50 ms steps. The permitted difference from the mathematical ceiling is one step for floating-point residue. Additional checks cover worker shortages, suspension mid-queue, resumption, stacking, the eight-entry queue and the army limit.

| Staffed building | Eligible kinds | Example with one level-one barracks | Estimated seconds at building levels 0 / 1 / 2 / 3 |
| --- | --- | --- | --- |
| Stables (33) | 9, 10, 11, 13 | Horse archer | 6 / 3 / 2 / 1.5 |
| Archery range (34) | 1, 7, 8 | Crossbowman | 6 / 3 / 2 / 1.5 |
| Siege workshop (36) | 2, 17–22 | Trebuchet | 15 / 7.5 / 5 / 3.8 |
| Barracks only | 0, 3–6, 12, 14–16 | Siege crew | 5 / 5 / 5 / 5 |

The card and HUD use the current rate, rounded to a tenth of a simulated second. A card excludes earlier recruits. With no staffed barracks the card labels the base duration and a paid queue waits. For a bilingual retest run `BUNDLE=1 node tests/languages.cjs` after packaging. Check both languages at 915 × 440. Start a horse archer at rate three, advance ten steps and suspend the stable. The timer should read 4.5 seconds while a new card reads 6. Suspend the barracks to see the waiting state.

### Construction inventory

Run `node tests/buildings.cjs`. Both Classic and Peaceful Kingdom completed all 45 paid placements, IDs 1–11 and 14–47. Each set covers 44 buildings at three levels plus the single-level wall (16), giving 266 level checks. Verify payment, construction, staffing, suspension for jobs, durability, rejected upgrades, housing and citadel capacity. The browser test checks menu membership separately.

- 330 isolated harvests cover 28 production and morale options at each level, including suspension where possible. Deduct passive income and rations. Use high tax so the largest loyalty target falls below 100. A first fixture used normal tax and incorrectly expected 107 loyalty from a level-two chapel. The simulation correctly capped it at 100.
- Courts and guard posts reduce tax losses by up to three and one gold per level respectively. Caravan posts add 25% speed per active level up to 75%. Classic has direct delivery and zero tax theft. Wells add three to target loyalty per level. The M13 objective still counts separate wells.
- Use the [defense](#defense-retest), [economy and service](#economy-retest) and training suites for specialized behavior. The inventory covers build and upgrade mechanics. It does not certify balance or readability on a physical phone.

**Original 20a brief.** Inspect Kingdom Wars before and after 12/12 on a disposable profile. Compare each province's displayed tribute with the next army's opening stock. Verify cancellation, retained honours, profile isolation and New Game+ before changing the restart flow.

<a id="kingdom-retest"></a>
## 20a • Kingdom Wars

**Reproduced on fe72b32, assigned to `fix/kingdom-wars`.** Give an isolated profile provinces 0–10. Oakmarket is the only selectable province. No amounts appear, although the next opening gains 60 gold, 60 timber, 60 stone and 40 food. Win Oakmarket. At 12/12 all province buttons are disabled and the only action below them is Back. Expect visible tribute before selection and an explicit, cancellable fresh war that preserves earned honours.


**Retest.** Run `node tests/kingdom.cjs` or `node tests/campaign.cjs`. The twelve existing grants remain unchanged. Each held province supplies 20 units on every subsequent deployment.

| Resource | Provinces |
| --- | --- |
| Gold | Hartvale, King’s Reach, Amber Fields |
| Timber | Millbrook, Roseplain, Blackwater |
| Stone | Wolfwood, Iron Pass, Frostmere |
| Food | Fenwatch, Salt Harbour, Oakmarket |

- Compare each grant to an unmodified opening of 108 gold, 145 timber, 32 stone and 76 food. With provinces 0–10, deploy at Oakmarket with 168, 205, 92 and 116 respectively. The selected target pays nothing until captured. Lose a battle in the new war to verify that the latest province and its tribute leave together.
- At 12/12 try a direct restart without the confirmation screen. Then force a failed storage write during confirmation. Both paths must keep the completed map. Confirm with storage available and reload. Expect no land or tribute, all twelve governor medals, unchanged story, crowns, banner, records, manual slot and second profile. New Game+ must leave war ownership unchanged. Also start from a legacy full map missing claims.
- Load plain and compressed pre-restart battles. Win and lose each. The new map must remain unchanged. Pre-existing saves without a war identifier belong to war zero. Starting a new war increments only this profile’s identifier.
- After packaging, run `BUNDLE=1 node tests/languages.cjs`. Check Arabic and English labels, starting totals and 44 px minimum province targets at 390 × 844, 640 × 360 and 915 × 440. Select the final province and compare the bonus at setup and deployment. Simulate victory, then cancel, use device Back, confirm and reload. The browser test calls the same Back handler as Android. It is not a hardware test.

**Follow-up.** See [the winter chapter and reward checks](#phase-d-retest).

<a id="phase-d-retest"></a>
## Phase D • Campaign and Survival retest

**Baseline 1f37d6b, branch `fix/phase-d-campaign`.** Audit 20d, 21, 19a, 19b and 22. Winter briefings did not identify the affected food sources. With all three original doctrines, M11 used six food on the first harvest after freeing Cedric versus five without his pair. The 120-cell first pass delivered 112 wins, six defeats and two timeouts. A basic Survival economy without replacement buildings fell in wave ten. Distinguish real pressure from stalled artillery. Keep human pacing separate from scripts.

### 20d and 21 • Winter, choices and rewards

Run `node tests/campaign.cjs`. The winter fixtures isolate a single staffed building on identical stock and eight residents. Deduct four food for consumption, then advance deliveries. At levels 1–3, M11 orchards delivered 3 per level against 6 in M12. A full bakery batch of four flour delivered 9 against 18. Honey delivered 4 and livestock 14 per level in both missions. The objective requires both 180 seconds and 120 stored food. The cards and quest panel explain these rules.

Across all five tiers M12 started at 33 loyalty. Doing nothing for 180 seconds left loyalty and population at 8 each. The settlement plan in `tests/story.cjs` lowered taxes, kept standard rations, built food supply and cottages and won at 144.05 seconds with 100 loyalty and 24 residents. No countdown applies. M13 now treats contamination as backstory. A level-three well still counts as one. Two active wells, a staffed healer and 26 residents passed. Suspending the healer or dropping to 25 residents blocked completion.

In M9/10/11/19/20/21/24, compare each of four decision paths to the same deployment without grants. Each earlier decision adds either 85 gold, 30 timber and 10 food or a swordsman and longbow with their own supplies. Neither decision applies to its own mission. The M11 first harvest now consumes five food with or without the pair. Plain and HV1 saves preserve the flag. Existing unmarked soldiers keep their original upkeep because old saves lack recruitment provenance.

With 0 for aid and 1 for treasure, 00 permits the People’s King and United Kingdom, 01 and 10 permit the People’s King and Iron Crown, and 11 permits only Iron Crown. Test repeat choices, reload and New Game+. The hall lists only earned coronations. Retain best stars even on profiles without an honours table. Every five medals unlock another banner through 60. At 20, Patronage grants 15 initial honour and still consumes one of at most three slots. Swapping out Engineering costs 55 starting stone and six steel. Check locked at 19, available at 20 and the final banner at 60.

### 19a • All 120 campaign combinations

Run `node tests/pacing.cjs` or pass one tier from 0 (Story) through 4 (Brutal). [Campaign data](campaign-pacing.csv) includes 120 standard attempts, six targeted alternatives and five M23 comparisons. Use the same per-mission plan across tiers, the deployed lord (including Aldric in M10), the first three doctrines as slots unlock and both aid decisions. The standalone Blackwater regression still uses Elara. Advance 50 ms at a time, issue orders every 1.5 seconds, select harvest, attack and treasury boons in that order. Stop at 1,200 simulated seconds. A timeout leaves the battle unresolved.

Times are simulation seconds. First launch, first raider inside 640 paces of the hall and first boon prompt are separate. Blank means unobserved. Scouts and supply events can happen earlier. Between-raids seconds count ticks without an active raid after the first launch, including productive time. Losses count player soldiers observed dying. Outcomes describe these scripts only.

**After the ration fix** the standard pass won 114/120. Four runs fell and two timed out. The following alternatives were selected after exploration. The final replay used one alternate per unresolved cell and won all six. The 5% first-pass miss rate does not estimate human retries.

| Mission | Tier | Standard | Alternate | Victory in seconds |
| --- | --- | --- | --- | --- |
| 5 | Hard | Timeout | Send all 14+ after 120 seconds | 229.50 |
| 7 | Hard / Brutal | Fell on both | Prioritize steel, advance sooner | 79.85 / 80.60 |
| 10 | Hard | Fell | Up to six catapults then three trebuchets | 227.30 |
| 18 | Brutal | Timeout | Send all 14+ after 120 seconds | 552.05 |
| 24 | Story | Fell | Send all 14+ after 120 seconds | 652.00 |

Normal M2/7/8/9/17/22 ended at 36, 126.05, 36.60, 93.50, 104.20 and 115.05 seconds. None saw a raid reach the hall perimeter. Compare a delayed escort, slower capture and reduced doctrine openings with players. M10 Easy took 948.20 seconds versus 281.85 on Normal. M15 Hard took 468.40 versus 368.15 on Normal. M24 Normal ended at 318.95 versus M20 at 477.50, while the Story fallback for M24 took 652 versus 454.70 for M20. Keep the siege approaches under review before changing strength or rewards.

M23 now offers **Call the next assault early** from objectives between raids. The original opening, standard route and five required repulses remain. A request advances only the next AI muster, with at least 35 seconds from the last repulse. A treaty cancels eligibility until another repulse. No direct spawn, payout or wave increment occurs. Older battles gain the option after a new repulse. Earlier recruitment deadlines can change enemy composition. Check the smaller forces with players before further balance changes.

| Tier | Standard seconds | With requests | Between raids, standard / requested | Kills, standard / requested |
| --- | ---: | ---: | ---: | ---: |
| Story | 983.15 | 638.45 | 492.90 / 153.15 | 51 / 39 |
| Easy | 795.70 | 564.25 | 370.75 / 153.05 | 77 / 58 |
| Normal | 612.80 | 510.10 | 238.45 / 151.60 | 68 / 50 |
| Hard | 515.70 | 467.75 | 169.30 / 145.60 | 51 / 41 |
| Brutal | 475.70 | 475.70 | 142.80 / 142.80 | 40 / 40 |

### 19b • Survival

Run `node tests/survival.cjs 2 0`, then replace 0 with 1 and 3. Each Normal Hartvale run builds a food chain and towers, trades, recruits, upgrades and rebuilds destroyed sites with paid actions. [Wave data](survival.csv) records launch staffing, population, idle gold, forces by unit index separated by slashes, duration and attackers remaining at clearance. All 66 waves cleared with zero unresolved raiders. The scripts stop at 22. They do not establish indefinite survival.

| Lord | Mean attackers, waves 1–5 / 18–22 | Mean clearance seconds | Mean late player / enemy gold |
| --- | ---: | ---: | ---: |
| Aldric | 13.6 / 21.2 | 63.2 / 60.6 | 800.8 / 1491.4 |
| Elara | 14.0 / 21.8 | 60.8 / 69.4 | 1935.8 / 6866.4 |
| Veyron | 13.6 / 26.4 | 50.4 / 63.4 | 2676.8 / 26.8 |

All three averaged 26 of 26 residents busy late. Forces grew, yet clearance did not consistently slow. Review late spending, especially Elara’s idle treasury. The long runs did not reproduce a natural permanent stall. In isolated fixtures, a lone engine with no orders could keep a raid open. At the next eligible muster, idle engines now receive orders and up to four existing non-siege reserves join them. Repeat after 35 seconds at the earliest. The wave pays once on actual clearance. Test all seven engine types with fog on and off, reload, scout exclusion, truce and mixed raids via `tests/relieve-siege.cjs`.

### 14 and 22 • Economy sensitivity

Re-ran `node tests/trade.cjs` and `node tests/wealth.cjs`. All 36 trading cycles, nine treasury pairs and rejected trades passed. The idle control missed the 720-second deadline on all 16 maps. Five active plans won on each. Two orchards and a market took three orders and 407.60–425.65 seconds. The trading plan took 30–32 actions and 128.65–134.05 seconds.

Delay the three-order opening by 30, 60, 120, 180, 240 or 300 seconds. All 96 additional attempts won. At 300 seconds the finish range was 701.65–719.70, leaving only 0.30 seconds on the slowest map. Results are non-monotonic, with a 120-second delay faster than a 60-second delay. Investigate population, food consumption and recovery before adjusting costs or the deadline. Record actual player actions, spare goods and finish times for novices and experienced players.

<a id="round-two"></a>
## Phase E1 • Round-two verification

The independent 0.4.3-dev report on [8784f22](https://github.com/osotrad/hartvale/commit/8784f2216ab43ad854ecc7f0ab3b833b4dca66c1) found the original nine P0 cases resolved, eight P1 cases resolved and 11, 14 and 19 partially resolved. Its 27.1 FPS for 210 units and 21.6 FPS with fog were Chrome results. The hardware gate remains open. Keep the following NEW identifiers separate from the original numbering. Its local screenshot paths are not repository assets.

**Reproduction before changes.** On all five difficulty levels, building the market at (717,1083), signing peace when it opened and assigning the starting escort won M8 in 33.40 seconds with 160 HP, no kills and 32.65 seconds of peace left. Without peace the same route finished at 139.35 HP with one kill. A failed slot write followed by restored storage still returned false from ordinary save. Only explicit Retry committed the snapshot. The original convoy and storage suites passed with both defects present.

**Branch checks.** Run `node tests/campaign.cjs` (includes `tests/round-two.cjs`), `node tests/storage.cjs`, `node tests/fairness.cjs`, `node tests/convoy.cjs` and `node tests/relief.cjs`. The Node 24.24.0 checks passed. Run the packaged `tests/menus.cjs` and `tests/languages.cjs` in Chromium and use the exact PR checks for browser status.

| ID | Change and acceptance test | Evidence |
| --- | --- | --- |
| NEW-01 | Stop the wagon throughout peace, including a mid-truce reload. Restore movement after expiry or early termination with a staffed market and escort. | 5 tiers × 2 endings of peace, no movement, damage or win during peace. |
| NEW-02 | Retry the exact pending manual snapshot through ordinary save. Cancel only the pending copy from Saved games after confirmation. Never erase an older slot. | Quota fixture checks old slot, later manual snapshot and newer current battle separately. Menus checks profile guard, Back and cancellation. |
| NEW-03 | Exclude garrisons from both sides of friendly separation. | 20 nearby units over 60 steps, both array orders. Zero displacement. |
| NEW-04 | Return from Kingdom Wars to its actual caller. | Languages repeats end → map → Back → map. Expect unchanged profile and twelve occupied provinces. |
| NEW-05 | Preview and gold sites use visible blockers. Construction still checks the full simulation. | Hidden and exposed building and troop fixtures. No spending on rejected builds. A failed placement can still indicate that a location is unavailable. |
| NEW-06 | Use defense ranges for previews and lane risk. | Check 9, 15, 29, 30, 41 and 46 in fog. Browser measures rings of 265, 154, 290 and 110 for the four missed types. |
| NEW-07 | Wrap ten commands into two rows on narrow screens. | Menus measures scroll width and three touch points per command in both languages. Added 568×320, 639×360, 621×900 and 700×1000 to five existing viewports. |
| NEW-08 | Direct hits and blocked movement share damage and projectile selection. | Swordsman, catapult and trebuchet with and without the 30% boon. |
| NEW-09 | Include Classic Last Stand when an isolated engine needs reserves. | Classic fixture plus seven Survival engine types and single-payout checks. |
| NEW-10 | An assigned guard can protect a neighboring shipment on the same side within 75 paces and with a clear path. | Adjacent producer, withdrawal, gate and succession fixtures. |
| NEW-11 | Read the surviving lord’s clock and lane in intelligence. Show regrouping if overdue. | Both successors launch and retain their own deadlines on reload. |
| NEW-12 | Reject new direct and queued assaults during a treaty, including attack moves into known protected halls. Keep pre-treaty orders and ordinary marches. | Rejected orders leave the previous command intact. Existing fairness fixtures check bilateral boundaries and resumption. |
| NEW-13 | Display a localized acknowledgment after an accepted M23 request. | Languages checks text and actual next muster in both languages. |
| NEW-14 | Give the dismantling cancellation action its own Arabic label. | Languages checks إبقاء and Keep independently of the building noun. |

**Related polish.** Check named captors and notifications, bidirectional numbers, objective ticks, count forms, the settlement shortcut and build failure reasons. Verify invalid volume recovery and mute behavior. Inspect near-vertical wall ends, two coalition colors on basic troops and tiled ground grain. The tile replaces 88,000 small canvas draws while retaining the random sequence for later scenery. No timing gain or phone FPS is assumed.

**Remaining.** Compare map entry times, fog performance and touch layouts on real devices. Retest quota exhaustion and interrupted writes on Android. Keep cross-version offline updates and Safari audio compatibility open. Market pricing, volley lethality, starvation recovery, campaign difficulty inversion and late Survival spending require separate balance decisions. Recheck the remaining plural forms and accessibility with players.

<a id="e2"></a>
## E2 • Field rendering and map entry

Baseline on the E1 merge `f9d382b`. After packaging, run `E2_SECONDS=60 BUNDLE=1 node tests/play.cjs`. The isolated browser context uses a 1280×800 viewport at scale 1. Record cold startup and the time from map selection to two animation callbacks. Compare first entry and immediate re-entry to King's Reach, then coast, twin rivers and the original valley. Compare two stationary ranks of 105 mixed soldiers in Skirmish with and without fog. No AI recruitment during sampling. Simulation, sight, drawing, HUD and autosaves remain active. Also sample 18 units and full-map placement. Hosted runner timings are diagnostic. Repeat on the same physical phone for release.

**01 and 23 • E2 changes.** In `game/landscape.js`, reuse one field at the same raster scale, draw soft ground patches from reusable tiles, skip offscreen water glints and merge the sorted trees at their original depth. In `game/logistics.js`, compare every live friendly sight source and mask dimensions before reusing fog pixels. Reuse never decides detection. Check six upright or nearly upright wall directions, both map palettes, hidden units, remembered structures, scout range, movement and death in `tests/battlefield.cjs`. Compare fog on and off while marching on a physical phone as well. Watch for clipping, seams, delayed visibility or a forest drawn over troops in the wrong order.

**03 and 04 • Read-only ownership.** The full map displays coalition names only for living seats that are visible or already discovered. Check English and Arabic with three seats, one remembered seat and none known. In `tests/fairness.cjs`, verify a defeated estate owner resolves to a surviving lord without a render changing the saved owner. The harvest still pays one account. The short packaged smoke samples three seconds per scene. Set `E2_SECONDS=60` for comparisons.

**Reference.** [Packaged E1 run](https://github.com/osotrad/hartvale/actions/runs/51777179936) at `932289c` passed. The benchmark commit changes tests and documentation only. Chromium 141.0.7390.37 recorded 43.64 FPS without fog and 32.44 FPS with it. Re-entering King's Reach took 531 ms through two callbacks.

**[E2 measurement](https://github.com/osotrad/hartvale/actions/runs/51777795398) at `6d6dd0e`.** The packaged run passed on the same Chromium version. This comparison precedes the follow-up map key and read-only estate lookup. Run the full protocol again after future renderer changes.

| Active Chromium scene | E1 FPS | E2 FPS | E1 p95 interval (ms) | E2 p95 interval (ms) |
| --- | ---: | ---: | ---: | ---: |
| 18 units, 3 s | 58.86 | 59.94 | 19.8 | 18.8 |
| 210 units, 60 s | 43.64 | 59.92 | 27.1 | 19 |
| 210 units with fog, 60 s | 32.44 | 55.72 | 35.6 | 20.9 |
| 18 units placing a building, 3 s | 32.95 | 47.21 | 34.2 | 25.4 |

| Scene | E1 entry (ms) | E2 entry (ms) | E1 through two frames (ms) | E2 through two frames (ms) |
| --- | ---: | ---: | ---: | ---: |
| King’s Reach | 453 | 309 | 706 | 518 |
| King’s Reach again | 513 | 5 | 531 | 33 |
| Salt Harbour | 487 | 340 | 1024 | 366 |
| Iron Pass | 502 | 327 | 544 | 367 |
| Hartvale | 579 | 371 | 618 | 402 |

Entry measures the synchronous realm switch. The last two columns include setup, the switch and two animation callbacks. Cold navigation took 3240 ms on E1 and 2464 ms on E2. Both 60-second samples retained all 210 visible units on both builds. Different hosted VMs, one run per build. Treat small differences and one-off startup timings cautiously. These numbers do not establish phone performance or sustained combat frame rates.

The most repeatable saving is skipping the terrain paint for the same battlefield. In the measured re-entry, the synchronous switch fell from 513 ms to 5 ms. First visits still had a 309–371 ms synchronous switch. Measure long tasks on a phone before moving work off the main thread.

**Depth and compatibility.** Run `node tests/frontiers.cjs` to include `tests/terrain.cjs`. The canvas stub checks geometry and ordering only. All 16 regions at one, two and three rival camps produced identical vegetation positions and sizes on the two raster scales. A separate local comparison against E1 matched all 48 deployments. The new merge matched stable tree-first sorting in 144 views at zoom 0.15, 1 and 2.7. The browser run checked six wall directions, both map palettes and fog invalidation.

**Next field pass.** On the same Android phone, record a minute of movement through a crossing and a minute of actual combat at 210 units, each with fog off and on. Collect FPS, p95 intervals, first entry and repeated entry. Check responsiveness, transitions from hidden to visible, the map key after a castle falls, old saves and offline upgrades. Keep the 30 FPS device target open.

<a id="e3"></a>
## E3 • Offline audio and controls

**M7, 17 and 24.** The former loader started both loops at zero gain and waited for both decodes before fading in. One rejection skipped the fade entirely. The new loader tries the preferred codec and retries with the other format after a fetch or decode failure. It starts each available track independently. The first available track covers both states until the other is ready. A spotted raid changes the mix. Hidden attacks stay behind the simulation's existing sight check. The effects path now checks the camera before reserving the hit cooldown.

**Assets.** Converted the project's two OGG recordings with FFmpeg and libmp3lame at quality 5. Both stereo 44.1 kHz MP3 files decode to the same sample counts as their sources, 3,645,130 frames for marches and 1,532,563 for siege. The conversion is lossy. Check the loops by ear. The app keeps the current save and volume keys. `pack.cjs` embeds both formats and the PWA caches both. Android and the upgrade test serve MP3 as `audio/mpeg`.

**Tests.** All twelve local regression suites and the new audio fixture passed on Node 24.24.0. Run `node tests/audio.cjs` for callback-only decoding, one or both tracks missing, interrupted audio, zero-volume cancellation and offscreen hits. After packing, `node tests/web-audio.cjs` uses Playwright WebKit and `BUNDLE=1 node tests/play.cjs` uses Chromium. The embedded tests reject OGG input, decode the real MP3 files, operate settings and restore a muted session. Serve the site and run `node tests/offline.cjs` to exercise MP3 startup with the network disabled.

**Device gate.** In Arabic and English, repeat on Safari and Android after installing online and relaunching offline. Mute while an alert plays, change effects at zero music, reload, restore volume, switch apps and return after an interruption. Verify that no old alerts resume. Keep a raid hidden and then reveal it. Check both loops, actual speaker output and a prior-version upgrade with existing saves.

<a id="build-043"></a>
## 0.4.3 • Build 9 verification

The E3 [branch](https://github.com/osotrad/hartvale/actions/runs/51785473542) and [PR](https://github.com/osotrad/hartvale/actions/runs/51785514046) runs both passed the embedded fallback test with WebKit and Chromium, mute restoration and offline MP3 playback. The 0.4.3 build increments Android code 8 to 9 and identifies the standalone HTML in its version metadata. Check the build commit's Hartvale job for APK verification, bundle validation, checksums and the v0.4.2 offline upgrade. Check Android device smoke for both launch and restart. Temporary CI signatures may differ across jobs. These tests do not establish an in-place Android update with a previous key or speaker output on a physical device.

<a id="e4"></a>
## E4 • Mobile feedback and localization

**Scope.** Audit 10–12 and 24. The 0.4.3 preview remains the baseline. English and Arabic use the same save format. Existing event records retain the original lord where recorded. A level-three active barracks counts as one building in intelligence. Training speed still uses levels.

**Reproduction and acceptance.**

- In both languages open a single-worker building and a multi-rival report. Check one, two and larger quantities, the recorded lord, and signed values, fractions and timers after repeated HUD refreshes. Switch languages during targeting and inspect button names.
- Try a blocked wall start. Confirm the marker disappears after 900 ms or cancellation. Try volley during a truce, reload and insufficient honour. Start a truce while aiming. Expect no charge. On a successful shot count only visible enemies whose HP decreased. Hidden units cannot be inferred from the count.
- Store a numbered squad. Select one soldier, slide off the slot and wait. Recall the original group, then hold inside to replace. Test keyboard recall and saving an empty selection. Verify a failed write never reports a successful save.

**Verification.** Node 24.24.0 passed all 13 suites listed here with `node tests/<name>.cjs` — audio, simulation, campaign (including round-two), frontiers, siege, crews, march, relief, fairness, convoy, storage, blackwater and story. The direct round-two tests cover count boundaries, repeated direction isolation and volley rules. Run `BUNDLE=1 node tests/menus.cjs` after packing for the new Chromium touch and visibility cases in `tests/mobile-feedback.cjs`. Local Chromium was unavailable. See branch CI for packaged checks.

**Open.** Repeat on a narrow Android phone with TalkBack. Check gesture timing, reading order, device storage failure, moving battle performance and audio interruptions. E5 balance decisions remain with the owner.

<a id="e5"></a>
## E5 • Food recovery and balance measurements

**Baseline.** [E4 merge f0f90a5](https://github.com/osotrad/hartvale/commit/f0f90a56227ace6d22969c42e4c9ace433ae56e9). Node 24.24.0 reproduced [campaign pacing](campaign-pacing.csv) and [Survival waves](survival.csv) byte for byte before and after the staffing change with no player intervention. Scripted runs measure these strategies only.

### Food recovery

Start with four residents, a sawmill and quarry before an orchard, and zero food. All workers stay occupied and the orchard stays idle. In Council, the player may give one worker priority at the highest-level completed, unsuspended orchard when none are working. Other workplaces keep their relative order. A two-worker job may pause and leave one worker idle. No free stock, extra workers or automatic overrides. Normal staffing is available immediately. The optional saved orchard ID clears on cancellation, suspension, loss or dismantling. Existing saves start without a reservation.

Run `node tests/food-recovery.cjs` for the original stall, Classic credit, normal and winter shipments, reload, voluntary cancellation, workplace removal and coalition isolation. A shipment still needs a clear route. A single orchard may be insufficient for a large force. In `BUNDLE=1 node tests/menus.cjs`, the 640×360 English and Arabic checks use the Council buttons, restore the match and test purchases with eight and nine gold. Validate on Android under storage pressure separately.

### 14 and 22 • Market

Run `node tests/trade.cjs`. All 50 immediate buy and sell pairs lost cash. With the existing level-one production fixture, repeating the same ten harvests ten times in one uninterrupted settlement produced the following recurring differences against a market alone.

| Paid production | Extra gold per minute | Extra gold over ten minutes |
| --- | ---: | ---: |
| Bread | 82 | 820 |
| Smithy | 16 | 160 |
| Smithy with mine | 104 | 1,040 |
| Forge with mine | 52 | 520 |
| Smithy and forge with mine | 156 | 1,560 |

The comparison excludes capital costs, army upkeep and raids. It includes ten-unit lots, paid inputs, sales and restoring food reserves. Keep prices pending a comparison with disrupted production and human play.

### 19a and 24 • Campaign and volley

Run `node tests/pacing.cjs` for 120 standard attempts, six alternate strategies and five M23 challenges. Standard play won 114. All six targeted retries won. In M3, M4, M14, M19 and M23, Story took 2.07–2.35 times as long as Brutal. For M3 the first muster came at 316.65 versus 110.05 seconds. M23 Story dropped from 983.15 to 638.45 with early requests. Next experiment should measure optional earlier assaults separately from attack strength.

Run `node tests/volley-study.cjs` to reproduce the [paired trials](volley-study.csv). The control uses the same standard plan. The experimental instance removes the one-HP floor and credits the usual unit kill and three gold. Protected hits count eligible contacts including repeat targets. The test never changes the shared prototype or live game. All control outcomes and times matched the campaign data.

| Standard plan | Wins | Volleys | Volley kills |
| --- | ---: | ---: | ---: |
| Current | 114/120 | 220 | 0 |
| Lethal trial | 113/120 | 213 | 166 |

Three outcomes changed. M10 Easy went from victory to a 1,200-second timeout. M18 Brutal went from timeout to victory in 585.25 seconds. M20 Brutal went from victory to defeat. These are single deterministic comparisons. Keep the non-lethal rule visible and defer any combat change to the owner.

### 19b • Late Survival

Run `node tests/survival.cjs 2 0 --recruitment` and repeat with lords 1 and 3. Standard output keeps the existing wave format. Standard error records the [recruitment observations](survival-recruitment.csv). Turns and accepted orders cover the interval since the previous launch. Army includes the raiders, queued troops occupy additional slots.

All 66 waves cleared. At launches 18–22 Aldric and Elara each had two staffed barracks levels and 26 of 26 slots occupied including the queue. Four soldiers stayed behind and 20–22 marched. Veyron had three levels and 36 slots, sending 25–28. Extra cash cannot recruit beyond those limits. Next test an affordable barracks upgrade using normal building costs before considering a change to wave size or income.

<a id="e5-pacing"></a>
## E5 • Defense timing and Survival recruitment

**19a.** In M3, M4, M14, M19 and M23 the first request is available at 120 seconds if the scheduled muster is later. Subsequent requests respect the 35-second regroup deadline. A request changes one AI deadline and never spawns troops, resolves a wave or pays a reward. A failed muster retains its retry delay. A truce cancels eligibility until another repulse. A mid-campaign save without a recorded regroup deadline waits for the next repulse. Standard schedules are unchanged.

Run `node tests/pacing.cjs --early` on Node 22 or newer. Excluding rows marked `early`, all 131 rows matched [the control](campaign-pacing.csv), including the original between-wave-only M23 script. In [25 pairs](defense-pacing.csv) the early strategy requests every eligible assault. All 25 won with the same wave counts. Twenty-one were faster and four unchanged. Story M23 took 549.60 seconds compared with 983.15 normally or 638.45 with only between-wave requests. Earlier attacks changed troop counts and losses. These are scripted results.

**19b.** The exploratory Hartvale policy triggered above 180 gold and left Aldric with just 78.4 gold on average at the last five launches. Use 1,000 gold and 60 food as entry thresholds. Check for two active barracks levels, retain 30 timber and 28 stone after paying the ordinary upgrade cost, and skip expansion during an assault, truce, pending choice, recovery or nearby threat. Only one level-one barracks can be upgraded this way per Survival match. The normal queue, slots and training rules still apply. Classic, campaign and coalition AI keep their previous rules.

Run `node tests/survival.cjs 2 0 0 --recruitment` for Normal, Lord 0, map 0. Repeat with lord IDs 0, 1 and 3 on maps 0, 2 and 9. Use the same test driver against [the control game](https://github.com/osotrad/hartvale/tree/a4c23521fe36274794e220edae56d82d028094db/game) and the branch. Blackwater moves the last barracks to an open site in both runs. [Comparison](survival-expansion.csv) shows the first launch with an additional active level, mean attackers, opponent gold and clearance time for waves 18–22, plus minimum gold at those launches.

All nine pairs cleared 22 waves each with no remaining raiders. The first 12 waves matched. Aldric and Elara fielded 25.8–27 attackers on average in the last five waves across these runs, up from 21–21.8. Veyron already had three levels and matched the control on each map. Aldric's lowest recorded launch balance in the final five waves was 221 gold. Measure longer sessions and different tiers before further tuning.

**Verification.** Node 24.24.0 passed audio, simulation, campaign, frontiers, siege, crews, march, relief, fairness, convoy, storage, blackwater, story, bakeries, wealth and steel. Campaign includes `tests/raid-pacing.cjs` for deadlines, save compatibility, repeat requests, treaties, resource thresholds and a second expansion attempt after building loss. After packing run `BUNDLE=1 node tests/languages.cjs` for English and Arabic Objective taps, plus the bundled play, menus, deployment and offline checks. Physical Android verification remains open.

<a id="e5-siege"></a>
## E5 • Campaign assault defense and 32-wave Survival

**19a.** Matched runs on [9292493](https://github.com/osotrad/hartvale/commit/92924931ccd35bef640635f127cbce80110f5156) found 9.1 available defenders near the rival hall on Story versus 3.9 on Brutal at first arrival. In `Realm.think`, a due raid could immediately override the defense order or dispatch the scouts selected earlier in the same turn. Slower opening raids also allowed large Story armies to accumulate.

Limit the change to the primary opponent in M5, M10, M15, M18 and M24. Defer a raid during a visible local threat and exclude freshly assigned scouts. Keep three available soldiers on Hard and five on Brutal. In M10, M18 and M24 limit new recruitment on Story and Easy to eight and twelve slots, subject to existing capacity. No defender spawns, unit removal, queue refunds or save migration. A reserve alone left the M24 Story defeat and produced an Easy defeat in M10. A larger reserve of four and six introduced new defeats in M15 Hard and M5 Brutal. Avoid those settings.

**Reproduce.** Run `node tests/assaults.cjs` with the same test driver against each revision. Compare [the paired records](assault-comparison.csv). Each tier uses the standard script plus an earlier sortie, except M10 which uses a heavier siege train. The first arrival is the first tick with a player soldier inside 620 paces after the first attack order. Count living units of the current rival nearby. Available guards exclude raiders, scouts and active escorts. This is an occupancy measure, independent of troop strength. Times are simulation seconds with a 1,200-second cutoff.

| Difficulty | Mean available guards before / after | Median run seconds before / after |
| --- | ---: | ---: |
| Story | 9.1 / 5.3 | 409.4 / 279.4 |
| Easy | 8.3 / 5.9 | 362.8 / 297.3 |
| Normal | 6.3 / 6.4 | 319.5 / 320.0 |
| Hard | 8.5 / 10.4 | 412.8 / 332.0 |
| Brutal | 3.9 / 9.5 | 271.4 / 297.7 |

The standard strategy won 24/25 instead of 21/25 and the alternative won 25/25 instead of 24/25. M10 Easy fell from 948.20 to 333.85 seconds and M24 Story now wins in 290.20 seconds. Hard still takes longer than Brutal on several runs. M5 Hard reaches the cutoff under standard orders and wins in 229.50 seconds with the rush. Do not infer human difficulty or a monotonic curve from these scripts.

Run `node tests/pacing.cjs --early`. Standard results improved from 114 to 117 of 120. The M5 Hard rush and M7 Hard and Brutal steel openings won the remaining three. All 25 early request scenarios won. All 102 original rows outside the five missions matched the historical [campaign data](campaign-pacing.csv). The older file remains the pre-change control.

**19b.** Run `node tests/survival.cjs 2 0 0 32 --recruitment`. The last positional argument is the target wave count and defaults to 22. The simulation budget now allows 180 seconds per wave plus 300 seconds, retaining the individual wave stall guard. For the [seven runs](survival-32.csv), use Hartvale with Aldric on tiers 0–4, Wolfwood with Elara on Normal and Blackwater with Veyron on Normal. The final time adds rounded launch and clearance times. Gold is sampled at launch. All 224 waves cleared with no remaining raiders. Aldric still held 14,844 gold at wave 32 on Story and Elara held 8,269 on Normal. Compare recruitment cadence and spending before further changes to Survival.

**Verification.** Node 24.24.0 passed audio, simulation, campaign, frontiers, siege, crews, march, relief, fairness, convoy, storage, blackwater, story, bakeries, wealth and steel. Campaign includes `tests/defenders.cjs` for defense orders, hidden threats, treaties, scouts, supply escorts, reserve size and over-cap paid queues after reload. Use Actions for bundled browser and Android package checks. Physical Android and human play remain open.

<a id="e5-ford"></a>
## E5 • Mission 5 routes and late recruitment

**19a.** The historical story script combines attack move with a hall focus. The ordinary full map issues ground orders. Keep these comparisons separate. With the historical order, Hard sent 20 units at 246.05 seconds and met 20 available defenders within 620 paces. Brutal sent 22 at the same time and met 12. Hard timed out at 1,200 seconds. Neither Line nor Wedge fixed it. Moving via Amber Fields won on Hard in 471.60 seconds but timed out on Brutal. Splitting off the engines and delaying them 20 seconds won on Hard in 670.40 seconds. None of these variants changes the default script.

Run `node tests/ford.cjs` from the root for the [ground order pairs](ford-routes.csv), or append `3 4` for Hard and Brutal. Both plans keep four at home, use Block formation and send the same first force, including six catapults. The second plan gives each sortie an Attack move to Amber Fields and queues another to the open cell nearest the rival hall. Once the hall falls, the story driver sends field troops to King’s Ford. The test checks the queued orders, paired departure and a win via Amber Fields. Direct losses are observations. Distances are measured to the hall centre across all sorties. Shots count catapult strikes against the hall.

On Hard the direct ground order stalled with no catapult shots at the hall. The detour closed from 629 to 326 paces, scored ten shots and won in 474.10 seconds. On Brutal the direct ground order won in 394.25 seconds versus 742.50 via Amber Fields. All five detours won. Exact taps, recruitment and timing may change the outcome. The [guide](GUIDE.md) gives a fallback for players. No automatic routing or weapon changes.

Node 24.24.0 passed `node tests/defenders.cjs`, `node tests/story.cjs` and the five paired route tests. Run `BUNDLE=1 node tests/deployment.cjs` after packing for the Arabic touch sequence and manual save round trip. The [first browser run](https://github.com/osotrad/hartvale/actions/runs/51900554323) reached the save comparison. The in-memory same-bank leg had an explicit undefined via key, which JSON omits. Compare the restored orders against the JSON-serializable snapshot, retaining every defined waypoint and command. The local Chromium launcher lacked its executable. Use the PR checks for the browser result. A physical phone and human play remain open.

**19b.** Compare the [32-wave controls](survival-32.csv) with two isolated variants of e0c181b. Use `node tests/survival.cjs 0 0 0 32 --recruitment` and repeat for tier, lord and map triples 1/0/0, 2/0/0 and 2/1/2. In a disposable copy, inside the normal recruitment block of `Realm.think`, immediately after the first draft attempt, try a second paid order using the following code. Set `period` to 42 seconds or zero. Discard the copy after each comparison.

```js
if(this.mode===2&&this.wave>=22&&s[0]>=1000&&s[3]>=60&&this.count(8,true)>=3&&
   !threat&&!this.pending&&!(this.truce>this.t)&&h.queue.length<2&&this.t>=(this.probeAt||0)){
 if(this.train(rivalDrafts[this.lord][this.draft%5],true)||this.train(0,true)){
  this.probeAt=this.t+period
  this.draft++
 }
}
```

Every launch through 22 matched the control. The new rule could act during wave 22. All 256 variant waves cleared without remaining raiders. Columns show the control, 42-second cooldown and no cooldown in that order. Attackers and clearance seconds are means over waves 28–32. Gold is the rival balance at launch 32.

| Tier and opponent | Attackers | Clearance seconds | Gold |
| --- | --- | --- | --- |
| Story, Aldric on Hartvale | 22 / 25.4 / 30 | 66.2 / 58.6 / 58.4 | 14844 / 13582 / 11898 |
| Easy, Aldric on Hartvale | 24 / 25.8 / 30 | 58.4 / 59.6 / 60.4 | 6854 / 6118 / 4672 |
| Normal, Aldric on Hartvale | 26.2 / 26.2 / 26.2 | 61.6 / 61.6 / 61.6 | 38 / 38 / 38 |
| Normal, Elara on Wolfwood | 26.6 / 27.2 / 32 | 69.6 / 62 / 61 | 8269 / 7794 / 6406 |

Story and Easy already used all 22 and 24 decisions per wave respectively at the final five launches. More orders spent gold and filled more slots. Story waves cleared faster while Easy waves took slightly longer. Keep the original cadence until player losses, damage and recovery costs are measured.


**19b follow-up.** Repeated nine 32-wave simulations with hit and training observers. Each complete wave CSV matched its earlier run byte for byte. From the launch of wave 23 through clearance of 32, count player troop deaths and destroyed structures on positive-to-zero HP transitions in `Realm.hit`. Count gold spent on successful player `Realm.train` orders, including orders still queued. Rebuilding can expose a site to multiple losses. The order in each cell remains control / 42 seconds / no cooldown.

| Tier and opponent | Troops lost | Recruitment gold | Structures lost |
| --- | --- | --- | --- |
| Story, Aldric on Hartvale | 73 / 100 / 122 | 1494 / 1920 / 2322 | 23 / 16 / 12 |
| Easy, Aldric on Hartvale | 89 / 107 / 112 | 1910 / 2088 / 2190 | 10 / 12 / 18 |
| Normal, Elara on Wolfwood | 40 / 39 / 51 | 828 / 802 / 1014 | 53 / 34 / 32 |

The player hall took zero damage in each late window. With unrestricted additional orders, Story lost more troops than Easy even though Story cleared its waves faster than in the control. Keep current spending. Cross-check more lords on one map and include rebuilding costs before changing balance.

<a id="compact-hud"></a>
## M2 • Compact battlefield controls

Based on the two owner screenshots of the mobile HUD. A single soldier previously exposed ten controls plus a hint. Mixed selections added the full roster. The new row keeps the count, Advance, Hold, Stop, More and Clear visible. More reveals formation, patrol, Shift, facing, retreat and troop filters. Back folds it first. Tapping the field folds the drawer while retaining the armed order. The settlement bar keeps all five destinations. The horse cart drawn beside each seat by `scenery` is decoration. It has no simulation state. Mission 8 and freight use separate objects.

The goal and rival cards fold independently after five visible field seconds. Panels suspend the timer. A tap restores one summary for five seconds, a second opens details. Check the raid dot with and without fog. New battles and restored games show both summaries. Nothing is added to saved matches.

**Verification.** Node 24.24.0 passed campaign, simulation, march, storage and convoy. The local Chromium launcher has no binary. After `node pack.cjs`, use `BUNDLE=1 node tests/menus.cjs` for English and Arabic target size, hit testing, one-row width, all commands, Back, timing and fog. Sizes include 568×320, 640×360, 915×412, 1536×691 and portrait browsers. Also run the bundled play, languages and deployment tests for mixed orders, filters, queued waypoints and saves. Check the matching GitHub Actions run. Physical Android touches, cutouts and TalkBack remain open.

**Arabic sizing.** [The first run](https://github.com/osotrad/hartvale/actions/runs/51904027543) caught Clear overflowing at 844×390. Use fixed-size SVG strokes for Clear, facing and retreat with their localized accessible names. Keep the overflow checks in both drawer states. Selecting the same soldiers again must also close the drawer when the HTML is reused.

At 768×1024, [Arabic captions](https://github.com/osotrad/hartvale/actions/runs/51904464259) with the tall body face extended to 64 px inside 60 px buttons. Use the bundled Naskh face on the compact controls and size their sprites to 45% of the available height. Check scroll dimensions on each button in both languages.

<a id="round-three"></a>
## Round three and E5 • 0.4.4 candidate

The supplied round-three report tested 86c088a. It confirmed 12 of 14 previous findings, with NEW-02 partial and NEW-12 failing. The report's screenshots were external paths. Recheck the following against the candidate.

| IDs | Change and regression check |
| --- | --- |
| NEW-12 | A new move into a protected keep armed the march in the old simulation. Reject new destinations and the whole line if one slot crosses the perimeter. Use a straight boundary on the enemy side during an unscouted treaty to prevent probing the hidden circle. The boundary can also reject safe destinations on that side. Repeat ten-unit move and advance orders, early cancellation, natural expiry, queues, rotated lines, patrols and scouting. Orders issued before peace still resume. |
| NEW-02 | Separate permanent deletion from cancelling a pending write. Require an exact unchanged manual slot, matching profile and confirmation. Test Back, damaged slots, quota, conflicting updates and retries. Preserve the current game and automatic checkpoints. |
| R3-UI-01 to R3-UI-04 | Front, Patrol and Advance are exclusive. Hold and Stop clear targeting. Compare notices with the open drawer, brackets on one troop type, patrol rejection, audio wake and the folded peace mark. |
| R3-LOC-01 to R3-LOC-03 | Check the full intelligence sentence, Arabic time and date with Latin digits, and 3–10 raiders. |
| R3-PHYS-01 and R3-VIS-01 | Building keeps posted archers in place. Recheck the outlined red X on grass, rock and water. Removed superseded mobile positioning rules. |
| R3-BAL-01 | A fourth cottage can be paid for after the normal Survival plan from wave 12 if beds are full, a barracks lacks staff and food and timber reserves allow it. Surplus cash and the brief Hard defense gap are still open. |

Local Node 24 verification passed the 12 simulation and save suites in game.yml. Run `node tests/preview-upgrade.cjs work/v043` with a v0.4.3 source tree to repeat the successful save, resume, tick and re-save checks in both visibility modes. Run `BUNDLE=1 node tests/menus.cjs` for the bilingual browser cases. The older 0.4.2 service worker test remains separate.

### Mission 5

Run `node tests/ford.cjs 3 4`. The first detachment leaves at 246.05 s with six catapults. Losses count only that detachment before its first survivor enters the 670 radius. Damage totals effective hits after departure.

| Tier and route | First force | Losses before entry | Hall HP removed | Result at seconds |
| --- | ---: | ---: | ---: | --- |
| Hard direct | 20 | 1 | 0 | Timeout 1200 |
| Hard Amber Fields | 20 | 0 | 1650 | Victory 474.10 |
| Brutal direct | 22 | 2 | 1650 | Victory 394.25 |
| Brutal Amber Fields | 22 | 0 | 1650 | Victory 742.50 |

### Late Survival

Run `node tests/survival.cjs 2 0 0 32 --recruitment` for lords 0, 2, 5 and 7 on maps 0, 2 and 9. On map 0 repeat with `--rebuild` to destroy one staffed barracks at launch 24. All 16 Normal runs cleared 32 waves, 512 in total. Each replacement was ordered after four seconds for 45 timber and 18 stone. Numbers below are launch 32 on map 0.

| Lord | Attackers intact / loss | Gold intact / loss | Active barracks intact / loss |
| --- | --- | --- | --- |
| Aldric | 28 / 28 | 2655 / 2657 | 3 / 3 |
| Garran | 27 / 28 | 10 / 32 | 5 / 5 |
| Oswin | 28 / 28 | 7136 / 7078 | 4 / 4 |
| Malrec | 24 / 28 | 0 / 48 | 4 / 3 |

Before housing recovery Aldric sent 27 / 12 and failed the late-wave growth assertion after the loss. Malrec staffed three barracks with 26 beds in the control. In the candidate he staffs all four in the three undamaged runs, but a replacement may still be idle at 31 workers. Oswin retains 7041–7136 gold across control maps. Track food, market sales and paid recruitment before further tuning.

**Remaining field checks.** Repeat on a physical Android phone with near-full storage, screen cutouts, TalkBack, interruptions and moving 210-unit battles in and out of placement. The agents' 25.1 and 20 FPS results describe the previous build.


<a id="preview-044"></a>
## 0.4.4 prerelease • Follow-up to 4c0e84c

**19a and R3-BAL-01.** The first raid in M5, M10, M15, M18 and M24 on Hard and Brutal now waits at least 120 seconds, retaining M5's longer 165-second opening. Other tiers, later intervals, production and saved deadlines are unchanged. Simply sharing the Normal deadline still allowed faster polling to launch 0.65 seconds early. Forcing an extra decision at the deadline lost the Brutal Amber route and timed out M18 Hard. An extra opening guard in fortified missions lost the standard M10 Hard run.

Run `node tests/opening.cjs` without player intervention for 200 seconds. Before the fix Hard had fewer local guards for 25.05 seconds in four missions and 30.6 seconds in M5. Now Hard departs at 122.6 seconds with three local guards (M5 at 167.65 with nine). No deficit was observed during the first 35 seconds after departure. A stricter comparison over the entire run found one later discrepancy in M10 at 162.30–162.65 s. Normal finished a fourth guard 0.4 s earlier. The regression checks the opening separately, logs subsequent lag and only allows one missing guard with paid training due within one second and at most one second total lag.

`node tests/pacing.cjs --early` across tiers 0–4 gave 118/120 standard victories. M7 Hard and Brutal won with steel. All 25 early and five between-wave requests passed. Watch M18 Hard in field testing because the standard run took about 18 minutes. Both routes in `node tests/ford.cjs` won at every tier. Hard direct took 329 s with 12 catapult hits on the hall, versus 361.15 s via Amber Fields. Brutal took 315.95 and 424.10 s respectively.

**19b and R3-BAL-01.** Repeated the [16 Normal runs](#round-three) with the new economy across maps 0, 2 and 9, including four paid replacements. All 512 waves cleared. The opponent suspends ordinary surplus sales and taxes at 1,200 gold from wave 12 and resumes below that threshold. No money is deleted. First market access and emergency recovery take priority over spare markets. Oswin's launch-32 gold on the three control maps fell from 7,041–7,136 to 1,183–1,215. His Hartvale attack remained 28 strong. Malrec staffed four barracks in both Hartvale runs and sent 28 and 31 troops. Recheck losses on the other maps.

**01 and 23.** Batch visible build dots in one path and reject out-of-range troop pairs before measuring distance. Run `BUNDLE=1 E2_SECONDS=60 node tests/play.cjs` for the extended browser sample. Four additional 210-unit patrol cases measure movement with and without placement and fog. Hosted CI samples three seconds per case. These patrols do not model a full battle. Repeat on hardware with projectiles, crowded bridges and touch input.

**Verification.** Node 24 passed the 12 standard suites, audio, bakeries, wealth, steel and the 0.4.3 save round trip. See [#16](https://github.com/osotrad/hartvale/pull/16) for the associated Actions jobs, signing warning and verified artifacts. Test real Android lifecycle and near-full storage before wider distribution.


<a id="visual-review"></a>
## 01, 23, 17 and M7 • Graphics review

Branch `feature/visual-polish`, base 65141e0 (v0.4.4). Build 11 is for owner review. The previous field snapped to 50 ms positions, used a single marching pose for specialist troops and offered no graphics controls. Keep all E2 checks and test this preview separately from the installed game.

- **01 / 23** — Run `node tests/frontiers.cjs` for the 48 deployments and 144 depth order checks, comparing grove geometry at all quality levels. The new decoration seed does not enter the terrain stream. In a first visual check, wakes at a curved crossing reached the grass. They now follow the river at each ripple's own height.
- **17 / 23** — Run `node pack.cjs` and `node tests/graphics.cjs`. In Chromium check a visible fall against the simulation's dust event, pixel equality after moving a hidden enemy, a shadow change, a half-step sample, all 23 kinds, rain, snow and dry regions. Inspect melee, reload, arrows, rocks, death and bridge crossings in motion. The test inspects poses and pixels, not animation quality on hardware.
- **M7 / 09** — At DPR 3 check the three caps, same-selection queued orders, language switch, Back, corrupt preference recovery and a cold custom restart. Touch checks cover 568×320, 390×844 and 844×390 in English and Arabic. An initial fixture compared an unannounced order with the already consumed message. Call the normal announcement before comparing the entire paused state.
- **08** — Follow [the upgrade steps](../README.md#test-the-offline-web-update) for 0.4.4, 0.4.2 and 0.3.0. The Chromium upgrade checks passed locally with isolated Arabic data. The 0.4.4 case checks an identical manual slot, active campaign, saved group and independent longbow order offline. Node 24 also passed `node tests/preview-upgrade.cjs work/v043` on extracted 0.4.3 sources. No migration or clearing of stored progress.
- **Measurement** — Chromium 156, 1280×800 at DPR 1, 3 s samples, 210 patrolling with fog. The base gave 47.91 FPS. The first pass projected silhouettes individually and gave 35.32 FPS. A combined cached footing gave 50.79 FPS. Placement with fog varied from 21.55 to 34.74 FPS across the two development runs. These short samples include runner noise. Compare the final revision using `BUNDLE=1 E2_SECONDS=60 node tests/play.cjs`.

<a id="visual-build"></a>
### Build 11 verification • a28b4b8

- [GitHub verification](https://github.com/osotrad/hartvale/actions/runs/52246614255) passed, including the graphics test, offline and audio checks, v2/v3 APK verification, bundle validation and signature verification. [Android 13 emulator](https://github.com/osotrad/hartvale/actions/runs/52246634225) passed an Arabic launch and force-stop restart. Iron Pass stayed at 5880×3360 with two channels and three soldiers, two on patrol. The recovered autosave was at 6.65 s after observing 6.90 s before the stop.
- Locally, Node 24.22.3 passed the twelve simulation, campaign and storage suites in AGENTS.md plus audio. Packaged Chromium passed graphics, language, menu (11 viewports), deployment and play checks. The downloaded archive matched the Actions digest. Verified ZIP integrity and compared all 39 files in `game/` with `assets/` in the APK and `base/assets/` in the AAB byte for byte. The HTML matched the local pack. After extracting the APK under `work/apk`, `APK=1 node tests/deployment.cjs` passed bilingual setup, cold reload and cross-map loading in Chromium.
- E2 on Linux cloud CPU, headless Chromium 156.0.8078.79, Balanced, 1280×800 DPR 1. Ran `BUNDLE=1 E2_SECONDS=60 node tests/play.cjs`. Each row kept 210 units in view and advanced the simulation 60.05 seconds. All 210 moved in the patrol samples. Cold navigation took 2373 ms. Map 4 entry took 457 ms then 8 ms on reuse.

| Scenario | Fog | FPS | Median frame (ms) | p95 (ms) |
| --- | --- | ---: | ---: | ---: |
| Stationary | Off | 53.51 | 17.6 | 24.2 |
| Stationary | On | 50.94 | 18.6 | 26.2 |
| Patrol | Off | 44.57 | 20.9 | 31.4 |
| Patrol | On | 41.20 | 23.3 | 31.2 |
| Patrol and building placement | Off | 38.61 | 24.9 | 32.7 |
| Patrol and building placement | On | 34.58 | 27.7 | 37.0 |

An additional short comparison used the same HTML in Arabic at 844×390 DPR 2 with fog and zoom 0.9. Two groups of 105 mixed troops advanced into combat on map 0. After 1.5 s warm-up, 7 s of animation callbacks averaged 57.72 FPS on Performance, 51.88 on Balanced and 35.97 on High. Casualties and render resolutions differed. Use this as a smoke test only. The four staged preview scenes were rendered at High with a fixed capture cadence.

| Delivered build | SHA-256 |
| --- | --- |
| APK | `1bb6140607ff5a70470a2bd9418d1c9820a0cee6f121bf29e6aaa512d2937af4` |
| AAB | `c0a19512bda2f9947e5e8eaae38b5a6fdb2bd483e6fa284fddaf7c65cd54ad8e` |
| HTML | `9ec82bec62d36ca660458a245463eaac7cac52c52e176bd19713835784b8a64b` |

**Open** — Repeat all presets with actual combat on Android. Record frame times, battery, touch delay, low-memory restarts and thermal behaviour. Verify health bars, faction recognition, night readability and contact of moving feet at high zoom. Keep the original field checks and owner acceptance open.

<a id="village-review"></a>
## 09, 17, 18 and 23 • Village and compact stores

Review build 12 on `feature/visual-polish`. At a28b4b8 workers slid along straight lines between the hall and every active workplace with the same pose and arbitrary cargo. Freight showed a floating icon. Tap the six counters and zoom into the first sawmill to compare builds. For carts start a skirmish and wait for a harvest.

- **17 / 23** — Run `node pack.cjs` then `node tests/villagers.cjs`. Inspect work, pickup, loaded steps, release and empty return. The first segmented sleeves left a painted hand underneath. Recut the torso, sleeve, forearm, trousers and shoes from the existing sheet. A first cache grouping also reused a farmer when the orchard worker walked. Test the two outfits together. The test compares pixels for ten work cycles and sixteen walking frames, distinct loads, correct staffing, building work, reduced motion and suspension. Local yard motion is illustrative. No new units or economic events are added.
- **18** — Verify that only visible carts leave a previous pose, and that a blocked axle stops. Compare the half-step to the two real positions and check identical rendered pixels when moving a hidden cart. Inspect timber, stone, apples and bread. Recheck actual theft and deliveries with `node tests/relief.cjs` and `node tests/bakeries.cjs`.
- **09** — Compare the initial counters before and after. At 844×390 the strip went from 504×45 to 411×35 CSS pixels. At 390×844 it went from 368×40 to 302×31. The Chromium test covers English and Arabic at seven sizes including 320×568, large counts, the touch margin and opening stores. On devices check notch clearance and digit contrast in sunlight.
- **08** — Follow the [same-origin upgrade](../README.md#test-the-offline-web-update) with `UPGRADE_011=1`. Keep Arabic, High, Reduce Motion, the current campaign, exact manual save and independent squad orders when offline.

### Build 12 checks • 6aeb042

[Android 13 emulator](https://github.com/osotrad/hartvale/actions/runs/52250996611) passed launch at 4.10 simulated seconds and forced stop with a 3.95 s save on recovery. Both observations showed Arabic, Iron Pass (5880×3360), three troops, two channels and two patrol orders. The hosted [game checks](https://github.com/osotrad/hartvale/actions/runs/52250990416) include the new village regression alongside the existing graphics and play tests.

Node 24.22.3 passed 24 relief cases, 128 bakery cases and 42 storage snapshots locally. Packaged Chromium passed menus at eleven viewports in both languages, campaign and deployment checks. Both offline upgrades from 0.4.4 and build 11 recovered the Arabic campaign and manual slot. Verified the new crew and freight pixel tests with Playwright. They can detect a repeated pose or a broken state transition. Visual acceptance still requires observing the whole cycle.

**Village load.** Headless Chromium 156.0.8078.79 on Linux, 844×390 CSS pixels at DPR 2, Arabic. Start map 0 in Skirmish with fog at zoom 1, camera (1150, center). Remove soldiers and initial sawmills, defer enemy recruitment and give the player three extra cottages and 25 residents. Add kinds 2, 3, 10, 14 / 4, 6, 5, 14 / 2, 3, 22, 35 in three rows from (935, center − 131), spacing 145 by 131. Refresh staffing. Sample animation callbacks for 15 s after a 3.2 s warmup per preset. An initial probe expected a cart list before the first harvest. Count it as empty until dispatch. All three runs showed 19 workers, up to nine player carts and delivered 24 timber, 16 stone and 48 food.

| Preset | Field pixels | FPS | p95 frame (ms) |
| --- | --- | ---: | ---: |
| Performance | 844×390 | 59.54 | 16.8 |
| Balanced | 1266×585 | 58.87 | 16.8 |
| High | 1688×780 | 42.42 | 33.4 |

**E2 follow-up.** Short 3 s samples overlapped other work including video capture, with a low of 17.57 FPS for patrol plus fog and placement. Repeated the packaged `tests/battlefield.cjs` fixture alone at 12 s per large group (`BUNDLE=1 E2_SECONDS=12 node tests/play.cjs` runs it after the input checks). Balanced, 1280×800 DPR 1. All 210 moved. Patrol averaged 51.58 FPS without fog and 45.20 with fog. With placement the corresponding results were 41.91 and 36.04 FPS. The last case had p95 34 ms. These short cloud samples do not establish sustained performance.

**Delivered files.** GitHub verification and Android packaging passed. Checked the [downloaded archive](https://github.com/osotrad/hartvale/actions/runs/52250990416/artifacts/18030454455) against its SHA-256 digest and tested ZIP integrity. All 40 game files in both APK and AAB matched source bytes. The single-file HTML matched the local build. After extracting the APK into `work/apk`, `APK=1 node tests/deployment.cjs` passed both languages, cold reload and cross-map manual loading in Chromium.

| File | SHA-256 |
| --- | --- |
| APK | `ea00aac6688f2470d5e1de096ff3a24526e169a5ee89db8553c719746f42bb3c` |
| AAB | `8ec5ed217114e1a001f6da4a921a369b62d4ba41ef4da772ecb0e6f7e5c5bff9` |
| HTML | `c3792830f0a767c5760991bc55a5c8c3f3741c51421885033ff50c9a40f19bb4` |

**Open** — Test two harvests in both languages on a separate physical Android phone. Check motion at the bench, leg and grip contact, large stores, touch, heat and sustained frame pacing. Verify that the owner accepts the result before any merge.

<a id="android-pacing"></a>
## E2 / 09 / 23 • Android frame pacing

The owner reported stutter on high-end Android with Performance selected and lighting and shadows off. Build 12, Chromium 156 at 915×412 DPR 3, Performance on map 4 with fog, three rivals. A 4.5 s camera sweep near minimum zoom submitted about 3,192 field images per frame including 3,168 individual plants. A stationary home view recorded 532 HUD mutations in 4.5 s. This browser still reached 60 FPS.

Run the Android device workflow on the exact branch. After the saved patrol resumes, the test switches to Performance in memory and samples Iron Pass with the same two guards. Each FIELD row gives scene, field width and height, callback FPS, p95 interval in ms, mean field image calls and elapsed simulation seconds. Allow one second to settle then five seconds per scene. The Android 13 emulator uses software rendering. Keep physical phone acceptance open.

### Build 13 approach and local checks

- The baseline Android run timed out waiting for WebView at startup. Its log contained a Chromium tile memory limit warning with GPU emulation off. This is evidence from the runner only. Repeat the same workload on a physical phone before concluding what caused that device's stalls.
- The distant field now draws a cached 2240×1280 terrain and vegetation image with a crop matching the camera. The 1× resolution setting uses it through normal phone zoom. Other resolutions switch at a smaller scale. Close zoom retains tree depth sorting. The cache adds about 11 MiB of raw pixels. Map changes explicitly release prior terrain buffers. Individual sprite canvases used to allocate about 48 MiB at startup before uploads. The new code cuts out cells when first used. Neither number measures total process memory.
- Run `node pack.cjs` and `node tests/pacing-render.cjs`. In Chromium the initial field allocated 16 of 128 sprite cells, and ten unchanged HUD calls produced zero DOM mutations. The new test checks map replacement, camera bounds, Arabic and English timing, pause exclusion, high detail restoration and loading a new scene. Check fog with `BUNDLE=1 node tests/play.cjs` and terrain geometry with `node tests/terrain.cjs`. Same-origin updates from builds 11 and 12 and 0.4.4 passed locally. The latest update retained Performance, the Arabic campaign, manual slot and group.
- In the same desktop probe the overview fell from about 3,192 image submissions per frame to 29. HUD mutations over 4.5 s at home fell from 532 to 4. The browser delivered about 60 FPS before and after, so this documents reduced work. A transient 83 ms gap occurred on one camera sweep. Keep the original hardware report open.

### Build 13 verification • 303c33c

Compared the same Performance settings in desktop Chromium 156 with 4× CPU throttling. Arabic, mobile layout 915×412 at DPR 3, three rivals, map 4, fog on, all effects off, normal motion. After a 1.65 s warm-up per view, each sample used ten seconds of animation callbacks. Both runs used the game files directly. These short runs describe this machine and scene. The economy and AI continued to run.

| View | FPS 12 → 13 | p95 frame interval in ms 12 → 13 |
| --- | --- | --- |
| Village | 55.8 → 58.2 | 33.3 → 16.8 |
| Horizontal sweep | 55.0 → 58.9 | 33.3 → 16.7 |
| Full map | 15.2 → 59.0 | 83.4 → 16.8 |
| Building placement on full map | 14.1 → 57.7 | 100.0 → 16.8 |

One gap during the sweep reached 183 ms on build 13. On the full map, intervals over 50.5 ms fell from 111 to zero. On the initial screen, the sum of width × height × 4 across live script-created canvases fell from 66.0 to 34.6 MiB. This estimate excludes decoded image files, browser buffers and GPU allocation.

In a follow-up on the single-file HTML at the same throttle, six 10 s sweeps each averaged 56.7–60.0 FPS. Two first-pass stalls reached 383 and 117 ms. In the following five samples the largest gap was 50.1 ms. Instrumenting canvas calls implicated first-use sprite downsampling in one stall. Priming the estate icons alone still gave a 183 ms gap in one of two trials, so this experiment was left out. Without throttling the two 10 s sweeps reached 60.0 FPS on build 12 and 59.8–59.9 on build 13, with maximum gaps of 16.8 and 33.4 ms respectively. Recheck first discovery of new terrain and units on hardware.

The [build and game suite](https://github.com/osotrad/hartvale/actions/runs/52308577930) passed. Build 13 uses package `games.hartvale.siege`, version `0.4.5-visual.3`. Verified APK v2/v3 and the AAB signature in CI. Verified the downloaded archive digest, all 40 game assets in both packages, exact HTML equality with the local bundle, and `APK=1 node tests/deployment.cjs` on extracted APK assets. It passed bilingual maps, camera travel, restart and cross-map saves in Chromium. Development signing certificates differ between builds 12 and 13. Preserve existing progress and use a clean test device.

| File | SHA-256 |
| --- | --- |
| APK | `6827f1e8ee0abb1c1821cfc06b918d48b3cfe4cd242f8720a3098bc851a8941d` |
| AAB | `88ef4f631b10d0f146dbea211f3e487dd9b949b4e809472ab5ade4b7571d4c4b` |
| HTML | `32a1fbcc9d1857ecdb6871e82ea6024af667288680a9432421e176ebbe1aa307` |

**Android 13 WebView.** The [baseline](https://github.com/osotrad/hartvale/actions/runs/52307285936/attempts/2) and [build 13](https://github.com/osotrad/hartvale/actions/runs/52308578126/attempts/3) passed Arabic launch, supply patrol, force-stop, restart and measurements. One baseline attempt and the first two build 13 attempts exceeded the 25 s WebView response timeout on the first loading check. Retries used unchanged code and timeouts. Cold launch reliability remains open. Each row below is one 5 s window per build at 763×400. The hosts are separate VMs with two emulator cores and GPU off. Timing varies and even a passing run is slow.

| Scene | Field images/frame 12 → 13 | Callback FPS 12 → 13 | p95 gap in ms 12 → 13 | Simulation seconds 12 → 13 |
| --- | --- | --- | --- | --- |
| Village | 127 → 33 | 3.4 → 2.7 | 400 → 733 | 2.70 → 2.10 |
| Drag | 150 → 20 | 6.0 → 7.5 | 383 → 433 | 3.35 → 3.70 |
| Overview | 3,448 → 59 | 2.4 → 7.0 | 583 → 233 | 1.80 → 4.35 |

The most consistent improvement is the full-map workload. The village sample slowed and the drag p95 worsened on the emulator. Direct navigation to the standalone HTML via `file://` was blocked by managed Chromium (`ERR_BLOCKED_BY_ADMINISTRATOR`). The browser suite tested the same bytes via a test origin and also tested the offline web app.

**Open on hardware** — Check a cold start on the reporting phone. Compare initial and repeat sweeps, village work, full map, placement and 210 troops for a minute per scene with Performance selected. Aim for sustained 30 FPS or better without visible stops. Immediately after a hitch, pause and scroll to Settings → Graphics → Recent play before changing quality. Record device model, Android and WebView versions, scene, FPS and longest gap. No readings leave the device automatically.

<a id="phone-pacing"></a>
## E2 / 09 / 23 • Build 14 phone follow-up

The owner's build 13 screenshot reports Balanced at 1356×609, 4 FPS and a 483 ms maximum gap. Shadows, lighting and weather are on. Particle effects and reduced motion are off. The earlier Performance report is separate. The screenshot does not identify the bottleneck, hardware, map or army size.

- Run the [phone comparison](../README.md#phone-review) in Arabic at 904×406 CSS pixels and DPR 2.625. This produces the reported field size at 1.5×. Map 4 with three rivals, fog off and 12 added workshops is a synthetic case. Each view has 1.2 s to settle and 6 s of sampling. The simulation continues across views.
- The first build 13 run averaged 10.64 FPS in the village. Rendering commands averaged 39.9 ms and simulation steps took 3.9 ms per frame. Workers had 557 distinct poses sharing a 288-canvas cache. Baking the poses alone reduced drawing time to 13.9 ms and improved this sample to 16.41 FPS, still under target. This motivated a second change to scale the field during sustained overload. A single isolated long interval must leave detail intact.
- Local Chromium passed the deterministic 4 FPS replay with a 483 ms interval, all 557 frame bounds and coverage, fixed camera coordinates, manual override, recovery, pause and reload. Rendering reduced the 1356×609 buffer to 497×223 in the synthetic worst case. Build 13 → 14 preserved the campaign, manual slot, group and Balanced settings at one offline origin. The 144 terrain views, graphics, worker and HUD checks passed. Generated worker art requires about 10 MiB decoded plus 2.5 MiB for a shared reduced shadow sheet.
- The first WebView load check now allows a 60 s bridge reply on the software emulator after previous cold-start timeouts. Subsequent gameplay calls keep 25 s. Report startup time alongside the field results. The extra Balanced scene precedes the three Performance samples. The last column of each FIELD row is the adaptive reduction level. The app has no test bridge or remote reporting.
- On the reporting phone, install Hartvale 14 separately and repeat the original view. Keep Adaptive resolution on first. Pause after a hitch and record the report before changing settings. Compare with the option off. Check touch, close-up work, first sweep, build placement, 210 troops, cold restart and sustained heat. Require at least 30 FPS without visible stalls for phone acceptance.

### Build 14 verification • 14ef978

[Android 13 device run](https://github.com/osotrad/hartvale/actions/runs/52314997238) passed on the first attempt. The emulator listed both application IDs with separate paths. The test opened the review application, switched to Arabic, dispatched guards and recovered their patrol after force-stop. The first WebView readiness checks took 9.73 and 10.25 s. Both were within the old 25 s allowance. GPU emulation was disabled.

| Android scene | Build 13 FPS | Build 14 FPS | Build 14 p95 gap in ms | Build 14 simulation seconds per 5 s |
| --- | --- | --- | --- | --- |
| Balanced village | — | 9.7 | 267 | 4.20 |
| Performance village | 2.7 | 11.7 | 133 | 4.85 |
| Performance sweep | 7.5 | 13.2 | 117 | 5.00 |
| Performance overview | 7.0 | 8.9 | 167 | 4.95 |

The emulator reduced to 419×220 by the end of every scene, from a 763×400 Performance field. Performance still missed the 30 FPS target. Different hosted VMs, resolutions and the additional Balanced warm-up prevent an isolated causal comparison. No build 13 Balanced result exists for this emulator. The owner's 4 FPS reading was from a separate physical device.

**Desktop browser comparison.** Chromium 156, Android-style viewport and 4× CPU throttling, 6 s per view. Resolution is sampled at the end of each stage. FPS is based on animation callback intervals. The new setting was enabled. Initial Balanced size was 1356×609 for both.

| Scene | FPS 13 → 14 | Field size at end, build 14 | p95 gap 13 → 14 in ms | Maximum gap 14 in ms |
| --- | --- | --- | --- | --- |
| Village | 10.64 → 57.51 | 650×292 | 133.3 → 16.8 | 116.7 |
| Sweep | 18.35 → 45.04 | 904×406 | 116.6 → 49.9 | 166.6 |
| Wide | 13.09 → 48.57 | 904×406 | 100.1 → 33.4 | 83.4 |
| Overview | 26.02 → 35.31 | 904×406 | 99.9 → 50.0 | 116.7 |
| Performance village | 30.17 → 54.19 | 904×406 | 50.1 → 33.3 | 66.6 |
| Performance wide | 42.38 → 57.84 | 904×406 | 33.4 → 16.8 | 50.0 |

The 13.9 ms draw cost for baked poses alone fell further to 2.2 ms with adaptive resolution in the village. The game logic test wrapper recorded 0.4 ms per frame in that sample. These timings exclude deferred browser and GPU work. First-pass stalls are still possible. On the same local renderer, comparing each trimmed pose with its 128×128 procedural source found identical alpha across all 557 poses and matching opaque pixel colors. Manual inspection covered the Arabic panel, full-size resources, benches, cargo and handcart.

With throttling removed, a separate 904×406 Arabic version of the E2 patrol benchmark reached 44.86 FPS with 210 visible troops and fog, and 59.89 with placement at minimum zoom. Each ran for 60 s of wall time and 60 s of simulation. Both ended at 1356×609. A separate 15 s battle starting with 105 troops per side on map 0 at 0.9 zoom and fog on averaged 60.00 / 56.67 / 48.95 FPS on Performance / Balanced / High. Casualties reduced the workload over that sample. Keep hardware testing open.

[Game suite and packages](https://github.com/osotrad/hartvale/actions/runs/52314992359) passed. Verified both APK v2/v3 signatures and the AAB signature in CI. Checked the downloaded artifact digest against GitHub, CRCs, all 42 assets in both APKs and the AAB, shared APK bytecode, unique review application ID, and byte-identical local and hosted HTML. `APK=1 node tests/deployment.cjs` passed in Chromium on extracted review APK files. Reran both offline web upgrades from 12 and 13 successfully. The emulator compiled the same revision independently. Development signing keys are temporary. Test the review APK beside the original. Progress stays in its own application.

| File | SHA-256 |
| --- | --- |
| Review APK | `95b3720ec0df1ff9313998c79faf77b40862912d5a8a35e18fa5cd6c000f6e61` |
| Standard APK | `34c0fce01b3fdd65f0301b8f4c22dc0f62d1d3d93decc902a8b7159fee969560` |
| Standard AAB | `5161bc861953acc36c2b59b4b0cce66203f26b1615c2333d301500c71959456a` |
| HTML | `8e5f3a987852b9395cd127adf6c1ec6859cbd7fa220d6c40c2e786fb46cd0583` |

<a id="worker-returns"></a>
## 09, 18, 20c, 23 and E2 • Worker returns in build 15

- **09 / 23.** The owner saw the crew circle the building and the carrier disappear at storage. Build 14 animated the yard independently and removed the shipment at delivery. At normal zoom, follow one staffed sawmill, orchard and field beside their matching stores. Watch for an empty bench, the same outfit, a stop and set-down, empty return and work resuming at the original bench. Repeat with Reduce Motion on. A replacement may start a second paid load on a long route.
- **20c.** Run `node tests/deliveries.cjs`. Trace timber, stone, fruit and bread at 50 ms intervals. Require one identity, bounded displacement, credit exactly once after lowering the goods, and no ledger entry on the empty return. Suspend storage while unloading, demolish the source on return, load a legacy cart, close and reopen a walled enclosure, and check Classic income. A destroyed source redirects its worker to the stronghold. The nearest eligible destination includes the stronghold. Hand trips for direct recipes and Classic preserve harvest timing.
- **18.** Use `node tests/relief.cjs` and `node tests/fairness.cjs` for guards, ambush, truce, fog and gate coverage. Both journey lists use visibility checks. A captured shipment turns home empty. No second loot target remains. Changing the loading cell broke guard coverage, the opening reserve in mission 24 and Siege Master map 5. Returning it to the existing patrol origin restored the original tests.
- **E2 / 09.** Run `node pack.cjs`, `node tests/villagers.cjs`, `node tests/phone-pacing.cjs` and the [offline upgrade](../README.md#phone-review) from 14. Check hand and cart phases, bench occupancy, reload during unloading and return, interpolation, seven screen sizes in both languages and the pre-rendered atlas. The owner reported better phone performance in 14. Repeat the field test on hardware with 15.

### Build 15 verification • 2b5b461

Node 24.22.3 passed all 20 local suites on [the game commit](https://github.com/osotrad/hartvale/commit/2b5b461d6ff3ae40b7b4fedca2404633899c0fb4). Reproduce with `for t in campaign siege relief trade buildings services bakeries simulation frontiers crews march fairness convoy storage blackwater story food-recovery round-two winter deliveries; do node tests/$t.cjs || break; done`.

Chromium 156 passed the village, frame pacing, graphics and render checks, including the 591 baked poses. The service worker upgraded 14 to 15 offline with Arabic, campaign, squad and manual save intact. In a separate manual-slot check, save a six-timber cart 12 ticks into a journey in build 14. In build 15 restore it, save and reload four ticks into unloading and four ticks into the return. Position and phase survived both reloads. Timber stayed at 145 during lowering and increased to 151 once. The empty worker reached the original station. Reviewed the sawmill, orchard and wheat field at close zoom through a complete trip in the Arabic bundle.

**Desktop comparison.** Run `tests/phone-load.cjs` with the build 14 bundle as the baseline, then 15 separately. Chromium 156, software rendering, 4× CPU throttling, Arabic touch viewport 904×406, three rivals, 27 buildings. Six seconds per scene. Field scale adapted from the starting 1356×609. One short sample per build cannot establish a change in sustained phone performance.

| Scene | FPS 14 → 15 | Final field 15 | p95 interval 14 → 15 (ms) | Longest interval 14 → 15 (ms) |
| --- | --- | --- | --- | --- |
| Balanced village | 57.84 → 57.18 | 650×292 | 16.8 → 16.8 | 100.1 → 99.9 |
| Camera sweep | 55.85 → 54.35 | 650×292 | 16.8 → 33.2 | 350.0 → 250.1 |
| Wide | 55.51 → 56.35 | 904×406 | 33.3 → 33.3 | 50.0 → 83.3 |
| Full map | 47.54 → 46.21 | 904×406 | 33.4 → 33.4 | 66.7 → 83.3 |
| Performance village | 56.51 → 56.68 | 904×406 | 33.3 → 33.2 | 33.4 → 50.1 |
| Performance wide | 59.67 → 59.50 | 904×406 | 16.7 → 16.8 | 33.3 → 50.0 |

An additional route sweep used `tests/realm.cjs` with mode 0, difficulty 2, lord 1, three rivals and fog on each of the 16 maps. Remove troops to isolate navigation. Ship six timber from each side's first sawmill, advance freight every 50 ms for up to 40 seconds and refresh visibility every sixth tick. All 64 loads arrived, credit totalled 384 timber, and all 64 carriers returned to their own loading cells.

[Build and game tests](https://github.com/osotrad/hartvale/actions/runs/52362355676) passed. Both APKs verified with v2 and v3 signatures and the AAB verified with jarsigner. The downloaded artifact matched its SHA-256 digest. All 42 game files matched the checked-out tree in each Android package. The standalone HTML matched a local pack. The review APK used its own application ID and the regular APK's bytecode. After extracting its assets into `work/apk`, `APK=1 node tests/deployment.cjs` passed bilingual previews, travel, four households, restart and cross-map loading.

| Build 15 file | SHA-256 |
| --- | --- |
| Hartvale-review.apk | `5ffe4b463e61d99bea4b4d514f6f5f8745b8c4091757b8130b0cabd84ed7fd81` |
| Hartvale.apk | `fa9347c6510493dbf7bf2f52f4c65d9c6d65e89bf0c074336faf3fe53eb28a48` |
| Hartvale.aab | `d05be91cc9512bda6f7c2ac2035cb1afa6c26d9e3ac9381f2970d398957daa0a` |
| Hartvale.html | `1ed7c55101e265f29421b2962696bc533a3fe728c7c15bc3da2b97c23abe46fb` |

**Android 13.** Both [run A](https://github.com/osotrad/hartvale/actions/runs/52362359109) and [run B](https://github.com/osotrad/hartvale/actions/runs/52363068144) passed co-installation, launch, Arabic play and recovery after a force-stop. Launch / restart took 12.61 / 13.18 seconds in A and 10.73 / 9.58 in B. Each scene ended at 419×220 on the software emulator.

| Android scene | FPS in 14 | FPS in 15 A / B | p95 interval A / B (ms) |
| --- | --- | --- | --- |
| Balanced village | 9.7 | 7.3 / 10.6 | 400 / 250 |
| Performance village | 11.7 | 8.8 / 11.7 | 250 / 133 |
| Performance sweep | 13.2 | 10.0 / 13.3 | 150 / 117 |
| Performance overview | 8.9 | 6.8 / 8.4 | 217 / 167 |

These short hosted runs varied substantially. Both fell short of 30 FPS. E2 remains open for the owner's phone. Test normal speed in Performance, follow the same worker over two harvests and pan across an active battle. Inspect the longest frame interval in Graphics as well as FPS.

<a id="merged-visuals"></a>
## E2 / 01 / 09 / 23 • Integration of build 15

The owner authorized merging [the visual branch](https://github.com/osotrad/hartvale/commit/309cfcaacad5a144171d4d848e8890f00bd3b54e). [The merge](https://github.com/osotrad/hartvale/commit/eb1fafb0c950d3e6f29c631e3308e5d4f7d29339) has parents `65141e0` and `309cfca`. Its tree matches the review tip exactly. Only documentation changed since the [tested game commit](#worker-returns). `node tests/deliveries.cjs` passed and `node pack.cjs` reproduced the reviewed standalone HTML digest. No gameplay, cache, signature policy or save changes were made during integration.

[Integration CI](https://github.com/osotrad/hartvale/actions/runs/52365799443) passed the simulation, browser and offline tests, Android packaging and signature verification on `main`. The HTML checksum matched the reviewed build. Android development signing is per build. The release job was skipped.

**E2 desktop baseline.** Chromium 156.0.8078.79 on Linux, 1280×800, scale 1, isolated local bundle, 30 seconds per 210-unit sample. After `node pack.cjs`, run the battlefield portion of `BUNDLE=1 E2_SECONDS=30 node tests/play.cjs`. All 210 were visible and all advanced their stride in moving rows. The ranks patrolled outside weapon range. Placement used an overview camera, so compare fog on and off within each row.

| 210 units | FPS without / with fog | p95 interval without / with fog (ms) |
| --- | --- | --- |
| Stationary | 58.67 / 52.30 | 20.2 / 22.6 |
| Patrol | 53.93 / 44.44 | 21.5 / 28.0 |
| Patrol and building preview | 59.90 / 59.84 | 18.0 / 20.9 |

**Android 13.** [The regular application](https://github.com/osotrad/hartvale/actions/runs/52365893574) passed Arabic launch and recovery after force-stop on the software emulator. The five-second samples measured 7.9 FPS in Balanced village, 8.1 FPS in Performance village, 11.1 FPS while dragging and 6.6 FPS in overview. All ended at 419×220. This separate workload covers the saved Android scene. It does not measure the 210-unit patrol on hardware.

**Next E2 / 01 / 09 / 23.** On a physical Android phone, measure a moving army at normal zoom with and without fog. Repeat with a camera sweep, placement and active fighting. Watch for missed input, long frame gaps and simulation slowdown. Keep the 30 FPS target open. Repeat a save and reload with soldiers and returning haulers crossing a gate. Do not uninstall an existing copy with valuable saves.

<a id="battle16"></a>
### Build 16 • أداء المعارك • E2 / 01 / 09 / 18 / 23

Follow [Phone review](../README.md#phone-review). In Performance, `tests/scenes/army.js` starts 105 troops per side. Compare patrol without fog, patrol under fog, camera sweep under fog, build preview under fog and selected melee/ranged combat under fog. Each view warms for one second. Chromium samples six seconds, Android WebView five. The test harness stays outside the game. Record callback rate, mean / p95 / maximum interval, simulation and draw costs in ms, simulated seconds, casualties or wounds, and pointer down to the next frame callback with the store open. This last measurement excludes display latency. The first peak measures drawing commands during warmup only.

- Building stride canvases at first contact and compositing one gradient per observer cost time on busy fields. A single compositing pass and a readback hint were insufficient in trials. `fieldFrames` now uses pre-rendered clips. `sightDisc` and `revealDisc` accumulate feathered edges into one reusable mask. Only the visual mask rounds centers to quarter cells. Unit revelation still uses world coordinates. `prepareEstateSigns` avoids measuring fonts during the first field draw. The standalone HTML reuses embedded icon rules across menu updates.
- Local checks passed for all 804 clips, overlapping and clipped fog discs, icon banks, language switching, graphics options, villagers and touch layout. `UPGRADE_015=1` recovered Arabic, campaign, manual slot and squad orders. `tests/deliveries.cjs` exercises 12 soldiers and a returning carrier at a reopened gate, saves during transit and checks recovery and single credit.
- على الهاتف ثبّت نسخة المراجعة بجوار اللعبة، واحتفظ بالنسخة القديمة. جرّب الاشتباك والضباب وتحريك الكاميرا ومعاينة البناء، وافتح المخزون أثناء القتال. بعد خمس ثوانٍ لكل حالة، أوقف اللعب وافتح الرسومات وسجّل معدل الإطارات وأطول فاصل ودقة الميدان. تحقّق من حركة الجنود عند التقريب ومن استئناف الحفظ أثناء عبور البوابة. نحتاج 30 إطارًا/ث على الأقل دون تقطّع ملحوظ أو أوامر ضائعة.

#### Build 15 against [f9e1511](https://github.com/osotrad/hartvale/commit/f9e15117a7b8613dc501357b591a7c8d7a42eec6)

Local Node 24.22.3, Chromium 156, software rendering with 4× CPU throttling, Arabic touch profile 904×406 at DPR 2.625. Each pair shows frames/s and the longest interval in ms. First run with game defaults for Performance, then repeat in reverse order with the field fixed to 497×223. To reproduce the latter, insert `await page.evaluate(()=>{adaptiveField.cap=()=>.55})` immediately after loading army.js in a temporary copy of `tests/battle-load.cjs`. Leave the game unchanged.

| Scene | 15 adaptive | 16 adaptive | 15 fixed | 16 fixed |
| --- | ---: | ---: | ---: | ---: |
| Patrol | 45.7 / 133 | 49.2 / 50 | 45.5 / 133 | 57.8 / 33 |
| Fog | 42.4 / 50 | 43.7 / 50 | 35.7 / 67 | 58.5 / 33 |
| Camera | 42.4 / 67 | 44.4 / 50 | 34.7 / 67 | 59.8 / 33 |
| Placement | 36.1 / 117 | 47.2 / 50 | 32.1 / 83 | 56.7 / 50 |
| Battle | 28.0 / 67 | 28.8 / 67 | 28.7 / 83 | 42.2 / 167 |

Adaptive combat ended at 497×223 on 15 and 650×292 on 16. Initial patrol draw peak fell from 1234 to 22 ms. Touch to store callback fell from 882 to 346 ms (fixed run 795 to 240 ms). The standalone icon change applies only to the HTML bundle. The fixed battle p95 interval improved from 66.6 to 49.9 ms, but the longest gap increased. These are single samples on a shared host. Adaptive combat remains below 30 fps here. Check frame gaps and touch on physical hardware before acceptance.

Also passed the same-origin offline update from v0.4.4. Inspected Arabic store icons, normal battle view and close-up detail in Chromium. Selecting an entire army in a tight clash produces overlapping health bars. Keep this legibility issue open for the controls review.

#### Android 13 WebView • [device run](https://github.com/osotrad/hartvale/actions/runs/52455132954)

Both application IDs installed on the two-core x86_64 emulator with GPU off. Arabic launch and forced restart passed in 11.40 and 11.30 seconds. It recovered the map, squad and patrols. The saved scene at 419×220 reached 10.4 fps in Balanced, 11.5 in Performance, 14.1 during drag and 9.3 in overview. The previous device run did not include the new army scenes.

| Army scene | FPS | p95 / max gap (ms) | Mean tick / draw (ms) | Simulated seconds |
| --- | ---: | ---: | ---: | ---: |
| Patrol | 7.9 | 250 / 317 | 5.5 / 5.6 | 4.80 |
| Fog | 7.6 | 167 / 217 | 1.7 / 8.4 | 5.10 |
| Camera | 7.6 | 183 / 200 | 1.7 / 5.8 | 5.05 |
| Placement | 6.9 | 183 / 233 | 1.1 / 7.0 | 4.95 |
| Battle | 5.2 | 300 / 317 | 2.3 / 10.1 | 4.05 |

The native store tap registered in 177 ms after 84 casualties or wounds. The first patrol warmup draw reached 2779 ms. In battle, callback intervals averaged 194 ms, much longer than the measured JS drawing commands. The emulator lost simulation time under load. Check WebView rasterization, frame presentation, first texture upload and memory on a real phone. The new sheet adds 3.88 MB compressed and about 20 MiB decoded. No physical-device acceptance or release yet.

[Game checks](https://github.com/osotrad/hartvale/actions/runs/52455129736) passed on the same commit, including offline launch, APK v2/v3 signatures and AAB validation. Verified the downloaded archive digest and individual SHA-256 values. All 44 assets matched the branch in each Android package. The two APKs shared bytecode with separate IDs. The HTML matched the local bundle. Extracted the review assets into `work/apk` and passed `APK=1 node tests/deployment.cjs` including bilingual controls, cold reload and cross-map saves. The development-signed review APK SHA-256 is `1fa6a29257176435178036704780d5fc43c00517f363bd10aaca7554f23be1e8`.

<a id="field17"></a>
### Build 17 • العامل والسوق ووقت اللعب • 07 / 09 / 14 / 18

- The walkable cell in the owner's image lies south of the timber hall. Adding a physical detour changed harvest timing, caused outstanding loads after six seconds and failed campaign checks. Keep the road endpoint in `trip.bay` and project the porter and cargo to the door at the end of that trip. Old trips can derive the bay. Move the decorative wagon off the hall steps. The marker, worker and visible goods now reach the entrance. Inspect both delivery and empty return after an offline reload. Classic and workshops continue crediting harvests directly.
- In a staffed market, select 100 and sell stone from 133 for 130 gold. Max then quotes 30 for 39 gold, leaving three. Verify insufficient stock and cash reject the entire transaction. Max takes full tens only. Desktop and phone controls use the same order code.
- Leave army, construction, store, trade, council, orders, map, objective and building views open for a harvest. Check production, training, battle and current balances. Open Pause → Help and check that the clock stops. End and reward screens must take precedence. A destroyed building must never allow an old confirmation to dismantle another site. Live simulation means an early muster request is scheduled at tap time, which may be later than the moment the panel opened.
- Local Chromium 156 touch checks covered Arabic and English, including 320, 390, 640 and 904 px widths. `tests/field-panels.cjs` exercised the starting mill round trip, rates and access to routes in 24 story missions, 16 region starts and four Classic starts. Classic had hidden the Supply lines control, so it now describes hand deliveries and shows routes. It has no raidable carts. Other differences reported without a particular mission or feature remain unconfirmed.
- `node tests/trade.cjs`, `node tests/relief.cjs`, `node tests/deliveries.cjs`, `node tests/simulation.cjs` and `node tests/story.cjs` passed after preserving route timing. See [review commands](../README.md#phone-review). Recheck on a physical phone before merging.

**Extended local check.** Repeated the 44-case run on the packaged review HTML, expanding the region loop to six standalone modes and the twelve provinces. All 136 starts passed (24 missions, 96 mode/region combinations, 12 provinces and four Classic scenarios). This checks rates, the presence of the quantity and supply controls, single credit and return to the starting bench. It does not play all 136 scenarios through to victory. Reproduce by replacing just the region loop in a temporary copy of `tests/field-panels.cjs` and running that copy from the project root.

```js
for(let mode=0;mode<=6;mode++){
 for(let map=0;map<(mode===6?12:regions.length);map++){
  test(setupBattle({map,mode,difficulty:2,lord:map%8,fog:true,tribute:[],rivals:3}),'mode '+mode+' map '+map)
 }
}
```

Both `UPGRADE_016=1` and `UPGRADE_044=1` passed with the same Web origin. Arabic, active campaign, manual slot and independent company orders were preserved. A separate Android review application cannot read the older application's saves.

**Android 13.** The [device run](https://github.com/osotrad/hartvale/actions/runs/52477272084) at [f5321e5](https://github.com/osotrad/hartvale/commit/f5321e51e633fa808788d4bd2bc9b37bd6c2dc86) passed installation alongside the standard package, Arabic launch, force-stop, recovered patrol and live stock time. On the disposable second scene the test tapped 100 and sold stone from 137 to 37. The GPU-disabled emulator was still slow, with 3.3 fps and a 450 ms peak frame gap in the separate 210-unit combat sample. Store tap to callback took 360 ms. Keep performance acceptance on physical Android open.

[Hartvale checks](https://github.com/osotrad/hartvale/actions/runs/52477265840) passed at the same SHA. Verified the archive digest and package checksums, APK signatures v2/v3, AAB verification, all 44 assets in both APKs and the AAB, matching bytecode with separate app IDs and identical standalone HTML. `APK=1 node tests/deployment.cjs` passed using the extracted review files. The SHA-256 of the development-signed review APK is `188d4c3e996440201687a3fa4901281cd48017a3e7c7cc21893869500a620c34`.
