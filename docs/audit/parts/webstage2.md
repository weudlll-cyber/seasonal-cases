# Part webstage2

## Ledger
apps/web/src/stage/motion.ts | 100 | read: no finding
apps/web/src/stage/motionMark.test.ts | 30 | read: no finding
apps/web/src/stage/motionMark.ts | 35 | read: webstage2-15
apps/web/src/stage/openCase.css | 45 | read: no finding
apps/web/src/stage/Opening.tsx | 59 | read: no finding
apps/web/src/stage/ownerBadge.css | 191 | read: webstage2-11, webstage2-14, webstage2-17
apps/web/src/stage/OwnerBadge.test.tsx | 96 | read: webstage2-16
apps/web/src/stage/OwnerBadge.tsx | 87 | read: webstage2-10
apps/web/src/stage/ownerRule.ts | 41 | read: webstage2-10
apps/web/src/stage/ownerTag.ts | 42 | read: webstage2-02, webstage2-03
apps/web/src/stage/palette.css | 156 | read: webstage2-12, webstage2-13
apps/web/src/stage/phonePlan.test.ts | 65 | read: no finding
apps/web/src/stage/phonePlan.ts | 86 | read: webstage2-06, webstage2-19, webstage2-22
apps/web/src/stage/plaques.css | 283 | read: webstage2-11, webstage2-18
apps/web/src/stage/Plaques.test.tsx | 132 | read: no finding
apps/web/src/stage/Plaques.tsx | 198 | read: webstage2-09, webstage2-10
apps/web/src/stage/plateLevels.ts | 72 | read: webstage2-04, webstage2-06
apps/web/src/stage/plates.test.ts | 139 | read: webstage2-01, webstage2-03
apps/web/src/stage/plates.ts | 295 | read: webstage2-02, webstage2-04, webstage2-05
apps/web/src/stage/plateStand.test.ts | 124 | read: no finding
apps/web/src/stage/plateStand.ts | 85 | read: webstage2-04, webstage2-05, webstage2-06
apps/web/src/stage/reveal.ts | 78 | read: webstage2-10
apps/web/src/stage/rowsPlan.test.ts | 382 | read: webstage2-01, webstage2-02, webstage2-03, webstage2-08
apps/web/src/stage/rowsPlan.ts | 294 | read: webstage2-06, webstage2-07, webstage2-20, webstage2-21
apps/web/src/stage/rowsRoom.ts | 85 | read: webstage2-01, webstage2-20
apps/web/src/stage/rowsScreen.test.ts | 59 | read: webstage2-08
apps/web/src/stage/rowsScreen.ts | 51 | read: webstage2-21
apps/web/src/stage/rowsSearch.ts | 111 | read: webstage2-08, webstage2-20
apps/web/src/stage/rowsShape.ts | 147 | read: webstage2-20, webstage2-22
apps/web/src/stage/rowsShift.ts | 201 | read: webstage2-01, webstage2-02, webstage2-06, webstage2-20, webstage2-22

