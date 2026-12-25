# Part webstage3

## Ledger
apps/web/src/stage/showRules.test.tsx | 95 | read: no finding
apps/web/src/stage/sound.test.tsx | 54 | read: no finding
apps/web/src/stage/sound.ts | 209 | read: webstage3-04, webstage3-12, webstage3-13
apps/web/src/stage/spots.ts | 34 | read: webstage3-16
apps/web/src/stage/stage.css | 292 | read: webstage3-03, webstage3-06, webstage3-07, webstage3-14
apps/web/src/stage/Stage.test.tsx | 205 | read: no finding
apps/web/src/stage/Stage.tsx | 291 | read: webstage3-03, webstage3-15
apps/web/src/stage/stageMarks.ts | 47 | read: webstage3-09
apps/web/src/stage/StageNotes.tsx | 31 | read: no finding
apps/web/src/stage/stageParts.css | 294 | read: webstage3-06, webstage3-14, webstage3-17
apps/web/src/stage/stageSet.css | 193 | read: webstage3-01, webstage3-02, webstage3-18
apps/web/src/stage/StageSet.tsx | 259 | read: no finding
apps/web/src/stage/studio.css | 94 | read: webstage3-05, webstage3-06, webstage3-07, webstage3-18
apps/web/src/stage/studioSet.css | 165 | read: webstage3-01, webstage3-02, webstage3-18
apps/web/src/stage/StudioSet.tsx | 171 | read: webstage3-01, webstage3-02
apps/web/src/stage/TakeOver.test.tsx | 105 | read: webstage3-19
apps/web/src/stage/TakeOver.tsx | 97 | read: webstage3-17
apps/web/src/stage/travel.ts | 233 | read: webstage3-08
apps/web/src/stage/travelLid.test.tsx | 67 | read: no finding
apps/web/src/stage/useArenaLayout.ts | 267 | read: webstage3-09, webstage3-10, webstage3-11
apps/web/src/stage/useAutoSteps.test.tsx | 103 | read: no finding
apps/web/src/stage/useAutoSteps.ts | 65 | read: no finding
apps/web/src/stage/usePlaqueFit.ts | 195 | read: webstage3-20, webstage3-21, webstage3-22
apps/web/src/stage/useStandingPlates.ts | 140 | read: webstage3-23
apps/web/src/stage/variety.test.ts | 54 | read: webstage3-24
apps/web/src/stage/variety.ts | 56 | read: webstage3-24

## Findings

### webstage3-01 — The studio backdrop's HTML lamps and screen are never visible
- Where: apps/web/src/stage/StudioSet.tsx:96-114,167-169; apps/web/src/stage/studioSet.css:83-111,126-146; apps/web/src/stage/stageSet.css:31-34,191-193
- Today: `StudioSet` always renders `Lamps` (.ss-rig) and `Screen` (.ss-screen with an `<img>` of the emblem). stageSet.css hides `.studio-set, .ss-rig, .ss-screen` whenever the PC `.stage-set` exists (line 32) and hides `.ss-rig, .ss-screen` whenever the phone shelves exist (line 191). The PC has the set, the phone has the shelves, so these two parts are drawn only in the frame before the first plan. The emblem image is still requested and decoded.
- Simpler: delete `Lamps`, `Screen`, `.ss-rig`, `.ss-lamp-head`, `.ss-screen`, `.ss-emblem` and the two hiding rules; keep only the SVG backdrop for the phone.
- Owner sees a difference: no (parts are already hidden; at most a one-frame flash before the first plan disappears).
- Size: small
- Theme: dead-code

### webstage3-02 — Three backdrops for the stage, switched by `:has()` instead of by view
- Where: apps/web/src/stage/Stage.tsx:203 (`<StudioSet />` always), apps/web/src/stage/stageSet.css:31-34, apps/web/src/stage/stage.css:58-69, apps/web/src/stage/StudioSet.tsx:117-171
- Today: `.stage` paints its own wall/floor gradient plus spotlight and season glow (stage.css:58-69, `--studio-wall`, `--studio-floor`); `StudioSet` draws a full SVG studio on top; `StageSet` draws the PC set on top of that and CSS then hides `StudioSet` with `.stage:has(.stage-set) :is(.studio-set, ...)`. On a PC the studio SVG is mounted, painted into the DOM and hidden; the header of stageSet.css says "the old studio backdrop ... still the phone's". Palette tokens exist twice (`--set-*` in studioSet.css, `--sg-*`/`--set-*` for the set in stageSet.css).
- Simpler: choose by view in React (StageSet on a PC, the phone backdrop on a phone) and drop the CSS hiding; decide whether the `.stage` gradients still show through anywhere and remove them if not.
- Owner sees a difference: no (what the owner sees stays; only what is mounted and hidden goes).
- Size: medium
- Theme: two-mechanisms

