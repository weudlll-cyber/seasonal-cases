# Part webstage1

## Ledger
apps/web/src/stage/applause.test.tsx | 73 | read: no finding
apps/web/src/stage/applause.ts | 44 | read: no finding
apps/web/src/stage/arenaReading.ts | 101 | read: webstage1-14, webstage1-07
apps/web/src/stage/arenaStyle.ts | 24 | read: webstage1-02
apps/web/src/stage/artifact.css | 127 | read: no finding
apps/web/src/stage/ArtifactEmblem.tsx | 66 | read: webstage1-03
apps/web/src/stage/artifactImages.ts | 55 | read: no finding
apps/web/src/stage/case.css | 297 | read: webstage1-02
apps/web/src/stage/caseBox.ts | 90 | read: webstage1-02, webstage1-07, webstage1-08
apps/web/src/stage/caseModels.css | 106 | read: no finding
apps/web/src/stage/caseOpening.css | 117 | read: webstage1-12
apps/web/src/stage/CasePicture.test.tsx | 134 | read: webstage1-11
apps/web/src/stage/CasePicture.tsx | 239 | read: webstage1-02, webstage1-03
apps/web/src/stage/caseReach.test.ts | 74 | read: webstage1-11, webstage1-02
apps/web/src/stage/caseReach.ts | 95 | read: webstage1-02
apps/web/src/stage/CaseToken.test.tsx | 63 | read: no finding
apps/web/src/stage/CaseToken.tsx | 216 | read: webstage1-09
apps/web/src/stage/CentreStage.tsx | 204 | read: webstage1-07
apps/web/src/stage/Ceremony.tsx | 131 | read: webstage1-05
apps/web/src/stage/chatRoom.test.ts | 43 | read: webstage1-11
apps/web/src/stage/chatRoom.ts | 47 | read: webstage1-08
apps/web/src/stage/Confetti.tsx | 56 | read: webstage1-05, webstage1-07
apps/web/src/stage/DirectionBar.tsx | 139 | read: webstage1-13
apps/web/src/stage/EndShow.tsx | 73 | read: no finding
apps/web/src/stage/facts.ts | 16 | read: no finding
apps/web/src/stage/flight.test.ts | 76 | read: no finding
apps/web/src/stage/flight.ts | 110 | read: no finding
apps/web/src/stage/flip.test.tsx | 107 | read: no finding
apps/web/src/stage/flip.ts | 122 | read: webstage1-04
apps/web/src/stage/front.css | 101 | read: webstage1-07
apps/web/src/stage/frontBox.ts | 136 | read: webstage1-01, webstage1-02, webstage1-03, webstage1-07
apps/web/src/stage/frontGhost.ts | 59 | read: webstage1-06
apps/web/src/stage/glide.css | 18 | read: no finding
apps/web/src/stage/holder.ts | 43 | read: webstage1-13
apps/web/src/stage/moments.css | 297 | read: webstage1-10, webstage1-07
apps/web/src/stage/moments.test.tsx | 106 | read: no finding
apps/web/src/stage/motion.test.tsx | 163 | read: webstage1-11

## Findings

### webstage1-01 — The front case's block is a formula fitted to measurements
- Where: apps/web/src/stage/frontBox.ts:54-99, 58-60, 71-78, 101-136
- Today: `frontFoot` (68: `- parts.meaning - 1.5 * parts.label - 8`), `riseOf` (`+ 5`), `frontBlock` (`1.5 * parts.label + parts.meaning + 13`, `Math.max(cw*0.8, 5.3*parts.label)`) and `FRONT_BODY = 0.603` are hand-tuned sums of px fudge terms. A 9-line comment (83-91) records that the formula was checked against three measured screens ("gave 298, 346 and 233" against 297, 344, 234) and that at a 32 px root font it is 17 px short, which is patched in the text rather than the code. The comment says the body is "0.443 widths" and `FRONT_BODY = 0.603 = 0.443 + 0.16`, while case.css:19 and caseReach.ts:26 make the body `ratio - 0.65 = 0.5` widths at 1.15 and the FRONT_FACE comment (101) says 0.5. Two incompatible body heights are in play. `frontGhost.ts` already measures label, meaning, gem and badge from the real DOM, so most of this is a second, approximate model of what the browser lays out.
- Simpler: derive the front case's pieces from the single geometry source (see -02) plus the already-measured parts, or measure the real front column once (a ghost of the whole `.centre` column at the planned `cw`) and use its height. Delete the fudge terms and the calibration comment.
- Owner sees a difference: no (the case at the front keeps its look; a few px of spacing could shift)
- Size: medium
- Theme: patch-on-patch