## Findings
### webstage2-01 — The plate's top edge is computed by the same formula in four places
- Where: apps/web/src/stage/rowsRoom.ts:51, apps/web/src/stage/rowsShift.ts:112, apps/web/src/stage/rowsPlan.test.ts:103, apps/web/src/stage/plates.test.ts:38 (plates.ts:278 computes the same edge as `footOf + top + down`)
- Today: `s.y - box.h / 2 + box.stand + p.dy` is written out in `undersOf` (rowsRoom.ts:44-53), in `rectsOf` (rowsShift.ts:99-115) and in the test's `plateRect`. `undersOf` and `rectsOf` are near twins: both call `platesFor`, then per spot emit a body/lid shape plus a plate shape (`LID_HALF * box.picture` is repeated again in rowsRoom.ts:48,60 and rowsShift.ts:108, plates.ts:99).
- Simpler: one exported `plateRectOf(spot, box, slot)` (and `lidHalf(box)`) next to `platesFor` in plates.ts; `undersOf`, `rectsOf` and the test use it.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### webstage2-02 — Two identical box types and a second `meets`/`blockRect` in the test
- Where: apps/web/src/stage/plates.ts:49-57 (`Rect`, `meets`), apps/web/src/stage/ownerTag.ts:16-21 (`TagBox` with the same four fields), apps/web/src/stage/rowsShift.ts:64-69 (`blockRect`), apps/web/src/stage/rowsPlan.test.ts:81-112 (own `Rect`, `meets`, `blockRect`)
- Today: `TagBox` and `Rect` are the same shape; `rowsShift.blockRect` is private and copied in the test; the test re-declares `meets` with the same 0.5 tolerance although plates.ts exports it. `rowsRoom` adds `Under` and `Top`, again centre/half boxes.
- Simpler: `TagBox = Rect` (one type in spots.ts or plates.ts); export `blockRect`; the test imports `meets`, `Rect`, `blockRect`.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### webstage2-03 — Tests re-type production constants and formulas
- Where: apps/web/src/stage/rowsPlan.test.ts:265 (`meaning + 1.5 * label + 8` = `underFront`, rowsShift.ts:59), :291 (`- 12` = `TAG_GAP`, ownerTag.ts:26), :292 (`0.03` = `LEFT`, ownerTag.ts:25), :239 (`0.08` = `SAG`, rowsShape.ts:39), :344-345 (`0.42`, `0.45` = `SCREEN_SHARE`, `FRONT_SPAN`/2), :373-376 (re-implements the level count of plateLevels.ts:69); apps/web/src/stage/plates.test.ts:28 (`Math.round(7.9 * 14)` = the formula in caseBox `widestPlate`)
- Today: a change of a constant needs the same edit in the test, and a test that restates the formula cannot catch a wrong formula.
- Simpler: export `underFront`, `TAG_GAP`, `LEFT`, `SAG` and read them in the tests (or assert on the behaviour only: tag clear of the front case); drop the re-implemented level count and compare with `plateLevels`.
- Owner sees a difference: no
- Size: small
- Theme: test-complexity