### webstage3-03 — Spotlight fade length is a copy of a kit token
- Where: apps/web/src/stage/Stage.tsx:75-76,81; apps/web/src/stage/stage.css:113-123
- Today: `SPOTLIGHT_FADE_MS = 700` mirrors `--sk-duration-slow` (kit tokens.css:108, 700ms). The comment says so; if the kit token changes, the motion mark is wrong.
- Simpler: read the duration from the computed style (or let `useMotionMark` read the element's transition), one source.
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

### webstage3-04 — The main-prize slot `1` is declared three times
- Where: apps/web/src/stage/sound.ts:22,33; apps/web/src/stage/Ceremony.tsx:33,119; apps/web/src/stage/Confetti.tsx:19,33
- Today: `const MAIN_PRIZE = 1;` in three files, each with the same meaning (prize slot 1 is the main prize).
- Simpler: one exported constant (contracts or ./reveal.ts) and import it.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### webstage3-05 — Hand-made visually-hidden rule next to the kit's
- Where: apps/web/src/stage/studio.css:69-76 (`.owner-badges`); compare apps/web/src/stage/Stage.tsx:274 (`sk-visually-hidden`)
- Today: `.owner-badges` is a private copy of the visually-hidden recipe (1px box, `clip-path: inset(50%)`, `nowrap`). The kit has `.sk-visually-hidden` (kit css/shell.css:126), which the same stage already uses.
- Simpler: give the element `className="sk-visually-hidden"` and drop the rule.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### webstage3-06 — One selector's rules spread over several files, plus an empty-ish block
- Where: apps/web/src/stage/stage.css:14-32 (+ stageParts.css:220-222, studioSet.css:13-20 for `.stage-screen`); stage.css:220-232 vs studio.css:48-59 (`.case-owner`); stageParts.css:14-23 vs plaques.css:154,210 (`.stage-commitment`); stage.css:126-135 vs stageParts.css:245-249 (`.arena-scroll`)
- Today: `.stage-screen` is defined in three files (padding/flex, `overflow-y: auto`, `--set-*` tokens) and twice inside stage.css (lines 14 and 29-32; the second block only sets `--season-tint` and carries a comment about `--stage-*` tokens living in palette.css). `.case-owner` has its layout in stage.css and its look in studio.css. A reader must open 3 files to know one element.
- Simpler: one rule per element in the file that owns that element; merge the two `.stage-screen` blocks in stage.css and move the comment to the palette.
- Owner sees a difference: no
- Size: small
- Theme: patch-on-patch

### webstage3-07 — The case box's geometry lives in CSS as number copies of `boxOf`
- Where: apps/web/src/stage/stage.css:145,160,162,244,250,264; apps/web/src/stage/studio.css:18,24,25,38-39
- Today: `--box-k: calc(var(--ratio) - 0.06)`, `- 8px`, `+ 6px`, `var(--plate-h, 25px)`, `0.12`, `0.06`, `0.44`, `0.95`, `0.1` repeat the arithmetic of ./caseBox.ts `boxOf` (stage.css:144 and 158 say so). `--cw: calc(var(--stand-w) - 8px)` is written in two files (stage.css:244, studio.css:18). Change one side and the plan and the picture disagree.
- Simpler: let the plan write the box numbers it already computes (`--cw`, `--box-h`, `--stand-h`) as variables, so CSS only reads them.
- Owner sees a difference: no
- Size: medium
- Theme: magic-numbers

### webstage3-08 — The lid's transform is written in CSS and again in TypeScript
- Where: apps/web/src/stage/travel.ts:113 (`closeLid`); apps/web/src/stage/stage.css:272
- Today: `translateZ(calc(var(--cd) / -2)) rotateX(calc(90deg + <deg>))` appears in both; travel.ts also holds the fallback `105deg` (`--lid-open-deg`) and `LID_SHUT_SHARE = 0.4`, `TRAIL_DOTS = 6`, `0.045` trail delay as local numbers; the stage.css comment (267-270) says caseReach.ts also reads the same numbers.
- Simpler: one CSS custom property for the lid transform (`--lid-transform`) that the row rule and the animation both use.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### webstage3-09 — The stage negotiates room with the kit's chat strip (known item, confirmed)
- Where: apps/web/src/stage/stageMarks.ts:41-47 (`giveChat` writes the kit's `--sk-dock-strip-height` on `.shell`); apps/web/src/stage/useArenaLayout.ts:143-157,186-197,244-256 (`planWithChat`, `stripGives`, `give`)
- Today: the game reads the strip's size (`stripGives(el)`), plans, and writes a lower strip height into the kit's own variable on the kit's `.shell` element; it gives it back on unmount (245-251). The game reaches into a kit element by class name and variable.
- Simpler: for the kit: a documented way for a game to say "my screen wants N px, the strip may go that low" (or a minimum-room contract), so the game does not write the kit's variable. No workaround planned.
- Owner sees a difference: no
- Size: medium
- Theme: for-the-kit

### webstage3-10 — Phone front-layer room is two estimated heights
- Where: apps/web/src/stage/useArenaLayout.ts:39-42,118
- Today: `PHONE_EXTRAS = 150 + 96` estimates the label+meaning (about 150 px) and the owner's badge (about 96 px) in px, and line 118 uses `(free - PHONE_EXTRAS) / 1.25` (another unnamed 1.25). These are guesses of CSS heights that scale with font and fit; confirmed as known item. The phone gets the front width from a formula, the PC from the plan (`plan.front`).
- Simpler: measure the front layer's height (or let CSS size the front case from the room left with `min()`), and drop the two estimates.
- Owner sees a difference: no (if the measure equals today's estimate); possibly small shifts at odd font sizes.
- Size: medium
- Theme: magic-numbers

### webstage3-11 — A plate room with no blocks: `blocks: []` hard-coded
- Where: apps/web/src/stage/useArenaLayout.ts:102
- Today: `laid()` builds `room = { width, height, blocks: [] }` for every plan, so the plates' `Room.blocks` (plates.ts:63, rowsShift.ts:141, `Block` in spots.ts:18) is always empty at the only place that creates a room here.
- Simpler: if no other caller fills `blocks`, remove the field and the code that tests it (check plates.ts/rowsShift.ts, other parts); if one does, use it here.
- Owner sees a difference: no
- Size: small
- Theme: dead-code

### webstage3-12 — Sound: start-up written twice and a side effect inside a state updater
- Where: apps/web/src/stage/sound.ts:174-188,190-200
- Today: `toggle` runs `new Synth()` + `start()` and writes localStorage inside the `setOn(was => ...)` updater (an updater should be pure; React may call it twice in development), and the "remembered on starts at the first tap" effect repeats `synth.current ??= new Synth(); synth.current.start()`.
- Simpler: one `ensureSynth()` helper; compute `next` from the current `on`, set state, then do the side effects outside the updater.
- Owner sees a difference: no
- Size: small
- Theme: patch-on-patch

### webstage3-13 — Sound cues carry timing numbers that belong to the show's motion
- Where: apps/web/src/stage/sound.ts:132-137 (drumroll 16 x 0.05 s "0.8 s at the default motion"), 124-157 (all cue times, levels, pitches); header lines 6-14
- Today: the drum-roll is a fixed 0.8 s while the case's flight is the show's `travelMs` times a per-case factor 0.65-1.35 (variety.ts); the comment admits it is only right "at the default motion". The header line 10 is a 120-character run-on that names ./reveal.ts, and the cue table has about 40 literals without names.
- Simpler: derive the drum-roll hits from `presentation` travel time (hits = travelMs / 50) or state in the setting's description that the roll is fixed; name the few levels.
- Owner sees a difference: yes (the roll would fit slower/faster travel settings).
- Size: small
- Theme: magic-numbers

### webstage3-14 — CSS comments tell ticket history, not the rule
- Where: apps/web/src/stage/stage.css:51-55,70-72,96-99,141-143,157-158,240-242; apps/web/src/stage/stageParts.css:15-16,100-101,199-200,279-282
- Today: many comments narrate a past bug ("a minimum of 22 rem made it 38 px taller ... 14 rem was 12 px too much", "at 32 px root font it was 377 px on a 326 px row", "with kit v0.60.4 ... still found 'front badge' outside the stage"). Several name pixel counts and a kit version that are certainly out of date; the current rule is hard to read in them (for example `min-height: 12.5rem` says "22 rem ... 14 rem" before the value).
- Simpler: state the current rule in one line each; keep the ticket id only.
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

### webstage3-15 — Stage props passed through a type-built `Floor` and a `{...{ ... }}` spread
- Where: apps/web/src/stage/Stage.tsx:196-216,278-285; also Stage.tsx:141-143
- Today: `Floor`'s props are `Parameters<typeof Arena>[0] & Omit<Parameters<typeof Middle>[0], 'show'|'returning'> & {dimmed}`, passed with an inline object spread plus five more props, and then split again with `...middle` into `Middle`. `seen` is in the props only to travel to `Middle`. `useStageFit` (141-143) is a one-line wrapper around the kit's `useFitScale` with a joined string key. The `Stage` header (7-22) is one 16-line sentence list.
- Simpler: an explicit `FloorProps` interface or fewer props (let `Middle` read `seen` from the show it already gets), and call `useFitScale` in `Stage` directly.
- Owner sees a difference: no
- Size: small
- Theme: patch-on-patch

### webstage3-16 — `spots.ts` names its gaps as shared, only the phone uses them
- Where: apps/web/src/stage/spots.ts:1-9,32-34
- Today: the header says "the gaps between boxes" are shared by every stage plan; `GAP_X`/`GAP_Y` are imported only by phonePlan.ts:14. (Stated from a grep, spots.ts itself is clean.)
- Simpler: move the two constants to phonePlan.ts; fix the header.
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

### webstage3-17 — Two confirm rows for the same job: End show and Take over
- Where: apps/web/src/stage/TakeOver.tsx:51-89 (+ moments.css:203-235 `.takeover-*`); apps/web/src/stage/stageParts.css:186-212 (`.direction-confirm*`, EndShow.tsx)
- Today: "asking, then Yes/No" is built twice: `TakeOver` with `takeover-confirm` / `takeover-question`, and `EndShow` with `direction-confirm` / `direction-confirm-text`, each with its own CSS and its own group role and busy handling. (EndShow.tsx belongs to another part; the shared shape is read from its class names and from showRules.test.tsx:41-52.)
- Simpler: one `Confirm` component (question, yes label, no label, busy) used by both.
- Owner sees a difference: no
- Size: medium
- Theme: two-mechanisms

### webstage3-18 — File names do not match contents; the live PC set depends on the dead backdrop's file
- Where: apps/web/src/stage/studio.css:1-12 (holds case stand, plate, golden trail, no studio); apps/web/src/stage/studioSet.css:13-25 (holds `--set-screen-glow`, `--set-screen-halo`, `--set-emblem`, used by `.sg-screen`/`.sg-emblem` in stageSet.css:97-108)
- Today: the "studio" file styles the case stand and the owner plate; the "studioSet" file, whose component is the phone's old backdrop (webstage3-01/02), carries the variables the PC set needs. Removing the old backdrop would break the new one unless these three variables are moved.
- Simpler: move the case stand/plate/trail rules to a case-named file; move the `--set-*` variables to stageSet.css.
- Owner sees a difference: no
- Size: small
- Theme: patch-on-patch

### webstage3-19 — TakeOver test re-declares the test players
- Where: apps/web/src/stage/TakeOver.test.tsx:17-28
- Today: local `MIA`, `NOAH` (admin) and `organiserView()` while ../testing/views.ts exports `MIA`, `NOAH` (ids `mod-1`, `mod-2`) and `organiserOf` (used by Stage.test.tsx, useAutoSteps.test.tsx). Two sets of players with different ids in one stage folder.
- Simpler: use views.ts players; add an admin variant there if the admin case needs one.
- Owner sees a difference: no
- Size: small
- Theme: test-complexity

### webstage3-20 — The prize row fits itself (known item, confirmed): a second fit next to the kit's `usePinFit`
- Where: apps/web/src/stage/usePlaqueFit.ts:26-195 (whole file), especially 94-107 (`columns`), 122-131 (`capLines`), 144-195
- Today: 195 lines of measuring in the game: balanced column count (`--cols`), line cap via `offsetTop`, `data-short` per plaque, "more" chevrons, `--plaques-h`, `keepLow`; it takes only the pin answer from the kit (`pin.room`, `pin.pinned`, `pin.height`) and has its own ResizeObserver + next-frame loop. It also writes `max-height` and `--plaques-h` onto elements by DOM queries (`closest('.stage-screen')`).
- Simpler: for the kit: a "balanced chip row" fit (columns that fit at a least width, line cap, short mode, overflow marks) as a kit part, next to `usePinFit`. No workaround planned.
- Owner sees a difference: no
- Size: large
- Theme: for-the-kit

### webstage3-21 — usePlaqueFit: unnamed em/px numbers copied from plaques.css
- Where: apps/web/src/stage/usePlaqueFit.ts:32-43
- Today: `HEAD_GAP = 4`, `LEAST_EM = 5.4`, `PHONE_EM = 7`, `WIDE_EM = 10`, `LOW_SHARE = 0.25`, `PHONE_FRAME = 12` each repeat a CSS value ("./plaques.css `.plaque-head`", "body's border and padding"); `columns` has three branches (phone / PC / `phoneEm` argument) for one count.
- Simpler: read gap and padding from `getComputedStyle` of the plaque (as `aroundName` in useStandingPlates.ts:41-53 does) and keep only the em shares as named design values in one table.
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

### webstage3-22 — The view and the strip mark are read from `<html>` by hand
- Where: apps/web/src/stage/usePlaqueFit.ts:46,97,112,123,156 (`root().dataset['skView']`), 124 (`hasAttribute('data-sk-low-strip')`)
- Today: five reads of `data-sk-view` and one of `data-sk-low-strip` from `document.documentElement`, where useArenaLayout.ts:237 asks the kit through `useDockView()` for the same fact.
- Simpler: take `useDockView()` once in the hook (pass `phone` in) and compare in the effect's dependencies, so a change of view re-fits without relying on the next resize.
- Owner sees a difference: no
- Size: small
- Theme: two-mechanisms

### webstage3-23 — Plate levels are worked out in three places, and a re-plan is fed back through state
- Where: apps/web/src/stage/useStandingPlates.ts:79-80,88-111,130-134; apps/web/src/stage/useArenaLayout.ts:121 (`plateLevels`), 104-107 (`ground`)
- Today: the plan plans levels (`plateLevels`, `PHONE_LEVELS + extra`), the hook then recomputes levels from the measured plates (`standLevels`), and `platesFor` places them; when a plate finds no level, `onShort` -> `setCrowded` -> `extra = 1` -> the whole arena plan is made again (`useArenaLayout`'s `extra` key, 257). The layout effect (90-94) runs on every render, measures the DOM and compares by `JSON.stringify` (79-80) to decide whether to set state. Plan, measure, plan again, place: patch-on-patch. (plateStand.ts, plates.ts, plateLevels.ts belong to other parts.)
- Simpler: measure the plate widths first (they depend only on names), then plan once with the right level count; no feedback through `crowded` and no stringified compare.
- Owner sees a difference: no
- Size: large
- Theme: patch-on-patch

### webstage3-24 — variety: factor bounds repeated as literals in comments and test
- Where: apps/web/src/stage/variety.ts:10,48-56; apps/web/src/stage/variety.test.ts:4,44-48
- Today: `FLIGHT_FACTOR_MIN` is private, `FLIGHT_FACTOR_MAX` exported; "0.65 to 1.35" is written in the header, two doc comments and the test (`0.65`, `1.35`, mean `0.9`/`1.1`); `% 1000 / 999` is an unnamed resolution. The FNV-1a hash is the second such hash in the family (the kit has a private one in src/figureRandom.ts:61, not exported), so nothing to reuse yet.
- Simpler: export both bounds and let the test import them; name the 1000 steps.
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

## Confirmed/corrected known items
- Stage negotiates room with the kit's chat strip: confirmed in stageMarks.ts:41-47 (`giveChat` writes `--sk-dock-strip-height` on `.shell`) and useArenaLayout.ts:143-157, 245-256 (`planWithChat`, `stripGives`, `give`); arenaReading.ts and chatRoom.ts are other parts.
- PHONE_EXTRAS = 150 + 96: confirmed at useArenaLayout.ts:42; used at line 118 together with an unnamed `/ 1.25`; both are estimates, not measures.
- usePlaqueFit fits the prize row itself next to the kit's usePinFit: confirmed (usePlaqueFit.ts:144-195 takes only `PinFit`'s `room`, `pinned`, `height`; the rest of the 195 lines is the game's own fit).
- Page base styles, data-sk-fit-floor in shell.css, account code, ops: not in this part's files.

## Completeness
I read 26 of 26 files whole.