### webstage1-02 — The case's geometry lives in several copies tied together by tests
- Where: apps/web/src/stage/caseBox.ts:21-33; CasePicture.tsx:30-34; case.css:19-23,116-134; caseReach.ts:24-39; frontBox.ts:60,103-104; arenaStyle.ts:19-21; caseReach.test.ts:20-39
- Today: the ratio 1.15 is written in caseBox.ts:21 (`CASE_RATIO`), CasePicture.tsx:32 (`DEFAULT_RATIO`), case.css:19 (`var(--ratio, 1.15)`) and arenaStyle.ts:20 (`?? 1.15`); the body offset 0.65 in CasePicture.tsx:30 (`FRONT_RATIO_OFFSET`), caseReach.ts:26 (`bodyLess`), case.css:19; depth 0.5, lip 0.1, below 0.09, tilt 14, perspective 3.2 in case.css and in `DRAWING` (caseReach.ts:24-39); `0.56` as `LID_HALF` (caseBox.ts:33) and `FACE_HALF` (frontBox.ts:104) and case.css:42 (`--above: 0.56`); the plate offsets 0.12, 0.4 (`CLOSED_HIGH`). caseReach.test.ts:25-38 pins the CSS text of case.css and stage.css with `toContain` and regexes so the TS copy cannot drift. arenaStyle.ts:19-21 adds a third set of fallback defaults (64 px, 1.15, 25 px).
- Simpler: one TS module owns the case's numbers; CasePicture/arenaStyle import them, and the CSS takes them as custom properties set inline (`--ratio`, `--cd`, ...) so no number is written twice; then the CSS-reading tests are not needed. The `--above` formula in case.css:139-145 that re-states front.css `.rise` numbers (3em, 0.6, 0.6em) belongs in the same move.
- Owner sees a difference: no
- Size: medium
- Theme: duplicate-code

### webstage1-03 — Comments that no longer match the code
- Where: CasePicture.tsx:31; ArtifactEmblem.tsx:8; frontBox.ts:84-85; motionMark.ts:11 (read as a check, not in this list); caseBox.ts:30-31
- Today: CasePicture.tsx:31 points to `./stagePlan.ts` `CASE_RATIO`: there is no stagePlan.ts, the constant is in caseBox.ts. ArtifactEmblem.tsx:8 says the `season-<name>` colours are "in ./stage.css"; they are in artifact.css:21-35 (stage.css only has `--season-tint`). frontBox.ts:84 "the body 0.443 widths" contradicts case.css (see -01). motionMark.ts:11 lists `./flip.ts` under "Used by" but flip.ts does not import it (see -04). caseBox.ts:30 says the opened case comes "8 % towards the viewer" and gives 0.56 as half width, with no tie to the numbers in case.css.
- Simpler: correct the four comments in the commit that touches the code (repo rule: comments change with code).
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

### webstage1-04 — The glide marks itself with its own timer next to the shared motion mark
- Where: apps/web/src/stage/flip.ts:65-83 (and motionMark.ts:15-24)
- Today: `useLighter` sets `is-gliding` and `data-sk-motion="glide"` and removes both with a hand-written `setTimeout`/`clearTimeout` ref; `markMoving` in motionMark.ts does exactly the attribute-plus-timer part and its header lists flip.ts as a user. Two mechanisms for "mark while moving"; and two markers (a class and a data attribute) for the one state.
- Simpler: call `markMoving(root, 'glide', travelMs * FLIGHT_FACTOR_MAX)` and let glide.css select `[data-sk-motion='glide']`; drop the class and the ref.
- Owner sees a difference: no
- Size: small
- Theme: two-mechanisms