### webstage2-04 — Level counts are written as bare 2 and 3 in the code that depends on them
- Where: apps/web/src/stage/plates.ts:84 (`[i - 3, i - 2, i - 1, i + 1, i + 2, i + 3]`), apps/web/src/stage/plateStand.ts:54 (`Math.min(2, deepestOf(...) + 1)`), apps/web/src/stage/plateLevels.ts:15-16 (`PC_LEVELS = 3`, `PHONE_LEVELS = 2`)
- Today: `pitches()` looks exactly three cases each way because the PC allows three levels; `mostAt` uses 2 because "two pitches". Raising `PC_LEVELS` above 3 would silently be wrong in `pitches` (the phone's `PHONE_LEVELS + extra`, useArenaLayout.ts:121, stays within 3 only while `extra` is 1).
- Simpler: derive the neighbour window from the levels (`for d in 1..PC_LEVELS`), name the 2 in `mostAt`.
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

### webstage2-05 — `platesFor` is two functions in one, chosen by whether `names` is given
- Where: apps/web/src/stage/plates.ts:163-165 (`heightOf`), :169-182 (`widthsOf` branches at 174, 178), :225-229 (`ordersOf`), :247-264 (overloads), :150-160 (`Names`, `PlateAsk`)
- Today: the planner's proof (every case has a plate of ten characters) and the stage's standing plates (D153, only revealed owners, real widths, placed in reveal order) run through one function; every helper tests `names === undefined` and picks different body heights, widths and orders. D153 was added on top of the planner's mode (patch on patch); the plans' header (plates.ts:17-20) has to explain both. plates.ts is 295 of 300 allowed lines.
- Simpler: two small entry points over shared geometry (`dropsOf`, `isFree`, `fitted`): `proofPlates` for the planners and `standingPlates` for the stage; or have the planner prove with the same `Names` path (all cases "revealed" at widest).
- Owner sees a difference: no (if the two modes keep their results)
- Size: medium
- Theme: two-mechanisms

### webstage2-06 — The "extra level" re-plan runs through five files as an optional number
- Where: apps/web/src/stage/rowsPlan.ts:59-60,155,163 (`RowsInput.extra`), apps/web/src/stage/rowsShift.ts:54-55,134 (`FrontRow.extra`), apps/web/src/stage/phonePlan.ts:33-34,76 (`PhoneInput.extra`, `1 + extra`), apps/web/src/stage/plateLevels.ts:56-64,70 (`extra`, `most`), apps/web/src/stage/plateStand.ts:9,58-83 (`short` flag that asks the stage to plan again)
- Today: after D153 a plate may find no free level (`standLevels` -> `short`), and the stage plans once more with one more level (`./useArenaLayout.ts`). The retry is a parameter carried by every input type; on the phone it is passed twice (`PHONE_LEVELS + extra, extra`, useArenaLayout.ts:121), on the PC once, and `plateLevels` reads `extra` only for rows that stagger at all (`need > 1 ? need + extra : 1`). Three meanings of "level count": planned, allowed (`most`), extra.
- Simpler: plan once with the levels the row can hold (the maximum), and let `standLevels` choose the lowest free one; the re-plan then is not needed, and `extra` leaves all five inputs. (Needs a check that the reserved room does not grow for rows that do not stagger.)
- Owner sees a difference: no, unless rows reserve more room than today (then yes: plates more spread)
- Size: medium
- Theme: patch-on-patch

### webstage2-07 — `planWith` corrects itself with a second pass and rebuilds the rows up to five times
- Where: apps/web/src/stage/rowsPlan.ts:189-195 (`partedRows`: `rowsAt` once or twice), :213-221 (`movedDown`: again), :236-250 (`planWith`: `movedDown`, `heldRow`, `floorUnder`, and if `low < -0.5` `movedDown` + `heldRow` again)
- Today: the rows are placed on the template's lines, parted by what the lids need (D130), moved down to the floor (D144), and when the moved-out front row's plates stand lower than the first floor estimate, the whole is moved again. Each step is a patch for the one before (lift/drop from `partOf`, then `movedDown` rewriting the same `lift`/`drop` pair). The second pass is not shown to converge (a third could be needed); the code relies on it not.
- Simpler: one function that takes the final shift (play + part + floor) and builds the rows once; the floor shift computed from the unders of both the idle and the moved-out front row together.
- Owner sees a difference: no
- Size: medium
- Theme: patch-on-patch

### webstage2-08 — The PC planner is so heavy that its tests need four-minute timeouts
- Where: apps/web/src/stage/rowsSearch.ts:21-30 (3 lifts x 5 drops = 15 plays), :41-70 (binary search per play, ~8 `planWith`), :86-96 and :101-111 (three screen steps, then four `bestOf` variants); apps/web/src/stage/rowsPlan.test.ts:70-71 (`testTimeout: 240000`), apps/web/src/stage/rowsScreen.test.ts:28 (`120_000`)
- Today: `planRows` for one count can run on the order of 15 x 8 x 3 plans, each plan rebuilding rows and laying every plate (`platesFor` is quadratic per row via `isFree`). The tests pay for it: 35 counts x 18 arenas with plates laid twice.
- Simpler: memoize `rowsAt` per picture/shift; try the plays in order and stop at the first that fits (the sort at :29 already orders them, only `best` per cap uses the break at :51); keep the heavy sweep to a few arenas in the unit test and leave the rest to the sweep.
- Owner sees a difference: no (maybe a faster re-layout on window resize)
- Size: medium
- Theme: test-complexity

### webstage2-09 — The plaque's status is built as one string and split again by length
- Where: apps/web/src/stage/Plaques.tsx:102-114 (`status`, `short`, `winner`), :121-130 (`Line` does `text.slice(0, -winner.length)`), :53 (`OPEN_AT_FRONT`); the reader of the result: apps/web/src/stage/usePlaqueFit.ts:60 (`.plaque-where`)
- Today: `plaques()` writes `status = "case 9 · " + short`, and `Line` has to get "case 9 · " back by cutting `winner.length` characters off the end, relying on the winner being the tail of the text. `status`, `short` and `winner` carry the same words three times (also `${p.artifact.name}|${p.status}|${p.figure}` as a fit key, :178).
- Simpler: `Plaque` holds `where` (or null), `short`, `winner`; the title text and the status line derive from them; `Line` needs no slicing.
- Owner sees a difference: no
- Size: small
- Theme: patch-on-patch

### webstage2-10 — The "case at the front is open / at Owner" rule exists three times, and the owner rule is bent to be reused
- Where: apps/web/src/stage/Plaques.tsx:53,90 (`OPEN_AT_FRONT = new Set(['open','owner'])`), apps/web/src/stage/reveal.ts:29,34 (`AT_FRONT`, the same set), apps/web/src/stage/Confetti.tsx:25 (`ownerStepCase`, imported by apps/web/src/stage/OwnerBadge.tsx:27); apps/web/src/stage/Plaques.tsx:79 (`{ ...show, state: 'live' as const }` to get `ownerRevealed` from apps/web/src/stage/ownerRule.ts:21 to ignore `ended`)
- Today: two private copies of the step set, and the owner badge takes its "which case" from a confetti component. `ownerRevealed` answers "true" for every case when the show has ended (ownerRule.ts:22), but the plaques need the in-play answer during the ceremony, so `foundAt` fakes a live view.
- Simpler: one `atFront(step)`/`frontCase(show)` in ownerRule.ts (or reveal.ts) used by reveal, plaques, confetti and badge; `ownerRevealed(show, c, { ended: false })` (or a separate `ownerRevealedInPlay`) instead of the faked view.
- Owner sees a difference: no
- Size: small
- Theme: two-mechanisms

### webstage2-11 — The season-to-colour map is written three times in CSS (the kit repeats it per component too)
- Where: apps/web/src/stage/ownerBadge.css:68-78, apps/web/src/stage/plaques.css:95-105, apps/web/src/stage/stage.css:34-44
- Today: each file has a default (autumn) plus three `[data-season=...]` rules that set one colour variable from `--sk-color-<season>`. The kit's own css does the same per component (kit css/frames-start.css:47-64, css/seasons.css:29-37).
- Simpler: for the kit: one attribute-to-colour variable (for example `--sk-season-color` set by `[data-season]` / `[data-sk-season]`); the game then writes `var(--sk-season-color)`. No workaround here.
- Owner sees a difference: no
- Size: small
- Theme: for-the-kit

### webstage2-12 — The palette has pairs of the same value under two names
- Where: apps/web/src/stage/palette.css:86 and :88 (`--cp-light`, `--cp-paper`, both #fff8ee), :85 and :89 (`--cp-dark`, `--cp-ink`, both #15110d), :24/:37/:45/:46 (`--studio-spot`, `--sg-edge-light`, `--set-lens`, `--set-beam`, all #fffaf0; the dark ones too, :56,:67,:76), :42 and :50 (`--set-truss`, `--set-bezel`, #8d8472; dark :72,:81 #4a5272)
- Today: 106 literal colours in 156 lines, with at least four aliases; `--cp-paper`/`--cp-ink` are read in one place only (caseModels.css:103-104).
- Simpler: one name per tone (`--cp-light`, `--cp-dark`, `--set-lens` for the beam too, `--set-truss` for the bezel).
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### webstage2-13 — `--set-gloss` is half in the palette, half in the studio css
- Where: apps/web/src/stage/palette.css:78 (dark value #aab6ff only), apps/web/src/stage/studioSet.css:14 (light value `var(--sk-color-surface)`), claim at palette.css:5-9
- Today: the palette says it is "the one place a colour value is written as a literal" with a light and a dark value for each; this one has its light value as a kit token in another file, so the pair cannot be read in one place.
- Simpler: give `--set-gloss` a light literal in the palette (or take the dark value from a kit token too) and delete the line in studioSet.css.
- Owner sees a difference: no (if the light literal equals the surface token) / yes (slightly) otherwise
- Size: small
- Theme: two-mechanisms

### webstage2-14 — The phone badge comment names a media query that does not exist
- Where: apps/web/src/stage/ownerBadge.css:44-45
- Today: "Phone widths (the media query of ./stageParts.css)"; stageParts.css switches on `:root[data-sk-view='phone']` (stageParts.css:236 and following); its only `@media` is reduced motion (stageParts.css:135).
- Simpler: "the phone view (`data-sk-view='phone'`)".
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

### webstage2-15 — motionMark.ts lists a user that does not use it
- Where: apps/web/src/stage/motionMark.ts:11
- Today: "Used by: ./CentreStage.tsx, ./Confetti.tsx, ./flip.ts, ./Stage.tsx, ./travel.ts"; flip.ts has no import of motionMark (the callers are CentreStage.tsx:82, Confetti.tsx:44, Stage.tsx:81, travel.ts:139).
- Simpler: drop `./flip.ts` from the line.
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

### webstage2-16 — The badge test reads the css file and matches its text
- Where: apps/web/src/stage/OwnerBadge.test.tsx:21-25,72-85
- Today: the test loads ownerBadge.css and checks it with regular expressions, including exact fallbacks (`40%`, `4%`, `37%`), the whole `--medal` formula, and a ban list of things removed earlier (`--tag-medal|--tag-s|cqh|container-type`, line 81). It breaks on any harmless rewrite of the css and pins history, not behaviour.
- Simpler: drop the css-text checks; the sweep's pictures at the three windows already show the size, and the class/title/rank checks in the same file stay.
- Owner sees a difference: no
- Size: small
- Theme: test-complexity

### webstage2-17 — Badge sizes rest on unnamed numbers
- Where: apps/web/src/stage/ownerBadge.css:32 (`- 6px`, `* 0.92`), :94 (`border: 3px`), :26 and :143 (`2px`), :83 (`-140%`), :108,:124 (`1.8`, `3.1`), :109 (`62%`), :117 (`0.45`), :118 (`2.5`), :34,:35,:40 (fallbacks `40%`, `4%`, `37%` that repeat the plan's defaults)
- Today: `6px` is twice the ring of `3px` three screens away, and the 0.92 is an empirical figure (D129) without a name.
- Simpler: `--badge-ring-w: 3px` used for the border and in `calc(var(--medal) - 2 * var(--badge-ring-w))`; the trail and flight numbers as two named variables.
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

### webstage2-18 — Dead `flex-wrap` rules on the phone and the same 6px gap written twice
- Where: apps/web/src/stage/plaques.css:279-283 (`flex-wrap: wrap` on `.plaque-head`, `.plaque-name`, `.plaque-short`), :267-269 and :275-277 (`.plaque-head {display: block}`, `.plaque-name {display: inline}`), :42 and :248 (`6px` gap), :24, :69, :118, :272 (`8px`, `4px` literals)
- Today: on a phone `.plaque-head` is `display: block` and `.plaque-name` `display: inline`, so `flex-wrap` has no effect on them; only `.plaque-short` (flex when short) uses it. The column gap of the grid (`gap: 4px 6px`) is repeated inside the phone column width calc, so changing one leaves the other.
- Simpler: keep `white-space: normal` for the three, `flex-wrap` for `.plaque-short` only; one `--plaque-gap: 6px`.
- Owner sees a difference: no
- Size: small
- Theme: dead-code

### webstage2-19 — The phone's touch target (44 px) is typed into the plan
- Where: apps/web/src/stage/phonePlan.ts:19-22 (`44 + PICTURE_INSET`, `PHONE_MOST = 96`), :26 (`MARGIN = 6`)
- Today: the comment says 44 is the kit's `--sk-floor-target`; the kit defines it only as css (kit css/fit.css:53) and has no TS export (searched kit src), so the plan keeps its own copy of the number.
- Simpler: for the kit: export the floors (target, text, small) as numbers next to the css so planners read them; no workaround here.
- Owner sees a difference: no
- Size: small
- Theme: for-the-kit

### webstage2-20 — Unnamed numbers and tolerances across the PC plan
- Where: apps/web/src/stage/rowsPlan.ts:271 (`0.75 * f.cw, 40`, `0.1 * f.cw, 8` the spot ellipse), :247 (`-0.5`), :231,:259,:262 (`1e-6`); apps/web/src/stage/rowsShift.ts:35 (`GAP = 6`), :59 (`1.5 * label + 8`), :62 (`Math.max(4, 0.02 * h)`); apps/web/src/stage/rowsShape.ts:129 (`w / 2 - 4`), :139 (`0.012 * w`), :69 (`- 1`); apps/web/src/stage/rowsRoom.ts:77 (`FLOOR_GAP = 2`); apps/web/src/stage/rowsSearch.ts:48,52,91 (`0.5` step and tolerance), :21-22 (`LIFTS`, `DROPS`); apps/web/src/stage/plates.ts:37-46 (`SHRINK_STEP`, `MIN_WIDTH`, `LOW_GAP`, `GROW_PLAY`, `NAME_TIMES`)
- Today: the layout constants that belong to the composition are named in `AT` (rowsShape.ts:25-37); the rest sit in the files that use them with epsilons from `1e-9` to `1` px, and the same px-levels meet under different names (`PLATE_APART` 2, `LOW_GAP` 2, `FLOOR_GAP` 2; "a `LOW_GAP` of play" at plates.ts:129-131 uses the stagger gap as a body margin).
- Simpler: one `tuning` block (px gaps, epsilons, the spot ellipse shares) in rowsShape.ts next to `AT`; one `EPS`.
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

### webstage2-21 — rowsScreen.ts and rowsPlan.ts import each other's types; the screen's types live in the wrong file
- Where: apps/web/src/stage/rowsScreen.ts:14 (`RowsInput` from rowsPlan), apps/web/src/stage/rowsPlan.ts:39 (`ScreenStep`, `Limit` from rowsScreen), apps/web/src/stage/rowsSearch.ts:74-78 (`LIMIT_OF`), apps/web/src/stage/rowsScreen.ts:49-51 (`screenIsFull`, used only by chatRoom.ts:15,36-43)
- Today: a type cycle; `Limit` and `ScreenStep` are two names for one ladder (full/lower/out/plates) with a mapping table in rowsSearch; `screenIsFull` exists for the chat negotiation (see known item 1).
- Simpler: move `RowsInput`, `ScreenStep`, `Limit` into one small types file; make `Limit` the single ladder and derive the step.
- Owner sees a difference: no
- Size: small
- Theme: other

### webstage2-22 — "Half a plate from the wall" and the case gap exist in two plans
- Where: apps/web/src/stage/rowsShape.ts:66-69 (`w / 2 - plate / 2 - 1`), apps/web/src/stage/phonePlan.ts:57 (`widest / 2 + 1`), apps/web/src/stage/rowsShift.ts:35 (`GAP = 6`), apps/web/src/stage/spots.ts:33 (`GAP_X = 6`), apps/web/src/stage/phonePlan.ts:26 vs rowsShift.ts:177 (the same "gap apart" test)
- Today: the PC (`spanOf`) and the phone (`edge`) each write the rule that the outermost case keeps half a whole plate plus 1 px from the wall, and the 6 px gap between boxes has two names.
- Simpler: `wallEdge(width, plate)` in plateLevels.ts or rowsShape.ts used by both; `GAP_X` for both gaps.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

Security: no finding in these files. Names reach the screen only as React text (OwnerBadge.tsx, Plaques.tsx, Opening.tsx); the owner stays hidden by the server's view and the screens' `ownerRevealed` (ownerRule.ts:21-25), no `dangerouslySetInnerHTML`, no URLs built from data.

## Confirmed/corrected known items
- Stage negotiates room with the kit's chat strip itself: confirmed at the stage side for one piece in my files: `screenIsFull` (apps/web/src/stage/rowsScreen.ts:49-51, comment "then the chat strip gives no room (D143)") exists only for chatRoom.ts:15,36-43; the screen's three-step yield (`ScreenStep`, rowsScreen.ts:18, rowsSearch.ts:72-96) is the planner's half of the same negotiation. `PHONE_EXTRAS`, `planWithChat`, `giveChat`, `stripGives` are not in my files.
- usePlaqueFit fits the prize row itself next to the kit's usePinFit: confirmed at the caller, apps/web/src/stage/Plaques.tsx:176-180 (`usePinFit` and `usePlaqueFit` side by side; `data-sk-fit-fixed` at :183).
- Page base styles, start page `data-sk-fit-floor`, account duplicates, ops: not in my files.

## Completeness
I read 30 of 30 files whole.