### webstage1-05 — "Main prize is slot 1" is written three times in the web and once in the server
- Where: Ceremony.tsx:33; Confetti.tsx:19; sound.ts:22 (not in this list; grep); apps/server/src/memberSummaryRoutes.ts:23 (grep)
- Today: `const MAIN_PRIZE = 1;` in each file. Contracts hold no such constant (grep of packages/contracts: none).
- Simpler: export `MAIN_PRIZE_SLOT` from @sc/contracts, import it in the four places.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### webstage1-06 — The hidden measuring copy of the owner badge is a pasted copy of the badge
- Where: apps/web/src/stage/frontGhost.ts:35-48, 23-33; arenaReading.ts:84
- Today: `BADGE` is a hand-written HTML string with the class structure of OwnerBadge.tsx (badge-medal, badge-plate, badge-case, badge-who, player-name, rank-badge; OwnerBadge.tsx:51-79) and a hard-coded 32-character name, inserted with `innerHTML` (constant text only, so no injection). If OwnerBadge changes, the measure silently measures the old shape. `measureFrontParts` inserts four elements, reads four rects (forced layout) and removes them on every `read()` call (arenaReading.ts:84), i.e. on each plan reading.
- Simpler: render the real `OwnerBadge` (or share one markup function) into the ghost, and measure only when the font, fit or window key changes (the key already exists in arenaReading.ts:86-99), not on every read.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### webstage1-07 — Numbers written in both CSS and TS (with comments saying "as the CSS has them")
- Where: frontBox.ts:19-22 vs front.css:44; frontBox.ts:56 vs front.css:27 vs moments.css:71 (6 % three times); Confetti.tsx:20-22 (FALL_MS 2600, STAGGER_MS 45, "as ./stageParts.css has them"); CentreStage.tsx:71-72 (MEANING_FADE_MS 320 "the kit's base duration"); caseBox.ts:53-58 (WIDEST_EM 7.9, the sum of measured em values), 74-82 (`* 1.4`, `+ 2`, `+ 4`, `+ 2`); arenaReading.ts:18-19 (SCROLLBAR 17); moments.css:171 (`max(130px, fit*190px)`)
- Today: `preferredFront` re-computes `max(9.375rem, fit*230px)` that front.css:44 already writes; the arena bottom 6 % is in front.css, moments.css and frontBox.ts; animation durations used for the played match's motion marks are copied from CSS by hand; caseBox adds px paddings that belong to studio.css; the scrollbar is assumed to be 17 px.
- Simpler: for each pair pick one owner (the TS plan sets a custom property and the CSS reads it, or CSS reads from a shared token) so a change of one number cannot leave the other behind; read the animation duration from `getComputedStyle` for the mark.
- Owner sees a difference: no
- Size: medium
- Theme: magic-numbers

### webstage1-08 — The stage mirrors kit numbers it cannot import
- Where: chatRoom.ts:18-21 (`CHAT_LEAST = 100`, "its css/dock.css clamps to it"); caseBox.ts:60-63 (`plateText`: floor 14 px, 0.875 rem, the fit scale)
- Today: `CHAT_LEAST` is a copy of the kit's strip minimum (kit src/dockStrip.ts:8 documents 100..190, `clampStrip`); the kit's dockStrip exports only `dockStripHeight`, no constant. `plateText` re-implements in JS the kit's `--sk-fit-font-size-small` calculation and the 14 px text floor (`--sk-floor-text`, a CSS token; the kit's JS has no export for it). The kit working copy may be newer than the pinned tag; I looked at the working copy.
- Simpler: for the kit: export the strip's least and the resolved fit font sizes (small/body/title, floors) from `@seasonal/kit` so the stage reads them. No workaround here.
- Owner sees a difference: no
- Size: small
- Theme: for-the-kit

### webstage1-09 — Two layers of memo with JSON comparison keep thirty cases from redrawing
- Where: apps/web/src/stage/CaseToken.tsx:84-98, 196-216
- Today: every show update delivers fresh objects, so `Stand` (memo, `sameDrawn`) and `CaseToken` (memo, `sameCase` which calls `sameDrawn` again) compare `JSON.stringify` of artifact, owner, spot and plate on each update for thirty cases (comment at 196-202: "drawing thirty nested pictures took 200 to 400 ms"). `onSelect` is compared by presence only (a hidden assumption in the comment at 199-202). Added through SC-N33 and SC-N69 as patches.
- Simpler: keep structural sharing where the view arrives (reuse the previous object for an unchanged case/owner/spot), then plain `memo` with shallow compare is enough and `sameJson`/`sameDrawn`/`sameCase` go away.
- Owner sees a difference: no
- Size: medium
- Theme: patch-on-patch

### webstage1-10 — moments.css: one rule split in two, and a grab bag
- Where: apps/web/src/stage/moments.css:142-151 and 155-158; 13-48 and 201-265 vs the header at 1-11
- Today: `.ceremony-shown li` is declared twice (the second block adds max-width/min-width after an unrelated comment); the header names opening, ceremony and focus panel, but the file also holds the take-over line and the whole phone direction-bar grid (226-265); comment 290-293 records a version-specific patch ("with kit v0.60.4 ... without this rule").
- Simpler: merge the two `li` rules; move focus-panel/take-over/direction-bar rules to the file of the component they style; recheck the 0.60.4 rule against the pinned kit.
- Owner sees a difference: no
- Size: small
- Theme: patch-on-patch

### webstage1-11 — Tests that read CSS source or pin constants, with long timeouts
- Where: CasePicture.test.tsx:24-34,90-133; caseReach.test.ts:17-45; motion.test.tsx:26-37,58-66; chatRoom.test.ts:24; applause.test.tsx:46-48
- Today: tests read case.css/caseOpening.css/stage.css as text and match regexes (`rule()` finds a selector by `indexOf('\n' + selector + ' {')`); motion.test.tsx repeats the literal values 800, 1600, 105, 0.55 that motion.ts holds; chatRoom.test.ts raises the timeout to 120 s for four planner runs per arena (the planner is slow: `planWithChat` runs `planRows` up to six times); applause.test.tsx:48 needs 20 s for two rendered stages. These are change detectors for CSS/number copies (see -02, -12) and slow-planner symptoms.
- Simpler: after -02 and -12 the CSS-reading tests go; keep behaviour tests only; time the planner (bisect over `at(k)`) before widening timeouts.
- Owner sees a difference: no
- Size: small
- Theme: test-complexity

### webstage1-12 — Defaults of the opening's CSS variables repeated in the CSS
- Where: apps/web/src/stage/caseOpening.css:23,32,36,40,45,84,98; travel.ts:115 (grep)
- Today: every phase variable has a fallback (`var(--lid-open-deg, 105deg)`, `160ms`, `960ms`, `1120ms`, `720ms`, `880ms`) equal to the values motion.ts sets (`motionVars`, `phaseVars`; motion.test.tsx:32-37 pins them). Two sources of the same defaults. `cp-lid-stuck` and `cp-lid-snap` add further bare angles (100deg, +8deg, +9deg).
- Simpler: if every `.case-picture` sits under the element that sets the variables (the stage screen; check the ceremony and the image picker), drop the fallbacks; otherwise set the defaults once on `.case-picture` in CSS from motion.ts. Name the three variety angles.
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

### webstage1-13 — Two `Direct` types
- Where: apps/web/src/stage/DirectionBar.tsx:19-22; holder.ts:22
- Today: holder.ts exports `Direct = (event: keyof ClientToServerEvents, ...)`; DirectionBar declares its own narrower `Direct` with three event names instead of importing it.
- Simpler: `Pick`/`Extract` the three events from the one exported type, or use it as is.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### webstage1-14 — The stage works out "what stands above me" by walking kit and shell DOM
- Where: apps/web/src/stage/arenaReading.ts:38-54, 76
- Today: `stripGives` finds `.shell` with `closest`; `above()` finds `.sk-docked-main` and `.stage-screen`, measures rects and adds back scroll offsets to subtract the host bar and prize row from the kit's `box.inSight`. The kit's `useDrawingBox` returns the room for the whole box, not for an element inside it.
- Simpler: for the kit: let `useDrawingBox` (or `dockStripHeight`) return the room in sight below a given element, and the strip's current give. No workaround here.
- Owner sees a difference: no
- Size: small
- Theme: for-the-kit

## Confirmed/corrected known items
- Stage negotiates room with the kit's chat strip: confirmed in chatRoom.ts:18-47 (`CHAT_FULL` 120, `CHAT_LEAST` 100 copied from the kit, bisect over 5 steps of 4 px in `planWithChat`) and arenaReading.ts:38-43 (`stripGives`). Correction: `giveChat` is not in chatRoom.ts or arenaReading.ts (it lives elsewhere, outside my files); `stripReading`/`PHONE_EXTRAS` are not in my files either. See -08, -14.
- usePlaqueFit, data-sk-fit-floor, page base styles, account code, ops: not in my files.
- Security: none found in these 37 files. `innerHTML` is used only with constant strings (frontGhost.ts:30, 40-48); the SVG mask data URL is built from constant paths (artifactImages.ts:38-40); no `dangerouslySetInnerHTML`, no secrets.
- Not findings, checked: applause step thresholds (5, 20, 10 s) are documented in the header and D39; flight.ts poses are data; artifactImages SVG data is data.

## Completeness
I read 37 of 37 files whole. (Also read apps/web/src/stage/motionMark.ts whole, not on my list, to check -04.)
