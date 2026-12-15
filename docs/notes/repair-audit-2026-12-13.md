# Repair audit, 2026-12-06 to 2026-12-13 (SC-N60)

Investigation only; no code changed. Head examined: `3639cdc` on `kit/v0.44-adoption`
(1.2.0-rc.56, kit v0.62.0). File and line numbers are those of that head.

## Method and limits

- History: the 145 commits of the first-parent line since 2026-12-06, base `4e67f9b`. A line's rewrite
  count and the commit that last wrote it were followed through every diff. Documents, lockfile,
  `package.json`, images and `.claude` are left out.
- `master` did move at the start of the period: PRs #12, #13 (12-06/07), #10, #16, #17 (12-07),
  merged back by `6d34962`, and #21 (`7932596`, 12-08), which is on `master` only. The period's work
  is on this branch.
- Patch marks: searches and reading in `apps/web/src`, where all of the period's layout work is.
- No browser run, no test run, no played match. A cause or effect that only a run could show is
  marked **not proven**.
- A rewritten line is not by itself a repair. Much of the churn is one owner decision replacing the
  design before it (D125 to D136, D143 to D145).

## Counts per kind

| Kind                                                                                      |                                Count |
| ----------------------------------------------------------------------------------------- | -----------------------------------: |
| Files touched by three or more commits                                                    |                                   67 |
| Files with line ranges rewritten three or more times (38 in apps, packages, e2e)          |                                   41 |
| Such line ranges                                                                          |                                  181 |
| Pairs "a later commit rewrote lines of an earlier one" (all files)                        |             303, in 81 later commits |
| Named reversals: a commit takes back what an earlier one did (below)                      |                                   11 |
| `!important`                                                                              |                                    0 |
| Comments saying workaround, temporary, hack, override, mirror, until the kit, TODO, FIXME |                                    0 |
| Media or container queries on a pixel size; CSS for one role                              |                                    0 |
| Rules that take back an earlier rule for the same element                                 |                            11 places |
| Of them, selectors that exist only to undo                                                |         3 (one of them does nothing) |
| Fixed size values for one window, case count or piece of content                          |                             6 places |
| Old code left after a new approach                                                        |                 1 (`--shell-height`) |
| Stale or overstated comments                                                              |                                    2 |
| Two mechanisms for one job                                                                | 4 proven, 1 not proven, 1 deliberate |
| `overflow-wrap: break-word` written separately / `anywhere` left                          |                         8 places / 1 |

### Named reversals

| Later     | Earlier              | What was taken back                                                   |
| --------- | -------------------- | --------------------------------------------------------------------- |
| `b2b9241` | `cb60a1d`, `9321027` | both fits' `grow: false` removed in the kit v0.60.1 migration         |
| `d72b91d` | `b2b9241`            | the stage's `grow: false` put back (D145)                             |
| `9318a65` | `addb05f`            | the badge's wrap everywhere, now docked screen only                   |
| `41e9cdb` | `422b120`            | the badge name's `cqh` scale, back to the title token                 |
| `e7556eb` | `49f3697`            | the dev ways "part" and "above"                                       |
| `823118a` | D120's code          | the planning cap at 30 cases                                          |
| `310a5f5` | `299a706`            | the prize row's height in the stage's fit signature (it looped)       |
| `c0146b0` | `ee3e483`, `41e9cdb` | `overflow-wrap: anywhere`, now `break-word`                           |
| `7f564a6` | `ee3e483`            | two of the phone rules (fade only)                                    |
| `a447025` | `48caa4c` and after  | the start card's content height                                       |
| `0f6fb43` | `71c82a1`            | the lobby's own strip formula, now the kit's strip tokens (D141 note) |

`91590de` also replaced `ac764b4`'s own sweep parts with the kit's; that is an adoption, not a repair.

## What SC-N61 did with the places (2026-12-13, 1.2.0-rc.57 on `kit/v0.44-adoption`)

| Place                | Mark | What                                                                                                                                                                                                            |
| -------------------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Start page room    | done | One template states each row's least height; "All shows" counts its two rows from the rows (`pending/useLeastRows.ts`, kit finding c, BACKLOG 126). Without a board the column stays flex (the 8:1 shrink)      |
| 2 Stage height       | kit  | Not rebuilt (kit finding a). Only the 120 px stands once now (`CHAT_FULL`)                                                                                                                                      |
| 3 Prize plaques      | done | The script sets `data-short` on a phone too; the second rule is gone. The `free` flag stays                                                                                                                     |
| 4 Phone layout       | done | The PC placement is marked `[data-sk-view='desktop']`; the take-back and dead rules are gone. The two kept phone rules stay: no evidence that they are unneeded                                                 |
| 5 Owner badge        | kept | The second figure size rule stays: the track's percentage did not hold the kit figure's picture (`a95f151`), and its removal is not proven without a visible change                                             |
| 6 Size observers     | done | One next-frame helper; the plaque observer writes on the next frame. The header height is gone with `useShellHeight`. Not proven and untouched: the source of the loop notices, `--tag-medal` written in a read |
| 7 Result page        | done | The reveal builds its own row from the artifact's parts; the overrides are gone. The owner line's order stays (the page's own element)                                                                          |
| 8 Words that break   | done | One base rule; the game's `anywhere` is gone. The kit's two stay (`.sk-result`, the header chip)                                                                                                                |
| 9 Planner and oracle | kept | Frozen (K169), as proposed                                                                                                                                                                                      |
| 10 Leftovers         | done | Dead and double rules, the stale comments and the old `--shell-height` code are deleted                                                                                                                         |

## What SC-N62 did with the places (2026-12-14, 1.2.0-rc.58, kit v0.63.0)

- Place 2, stage height: the strip's gift is read from the kit (`dockStripHeight`, `stage/arenaReading.ts`);
  `giveChat` writes or removes the property alone, `data-chat-give` is gone.
- Place 3, prize plaques: the full state's line is a row, a winner's name gives way past its first ten
  characters (D155); that is the plaques' stop point (D156).
- Place 5, owner badge: the second figure size rule stays, as before; kit v0.63.0 changes nothing for it, and its
  removal is still not proven without a visible change. The medal has its stop point (D156).
- Place 6, size observers: `--tag-medal` is still written while the screen is read, because the tag is measured at
  it. The read runs in the stage's next-frame pass or its first layout effect, not inside a resize delivery, so
  the write is no cause of a loop notice; the notices are counted in the played run.
- Places 1, 4, 7 to 10: unchanged.

## What SC-N63 did with the places (2026-12-14, `kit/v0.44-adoption`, kit v0.63.0)

Removal checks on the demo show: each rule deleted in the page and the same state measured with and without it.

- Place 4, phone rules: **both stay, proven needed.** Without the one-line ceremony rows, "See the result" drops
  below the box's foot at 320x568 (y 423 against 360). Without the centre rules the open case and its two plates
  stand side by side and break apart, and "More below" appears (390x844).
- Place 5, owner badge: **the second figure size rule is deleted** (`8a9b8a0`). The medal cell's grid track holds
  the kit figure by itself: 31x42 in a 42x42 cell at 1920x1200 and 1280x630, 24x32 in 32x32 at 390x844 and
  320x568, the same with and without the rule. The medal's size is now the name plate's height, in CSS alone
  (`9ffcc1c`).
- Place 6, size observers: `--tag-medal` is gone (`9ffcc1c`), so the screen read writes nothing for the tag.
  Still not proven: the source of the loop notices.

## The places, in the order the owner meets them

Order: what the owner sees first (start page, then the stage, then what follows), then size.

### 1. Start page: the lobby's room

- Fault: with many players or cases the start page scrolled as a page, or the card or board was squeezed.
- Chain: `0606693` → `299a706` → `b40b19e` → `48caa4c` → `b9dbd20` → `a447025` → `cb1f251` → `71c82a1`
  (D141) → `8aa805d` → `0f6fb43` → `7bec154` → `ef34443` (D147).
- Now: `apps/web/src/shell/shell.css:160-276`. `:213-216` flex and min-height, undone for the scrolling
  card at `:220-223`; `:244-246` `contain: size`, undone at `:249-255`. Row height estimated in CSS,
  `--lobby-row: 3.5rem` (`:175`), one to three rows told apart by `:has()` (`:190-196`).
- Cause: three boxes (card, lobby, board) share one window height, each with its own "at least" and
  "may shrink", written one window at a time.
- One solution: one grid template that states the three rows' least and most heights once, with the
  lobby's least height taken from the kit's measured rows, not from `3.5rem`.
- Risk: high for the owner's windows; `lobbyRoom` and the start screen's fit test hold the numbers,
  the looks at 150 % would be needed again.
- Not proven: whether the CSS row estimate and the kit's `wholeRows` still disagree anywhere.

### 2. Stage: its height (strip, screen, cases)

- Fault: the stage did not have the height its cases need above the docked chat.
- Chain: `cb60a1d` (D134: strip 120 px, `grow: false`) → `84e4128` (D135: the studio screen yields) →
  `0629668` (float edge) → `9dfaa8f` (D143, D144: strip, then screen give way) → `b2b9241` had removed
  `grow: false` → `d72b91d` (D145: back) → `1d4efbd` → `0a36cfa` (re-plan on the next frame, to stop
  the loop notices).
- Now: `shell.css:142-144` (`--sk-dock-strip-height: 120px`); `stage/chatRoom.ts:17-18` (`CHAT_FULL` 120,
  `CHAT_LEAST` 100: the 120 stands twice); `stage/stageMarks.ts:29-44` (the script writes the strip
  variable back); `stage/useArenaLayout.ts:97-100` (the arena height is what is measured minus what the
  chat gave), `:261` give, `:293` take back; steps in `stage/rowsSearch.ts:72` on; `Stage.tsx` about
  `:150-162` (`useStageFit`).
- Cause: the planner needs a height that its own answer changes (the strip gives way because of the plan),
  so it is corrected by arithmetic and by a delayed second look.
- One solution: one owner of the strip height that the planner asks before planning: "you may have
  between 100 and 120", set once per plan. Best as a kit part (kit finding a).
- Risk: high. This is the heart of the stage; loop notices return easily.
- Not proven: the source of the two "ResizeObserver loop" notices in the played match of `3639cdc`
  (BACKLOG 116).

### 3. Stage: the prize plaques' row

- Fault: plaques cut, too small, or the pinned row covering the cases at large fonts.
- Chain: `61228ac` (slim row) → `1659772` (phone) → `41e9cdb` → `310a5f5` → `c0146b0` (D142) → `5a9a173`.
- Now: `stage/usePlaqueFit.ts:98-101` (a row of half the screen or more sets `data-plaques="free"`),
  undone pinning at `plaques.css:197-201` against `:188-195`. **Short plaque twice:**
  `plaques.css:153-164` (by `data-short`) and `:258-267` (phone, always).
- Cause: "short" is decided in two places, the script's measure and the phone's mark.
- One solution: the script sets `data-short` on a phone too; delete `:258-267`. The `free` flag has its
  own cause (320x568 at 32 px: the stage area is 93 to 125 px) and stays until that room grows.
- Risk: low for the short state; the phone plaque spec covers it.

### 4. Stage on a phone: the layout rules

- Fault: ceremony and centre content did not fit a phone, or lay under the scroll fade.
- Chain: `ee3e483` → `7f564a6` (two fade-only rules removed) → `f202bc7` → `8aa805d` (two kept after the
  removal check).
- Now: the two kept rules are `moments.css:291-298` (one-line ceremony rows) and `stageParts.css:275-286`
  (centre side by side). Around them, rules that take back the PC placement: `moments.css:265-280`,
  `:284-289`, `stageParts.css:236-241`, `:260-273`. **Dead:** `moments.css:274-275`
  `max-height: none; overflow-y: visible` on phone `.opening`; the base rule (`:54-75`) has neither since
  `dcc4cc1`.
- Cause: the PC placement is written unmarked and the phone takes it back.
- One solution: mark the PC placement with `[data-sk-view='desktop']`, so the phone has nothing to undo.
- Risk: low to medium; CSS order has bitten here once (`165a617`).
- Not proven: that the two kept rules are still needed with v0.62.0 (measured with an older kit).

### 5. Stage: the owner's badge

- Fault: name cut, medal or figure overlapping the cases, unreadable at large fonts.
- Chain: `bc410f6` → `addb05f` → `9318a65` → `165a617` → `422b120` → `41e9cdb` → `95a1e7a` → `24ebb52`,
  `a95f151` → `d87fd8a` → `5fb938d` → `1639756` → `90b378c` → `9e30e3a` → `04aea9a` → `a542a0d` →
  `b2b9241`. The longest chain of the period: `ownerBadge.css` in 21 commits, `:176-189` six times.
- Now: `stage/ownerBadge.css:42-61` phone rules over the base `:19-35`; the figure's size held twice,
  `:123-132` (grid track) and `:134-139` (`.badge-figure > .player-figure`); size from `stage/ownerTag.ts`.
- Cause: the badge's size was set by CSS first and by the planner (`--tag-scale`, D131) later; most of the
  chain is the hand-over and changing designs.
- One solution: the planner gives one box; the badge fills it, one size for the figure.
- Risk: medium; the all-sizes test holds the tag to the template.
- Not proven: that the second figure rule can go. The medal has no stop point (BACKLOG 124).

### 6. Size observers and the header height

- Fault: resize loops, and values that lag one step.
- Now: `stage/usePlaqueFit.ts:112-118` fits inside the ResizeObserver callback and writes styles on
  `.stage-screen` (`:102-107`), which `useArenaLayout.ts:286-287` watches with a MutationObserver.
  `useArenaLayout.ts:276-283` waits with `lib/nextFrame.ts`; `shell/useShellHeight.ts:24-35` has its own
  copy of the same wait. `--shell-height` (default `shell.css:16`, 64 px) is read only by
  `moments.css:26`. Comments `shell.css:9` and `useShellHeight.ts:5-11` say the stage screens subtract it.
  `useArenaLayout.ts:106-107` writes `--tag-medal` inside its read function.
- Cause: each part measures and writes on its own; `1d4efbd` and `0a36cfa` delayed one reader, not the
  writers.
- One solution: one measure-then-write step per frame for the stage (plaques first, arena second), and
  `useShellHeight` on `nextFrame`; drop it once the focus panel needs no header height (kit finding b,
  BACKLOG 112).
- Risk: medium; a loop notice depends on the order of window changes.
- Not proven: which writer causes the notices seen at registration (BACKLOG 116).

### 7. Result page

- Chain: `b01e7b1` → `6a6560c` → `ee3e483` → `04aea9a` (D136) → `c0146b0` → `110ab0f` (D148).
- Now: `screens/result.css:107-110` `display: contents` takes back the artifact component's own layout,
  `:112-119` overrides its name, `:52-57` reorders the owner line.
- Cause: the shared artifact component has one layout; the reveal wants another.
- One solution: give the component a row variant and delete the three overrides.
- Risk: low. The kit's fit is not used here (D148, kit finding f).

### 8. Words that break

- Chain: `ee3e483` (`anywhere` for phone plaques) → `41e9cdb` → `c0146b0` (D142: `break-word`) →
  `4f5d4f9` (`.focus-players`).
- Now: `break-word` in `result.css:118`, `shell.css:103`, `artifact.css:112`, `moments.css:49`,
  `plaques.css:142`, `:255`, `stageParts.css:19`, `:82`. One `anywhere` at `screens.css:241` (secret and
  recovery codes, from before the period).
- One solution: one base rule for running text, the eight copies removed.
- Risk: low, but `break-word` does not shrink a box's least width, so each place needs its look.
- Not proven: that `anywhere` for the codes is intended.

### 9. The planner and its test oracle

- Chain: D125 → D126 → D127 → D128 → D129 → D130 → D131 → D133 → D134 → D135 → D143/D144, each a commit
  or more in `rowsPlan.ts` (15), `plates.ts` (11), `caseBox.ts`, `frontBox.ts`, `rowsShift.ts`,
  `rowsShape.ts`, `rowsSearch.ts`.
- Cause: owner design changes, not repeated repair. No CSS per role, no branch per window found.
- Now: `e2e/stageTemplate.ts:20-36` repeats `rowsShape.ts`'s shares (0.045, 0.26, 0.30, 0.5, 0.08,
  0.44/0.64, 0.84/0.90, 1.7, 100), as a deliberate independent check. `front.css:41`, `:73` carry 230 px
  until the first measure; `useArenaLayout.ts:40` reserves 17 px for a scroll bar and `:44` guesses
  150 + 96 px for label and badge on a phone.
- One solution: none needed for the chain; freeze it (K169). Measure the two phone extras instead of
  guessing, when the file is next touched.
- Risk: the oracle must not import the planner's constants, or it proves nothing.

### 10. Leftovers to delete when next touched

`moments.css:274-275` (dead); `plaques.css:258-267` (double); the two comments about `--shell-height`;
`useShellHeight`'s own frame wait. Each is small; none shows on screen today.

### Smaller, seen and not ranked

`stageParts.css:190-203` hides the other controls while a direction is being confirmed (`:has()`,
SC-N49): an override by design. `moments.css:224-260` focus-panel variants (`a57cf7c`, 32 px).
`shell.css:143` and `:175` are the size values of places 1 and 2.

## Collected kit findings (candidates, for the kit's chat)

|     | Finding                                                                                       | Where it shows here |
| --- | --------------------------------------------------------------------------------------------- | ------------------- |
| a   | No way to let the docked strip give way: the game writes `--sk-dock-strip-height` from script | place 2             |
| b   | No published header height: the game measures it                                              | place 6             |
| c   | No "least rows" for a list box: the game computes it in CSS                                   | place 1             |
| d   | The strip and "More below" lie over a scroll box's foot at rest (D140)                        | place 4             |
| e   | Fit measure with a flexible part above a bar (BACKLOG 123)                                    | places 1, 2         |
| f   | A fitted result frame with a "more" part goes to the floor (D148)                             | place 7             |
| g   | ResizeObserver loop depending on the order of window changes (BACKLOG 116)                    | places 2, 6         |

Related BACKLOG rows: 103, 106, 108, 112, 113, 115, 116, 120, 122, 123, 124, 125.

## Appendix: the history

### A.1 Files and line ranges rewritten three or more times

Line numbers are those of the head. `x7` = the most often rewritten line of the range was rewritten 7 times.

| File                            | Commits | Ranges                                                                                                                                                                        |
| ------------------------------- | ------: | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| web:stage/ownerBadge.css        |      21 | 6-12 x4, 21-24 x3, 32 x3, 38-56 x3, 87-88 x3, 103 x3, 119 x3, 130-131 x3, 157 x4, 166 x3, 176-189 x6, 195 x3                                                                  |
| web:stage/stageParts.css        |      18 | 157-158 x3, 223-226 x3, 259-273 x3                                                                                                                                            |
| web:stage/useArenaLayout.ts     |      18 | 9-20 x7, 35-37 x4, 110-124 x5, 135 x3, 142-160 x7, 173-175 x8, 183-207 x6, 212-223 x7, 258-259 x5, 267-268 x5, 274-278 x3                                                     |
| web:stage/rowsPlan.test.ts      |      17 | 3-14 x7, 19-49 x6, 69-70 x4, 90-96 x4, 113-116 x3, 177 x6, 185-201 x5, 211 x7, 216-234 x7, 244 x4, 261-264 x7, 284-302 x4, 309-319 x4, 324-331 x4, 336 x3, 360 x3, 365-377 x3 |
| web:stage/stage.css             |      17 | 144-146 x3, 164-165 x3, 221-222 x3                                                                                                                                            |
| web:stage/Stage.tsx             |      16 | 28 x5, 151-157 x3, 178-188 x4, 281 x3                                                                                                                                         |
| web:shell/shell.css             |      15 | 168-197 x4, 211-214 x3, 230 x3                                                                                                                                                |
| web:stage/rowsPlan.ts           |      15 | 3-44 x11, 55 x4, 63-64 x3, 82-83 x5, 88-90 x6, 109-119 x5, 136-161 x9, 166-193 x6, 232-267 x8, 272-287 x7                                                                     |
| web:stage/plaques.css           |      11 | 12-13 x4, 142 x3, 187-191 x4, 205-206 x3, 211-217 x3, 227-235 x4, 256-266 x3                                                                                                  |
| web:stage/plates.ts             |      11 | 5-27 x7, 61 x3, 97-111 x3, 117-138 x3, 155-200 x7, 205-207 x4, 218-231 x7, 251-255 x5                                                                                         |
| e2e/stageSizes.spec.ts          |      11 | 16-25 x6, 205 x3, 210 x4, 217 x3, 229-230 x3, 238-252 x5                                                                                                                      |
| web:stage/caseBox.ts            |      10 | 8-12 x5, 36 x3                                                                                                                                                                |
| e2e/stageGeometry.ts            |      10 | 3-5 x3, 11-14 x4, 31-32 x4, 78-90 x4, 96-100 x4, 186-195 x4, 203-204 x4, 213-224 x6, 230-244 x4, 260-261 x4                                                                   |
| web:stage/frontBox.ts           |       9 | 8-11 x3, 35-43 x3, 60 x3, 83 x3, 97-109 x3, 126-131 x3                                                                                                                        |
| web:stage/rowsSearch.ts         |       8 | 6-12 x5, 17-18 x3, 37-39 x3, 64 x3, 72-100 x5, 105-109 x3                                                                                                                     |
| web:stage/rowsShape.ts          |       8 | 4-17 x6, 39 x3, 66-79 x3, 112-118 x4, 124-128 x3, 133-135 x4, 140 x3                                                                                                          |
| web:stage/rowsShift.ts          |       8 | 3-20 x4, 25-29 x4, 44-52 x6, 72 x3, 79-114 x6, 125-150 x6, 163-183 x5, 188-206 x3                                                                                             |
| web:stage/usePlaqueFit.ts       |       8 | 7-14 x4, 67 x3, 72-73 x3, 83 x3                                                                                                                                               |
| e2e/playwright.config.ts        |       8 | 22-24 x3, 120 x6                                                                                                                                                              |
| e2e/review.spec.ts              |       8 | 8-17 x3, 48 x3, 239-240 x3, 266 x3, 276 x4                                                                                                                                    |
| e2e/stageTemplate.ts            |       8 | 4-7 x4, 14 x3, 20-24 x3, 47-58 x4, 79-83 x4, 90-133 x4, 193 x3                                                                                                                |
| web:board/RegistrationBoard.tsx |       7 | 184 x3                                                                                                                                                                        |
| web:stage/CaseToken.tsx         |       7 | 144 x3                                                                                                                                                                        |
| web:stage/OwnerBadge.tsx        |       7 | 10-13 x6, 72-77 x3                                                                                                                                                            |
| web:stage/phonePlan.ts          |       7 | 15-16 x4, 68-73 x5, 81 x3                                                                                                                                                     |
| web:stage/plates.test.ts        |       7 | 3-7 x4, 12-21 x5, 30-35 x4, 104 x3, 132-135 x3                                                                                                                                |
| web:stage/rowsRoom.ts           |       7 | 9-14 x3, 36-40 x4                                                                                                                                                             |
| e2e/compare.spec.ts             |       7 | 12-19 x4                                                                                                                                                                      |
| web:screens/screens.css         |       6 | 54 x3                                                                                                                                                                         |
| web:stage/CentreStage.tsx       |       6 | 99-102 x3                                                                                                                                                                     |
| web:stage/OwnerBadge.test.tsx   |       6 | 5-6 x3, 62-64 x3, 77 x3                                                                                                                                                       |
| web:stage/Plaques.tsx           |       6 | 11-13 x3, 21 x3, 97-99 x3, 150 x3                                                                                                                                             |
| web:stage/StageSet.tsx          |       6 | 19 x3, 107 x3, 135 x3                                                                                                                                                         |
| .github/workflows/browsers.yml  |       5 | 74-78 x3                                                                                                                                                                      |
| .github/workflows/ci.yml        |       5 | 51 x3                                                                                                                                                                         |
| web:screens/Lobby.tsx           |       5 | 58 x3                                                                                                                                                                         |
| .github/workflows/sweep.yml     |       4 | 4 x3, 10-12 x3, 22 x4, 106-107 x3                                                                                                                                             |
| web:stage/arenaStyle.ts         |       3 | 6 x3                                                                                                                                                                          |
| web:stage/caseReach.test.ts     |       3 | 13 x3                                                                                                                                                                         |
| web:stage/ownerTag.ts           |       3 | 3-8 x3, 26-27 x3, 33-34 x3                                                                                                                                                    |
| web:stage/phonePlan.test.ts     |       3 | 3-6 x3                                                                                                                                                                        |

### A.2 Every commit that rewrote lines of an earlier commit of the period

Counted by replaced or deleted lines, tests and CI files included. `later <- earlier (lines)`.
A rewrite is not by itself a repair: much of it is the next owner decision replacing the last design.

- **438e7c5** (12-07, SC-N35 piece 1: the sweep workflow in three parts, as on master (PR #12)) <- b3ec90d (19)
- **add0689** (12-07, SC-N35: the sweep workflow names each part's blob, as on master (PR #13)) <- 438e7c5 (1)
- **91590de** (12-07, SC-N37 piece 3: the sweep in parts by the kit (v0.56.0 counts screens over all sweep ca...) <- ac764b4 (89), 438e7c5 (5), add0689 (4)
- **484195a** (12-07, SC-N38 pieces 1-3: the stage of design D5/D6 (D125). A raised lower level reaching back...) <- f35baff (5), 0d7d10a (2), b5960b5 (1), 24883a6 (1)
- **cb2065f** (12-07, SC-N38 piece 5: the plates keep ten characters. The badge's classes are badge-* (its .o...) <- bc410f6 (16)
- **addb05f** (12-07, SC-N38 piece 7: the sweep's finding fixed. The owner's badge plate no longer shrinks be...) <- bc410f6 (1)
- **9318a65** (12-07, SC-N38 piece 7: the badge wraps only in the docked screen. On the PC the medal and the...) <- addb05f (3)
- **165a617** (12-07, SC-N38 piece 7: the badge's phone rules in ownerBadge.css. At phone widths the badge ke...) <- 9318a65 (7), bc410f6 (5)
- **a46bd58** (12-07, SC-N38 piece 7: the checks recorded. The sweep on GitHub green on 165a617 (47826286503)...) <- bc410f6 (1)
- **e7bcea4** (12-07, SC-N39 piece 1: the planner and the set of design F (D126). One composition for every P...) <- 484195a (578), b5960b5 (4), 24883a6 (1), 0d7d10a (1)
- **1659772** (12-07, SC-N39 piece 3: the phone of design F (D126, D118). Rows of five cases on straight shel...) <- 484195a (17), e7bcea4 (2), 165a617 (2), bc410f6 (1), 61228ac (1)
- **422b120** (12-07, SC-N39 piece 4: the owner's badge keeps to the band under the front row. On a PC the st...) <- bc410f6 (4)
- **bf6a46d** (12-07, SC-N39 piece 5: the case maximum is 36 (CASES_RANGE.max, D126). Measured with the plan'...) <- e7bcea4 (6), 1659772 (2), 61228ac (1)
- **2e6606a** (12-07, SC-N39 piece 6: 1.2.0-rc.37; the docs of design F. CONCEPT 1.29 (§3.1 the most cases 36...) <- 484195a (1), e7bcea4 (1)
- **41e9cdb** (12-07, SC-N39 piece 6: the sweep's findings fixed (run 47897525504). The plaque buttons were u...) <- bf6a46d (12), 61228ac (6), 422b120 (5)
- **781c2ca** (12-08, SC-N40 piece 1: the meaning pill is no larger than the artifact's label (D127). One rul...) <- b5960b5 (3), 484195a (2)
- **270e844** (12-08, SC-N40 piece 2: fewer cases spread over the rows' full spans (D127). rowsPlan.ts keeps...) <- e7bcea4 (10)
- **e29f7e5** (12-08, SC-N40 piece 3: each owner plate stands right under its own case (D127).) <- e7bcea4 (76), 484195a (42), 1659772 (3), 270e844 (3)
- **437b1f7** (12-08, SC-N40 piece 4: the glide leaves its place with the first frame, there and back.) <- 484195a (1)
- **353c12d** (12-08, SC-N40 piece 5: a smoother glide, with transform and opacity only.) <- 864e501 (46), f35baff (16), 1659772 (1)
- **6ccdc58** (12-08, SC-N40 piece 6: 1.2.0-rc.38; the docs of D127.) <- e29f7e5 (1)
- **1f69dce** (12-08, SC-N41 pieces 1 and 2: opened lids clear of every case, staggered plates (D128).) <- e29f7e5 (167), e7bcea4 (99), 1659772 (33), 484195a (18), bf6a46d (5), 270e844 (5), 781c2ca (2), 165a617 (2)
- **aa027df** (12-08, SC-N41 piece 3: kit v0.57.0 (D128).) <- b96a94f (1)
- **b01e7b1** (12-08, SC-N41 piece 3b: the player figure (kit K153, D128).) <- bc410f6 (14), 61228ac (5)
- **cfe30a1** (12-08, SC-N42 piece 0: kit v0.57.1, the route clears and copies all ten identity headers (K154...) <- b01e7b1 (8), aa027df (1)
- **2c30b6e** (12-08, SC-N42 piece 1: half-open lids in the rows, the rows on the template's lines (D129).) <- 1f69dce (324), e29f7e5 (24), e7bcea4 (22), 484195a (5), 270e844 (2)
- **4c6082c** (12-08, SC-N42 piece 2: plates start right under their case; staggered neighbours one plate lin...) <- 1f69dce (7), e29f7e5 (3)
- **95a1e7a** (12-08, SC-N42 piece 3: the owner tag at the template's size, where the plan puts it (D129).) <- 41e9cdb (14), bc410f6 (10), 1f69dce (4), b01e7b1 (2), 54feb17 (1)
- **24ebb52** (12-08, SC-N42 piece 4: every view held to the template, no exemption; the tag's measure and fi...) <- 54feb17 (77)
- **a95f151** (12-08, SC-N42 piece 4: the owner figure held to its cell by length (D129).) <- 24ebb52 (5), 422b120 (2), 95a1e7a (2)
- **d87fd8a** (12-08, SC-N42 piece 5: the sweep's and the test's findings fixed (D129).) <- 437b1f7 (4), 1f69dce (4), 165a617 (1)
- **49f3697** (12-08, SC-N43 piece 1: two dev ways for the smaller PC sizes, "part" and "above"; the default...) <- 2c30b6e (90), 1f69dce (18), e7bcea4 (4), 484195a (3), e29f7e5 (1)
- **36b8371** (12-08, SC-N43 pieces 2 and 3: the all-sizes test looks at the dev ways locally.) <- 54feb17 (22), 24ebb52 (10)
- **e7556eb** (12-08, SC-N43 pieces 1 to 3: ajar lids in the rows, the rows part by what they need, one PC st...) <- 49f3697 (329), 36b8371 (96), 2c30b6e (59), 24ebb52 (17), 54feb17 (13), 484195a (1)
- **5fb938d** (12-08, SC-N44 pieces 1 to 3: the template's case rule, the front case on the floor, the tag sc...) <- 2c30b6e (179), 1f69dce (66), e7556eb (36), 95a1e7a (24), 49f3697 (22), bc410f6 (18), e7bcea4 (18), 484195a (15), 422b120 (7), 24ebb52 (2), cb2065f (1), a95f151 (1), 165a617 (1), 270e844 (1)
- **7cd1466** (12-08, SC-N44 piece 4: the ajar gap lit, "No prize" readable in dark, "End show" on one row, p...) <- a95f151 (2), 61228ac (2)
- **1639756** (12-09, SC-N44 pieces 5 and 6: K155 rework, the front case and tag over the dimmed rows, e2e:si...) <- 5fb938d (91), 7cd1466 (29), e7556eb (14), 54feb17 (14), 49f3697 (11), 1f69dce (10), 24ebb52 (10), 2c30b6e (7), 484195a (6), 36b8371 (3), e29f7e5 (1)
- **90b378c** (12-09, SC-N44 sweep fix: the owner tag's case line wraps and its name line lets the badges dro...) <- 5fb938d (9)
- **d52d2ee** (12-09, SC-N45 piece 1: the front case stands up into the dimmed front row where the free floor...) <- 5fb938d (14), 1639756 (3), 2c30b6e (1)
- **8b12b41** (12-09, SC-N45 piece 2: plates stagger on up to three levels, the planner starts at the templat...) <- 1f69dce (45), e7556eb (25), 5fb938d (21), 1639756 (14), 2c30b6e (12), e7bcea4 (4), 4c6082c (4), e29f7e5 (1)
- **9e30e3a** (12-09, SC-N45 piece 3: the all-sizes test asks for the template's rule or the planner's reason...) <- 1639756 (44), 24ebb52 (22), 54feb17 (11), e7556eb (3), 422b120 (1)
- **9b46b88** (12-09, SC-N46 piece 1: kit v0.58.0 (pin, lockfile), journey 4 proves the website's own figure...) <- 54feb17 (1)
- **823118a** (12-09, SC-N46 piece 3: the planner sizes row cases for the show's own number of cases (D134);...) <- 1639756 (9), 5fb938d (5), 8b12b41 (2), 1f69dce (2), 484195a (2), 9e30e3a (2), 49f3697 (1), e7bcea4 (1)
- **244a30d** (12-09, SC-N46 piece 4: the control row on one line (the hint takes what the buttons leave, the...) <- 1639756 (1)
- **84e4128** (12-09, SC-N47 piece 1: the studio screen yields before the row cases shrink: lower, then left...) <- 1639756 (11), e7556eb (4), 823118a (4), 8b12b41 (3), 2c30b6e (2), 5fb938d (2), 49f3697 (1)
- **06be2ef** (12-09, SC-N47 piece 2: the all-sizes test holds the screen to the plan's step (as in the templ...) <- 24ebb52 (6), 9e30e3a (4), e7556eb (3)
- **04aea9a** (12-09, SC-N48 piece 2: the D136 points (cones in front of the screen, brighter ajar glow and a...) <- 61228ac (29), 7cd1466 (25), 484195a (7), 1f69dce (5), 8b12b41 (4), e29f7e5 (3), 1639756 (2), 2c30b6e (2), 90b378c (1), 5fb938d (1), 4c6082c (1), 41e9cdb (1), 1659772 (1), 9e30e3a (1), 54feb17 (1)
- **dea6e67** (12-09, SC-N48 piece 3: plates grow with play, case number shifts beside the artifact mark, lob...) <- 04aea9a (71), e29f7e5 (2)
- **6a6560c** (12-10, SC-N49 pieces 1 and 2: no rank 0 in the header, account and board; the artifact sign cl...) <- 04aea9a (10), dea6e67 (3), 484195a (2), bf6a46d (1)
- **b2b9241** (12-10, SC-N49 piece 4b: kit v0.60.1 migration: the game's own size rules go (short-phone gem s...) <- 1659772 (19), 61228ac (19), 165a617 (12), e7556eb (8), 484195a (8), 0606693 (7), cb60a1d (7), 41e9cdb (7), 1f69dce (5), bf6a46d (4), 9321027 (3), a542a0d (3), 0d7d10a (2), d87fd8a (2), 04aea9a (2), 5fb938d (1), bc410f6 (1)
- **559de00** (12-10, SC-N49 pieces 5 and 6: size tests on the kit's windows, the start screen fits its windo...) <- 0606693 (35), 04aea9a (34), 54feb17 (15), 36b8371 (7), 1659772 (3), dea6e67 (2), 1639756 (2), 6a6560c (1), e7556eb (1)
- **0629668** (12-10, SC-N49: a lowered studio screen of exactly its least height is drawn at a 1.5 display s...) <- 484195a (2), e7bcea4 (1)
- **299a706** (12-10, SC-N49: the start page fits its window with the board beside the card; the kit's fit is...) <- 0606693 (3), dea6e67 (1), 559de00 (1), 353c12d (1), 61228ac (1)
- **310a5f5** (12-10, SC-N49: the prize row's height is not part of the stage's fit signature (it looped on t...) <- 299a706 (30)
- **b40b19e** (12-10, SC-N49: the start card keeps its content beside no board, the board's row may shrink (t...) <- 04aea9a (3), 299a706 (2)
- **48caa4c** (12-10, SC-N49: the start page with 30 players no longer scrolls as a page (card and board do n...) <- 04aea9a (26), b40b19e (17), 559de00 (7), 299a706 (1)
- **b9dbd20** (12-10, SC-N50 pieces 1, 2: kit v0.60.2 (no view in the stage's fit signature), All shows names...) <- 559de00 (35), 299a706 (7), 310a5f5 (4), 0606693 (2), 48caa4c (1), b2b9241 (1), 1659772 (1), dea6e67 (1)
- **dcc4cc1** (12-10, SC-N50 piece 3: the opening card has no height limit of its own (the fit's natural-heig...) <- 0d7d10a (4), 299a706 (2), 48caa4c (1), b9dbd20 (1)
- **a447025** (12-10, SC-N50: start card keeps its content height again, focus panel stays inside the gutters...) <- b9dbd20 (10), 6a6560c (1), 48caa4c (1)
- **3a35d42** (12-10, SC-N50: setWindow keeps its CDP session (the page fell back to 1280x720 when it was det...) <- 559de00 (1)
- **cb1f251** (12-11, SC-N51 piece 3: the start card's facts in one line (no inner scroll), the live card's f...) <- 6a6560c (1)
- **ee3e483** (12-11, SC-N51 pieces 1, 2, 4: the phone ceremony and front layer lean (nothing under the fade)...) <- 1639756 (1), b2b9241 (1)
- **7f564a6** (12-11, SC-N52 pieces 2, 3: the phone plaques' numbers as a spec (not reproduced on our tree, n...) <- ee3e483 (20), 559de00 (3), 48caa4c (2), 04aea9a (2), b9dbd20 (1)
- **71c82a1** (12-11, SC-N53 piece 1: "All shows" keeps room for two rows (D141), the card gives way, the pag...) <- cb1f251 (5), b9dbd20 (4), 48caa4c (2), 559de00 (1), 299a706 (1), 7f564a6 (1)
- **8aa805d** (12-12, SC-N53 piece 2: adopt kit v0.60.4 (ec3fdd6), --sk-scroll-fade deleted, the two phone ru...) <- 71c82a1 (10), 7f564a6 (8), f202bc7 (5), 559de00 (4)
- **e8a129a** (12-12, SC-N53: the compare spec does not take the ceremony (the kit's capture fixes the page c...) <- 8aa805d (20)
- **c0146b0** (12-12, SC-N54 piece 2: words stay whole at a large root font (break-word for anywhere, rem lea...) <- 8aa805d (8), 1659772 (3), 41e9cdb (1), ee3e483 (1), 61228ac (1), 48caa4c (1)
- **0f6fb43** (12-12, SC-N54 piece 5: adopt kit v0.60.5 (5411071), All shows counts its room with the kit's s...) <- 71c82a1 (2), 8aa805d (1)
- **7bec154** (12-12, SC-N54 piece 7: the lobby spec counts the kit's strip as the box's bottom border (its w...) <- 71c82a1 (2)
- **89c4961** (12-12, SC-N57 piece 1: a spec that measures how a full stage uses its height (canvas, stage, b...) <- 8aa805d (2)
- **9dfaa8f** (12-12, SC-N57 piece 2: the stage uses its height (D143, D144): 8 px to the chat, no front edge...) <- 84e4128 (62), 484195a (53), 2c30b6e (29), 5fb938d (25), e7556eb (18), e7bcea4 (16), e29f7e5 (9), d52d2ee (9), 0629668 (6), 823118a (4), 1f69dce (2), 1659772 (2), cb60a1d (1), 04aea9a (1), 8b12b41 (1), 49f3697 (1)
- **581c79a** (12-12, SC-N57 piece 2d: kit v0.60.6 (the strip's height is the kit's variable; sk-compare take...) <- e8a129a (4), 0f6fb43 (3), 71c82a1 (2)
- **7fdbc3d** (12-12, SC-N57 piece 3: the all-sizes test holds the screen at half its height or gone, the cha...) <- 24ebb52 (12), e7556eb (11), 9e30e3a (4), 06be2ef (2), 1639756 (1)
- **f607a08** (12-12, SC-N57 piece 4: 1.2.0-rc.53; D143 and D144, BACKLOG 121 closed, 122 open (a player's gr...) <- 581c79a (4)
- **d72b91d** (12-12, SC-N58 piece 1: the stage's fit does not grow above 1 (grow: false, D145, BACKLOG 122)) <- b2b9241 (1)
- **1d4efbd** (12-12, SC-N58 piece 2: after a resize the arena re-plans on the next frame (no ResizeObserver...) <- 484195a (4), 5fb938d (4), 299a706 (3), 9dfaa8f (2), 1659772 (1)
- **0a36cfa** (12-13, SC-N58 piece 2b: the style observer re-plans on the next frame too (the last resize loo...) <- 1d4efbd (3), 299a706 (3)
- **0bacf56** (12-13, SC-N58 piece 4b: the demo show, the played match (sk-play), motion marks and the stop-p...) <- bc410f6 (5), 89c4961 (1)
- **ef34443** (12-13, SC-N58 piece 5: kit v0.62.0, whole rows on the board and All shows (D147)) <- 299a706 (1), 559de00 (1)
- **04e6a09** (12-13, SC-N58: the demo show waits for the played match; every picture looked at (D149)) <- 0bacf56 (18)
- **5a9a173** (12-13, SC-N59 piece 1: the prize plaques follow the ceremony, winner by winner) <- 61228ac (6), b01e7b1 (5), 310a5f5 (2), b9dbd20 (1), 0bacf56 (1)

### A.3 Subjects of the earlier commits named above

- 0d7d10a (12-06) SC-N33 piece 2: no cut text at the PC sizes at 16 and 32 px: the opening card scrolls i...
- f35baff (12-06) SC-N33 piece 3: the glide is translate-only (the size change applies at the start), the...
- b5960b5 (12-06) SC-N33: the risen label no longer rises above the stage (the meaning pill is one line,...
- b3ec90d (12-06) SC-N34 piece 1: the full sweep runs on GitHub by hand only (sweep.yml: shared setup, 12...
- 438e7c5 (12-07) SC-N35 piece 1: the sweep workflow in three parts, as on master (PR #12)
- ac764b4 (12-07) SC-N35: the screens spec divides its own walks among the sweep's parts (it calls the ki...
- add0689 (12-07) SC-N35: the sweep workflow names each part's blob, as on master (PR #13)
- 864e501 (12-07) SC-N36 piece 2: the cases are drawn with fewer parts while they glide (BACKLOG 103 prop...
- b96a94f (12-07) SC-N37 piece 4: the check tiers (kit K150): CLAUDE.md takes the four tiers; ci.yml call...
- 24883a6 (12-07) SC-N37 piece 5: knip (K151): knip 6.49.0 pinned, knip.json from the kit's template with...
- 484195a (12-07) SC-N38 pieces 1-3: the stage of design D5/D6 (D125). A raised lower level reaching back...
- bc410f6 (12-07) SC-N38 piece 4: the owner's badge replaces the black lower third (D125). A round medal...
- cb2065f (12-07) SC-N38 piece 5: the plates keep ten characters. The badge's classes are badge-* (its .o...
- addb05f (12-07) SC-N38 piece 7: the sweep's finding fixed. The owner's badge plate no longer shrinks be...
- 9318a65 (12-07) SC-N38 piece 7: the badge wraps only in the docked screen. On the PC the medal and the...
- 165a617 (12-07) SC-N38 piece 7: the badge's phone rules in ownerBadge.css. At phone widths the badge ke...
- e7bcea4 (12-07) SC-N39 piece 1: the planner and the set of design F (D126). One composition for every P...
- 61228ac (12-07) SC-N39 piece 2: the slim prize row (D126). One plaque per prize: a dot in the artifact'...
- 1659772 (12-07) SC-N39 piece 3: the phone of design F (D126, D118). Rows of five cases on straight shel...
- 422b120 (12-07) SC-N39 piece 4: the owner's badge keeps to the band under the front row. On a PC the st...
- bf6a46d (12-07) SC-N39 piece 5: the case maximum is 36 (CASES_RANGE.max, D126). Measured with the plan'...
- 41e9cdb (12-07) SC-N39 piece 6: the sweep's findings fixed (run 47897525504). The plaque buttons were u...
- 781c2ca (12-08) SC-N40 piece 1: the meaning pill is no larger than the artifact's label (D127). One rul...
- 270e844 (12-08) SC-N40 piece 2: fewer cases spread over the rows' full spans (D127). rowsPlan.ts keeps...
- e29f7e5 (12-08) SC-N40 piece 3: each owner plate stands right under its own case (D127).
- 437b1f7 (12-08) SC-N40 piece 4: the glide leaves its place with the first frame, there and back.
- 353c12d (12-08) SC-N40 piece 5: a smoother glide, with transform and opacity only.
- 1f69dce (12-08) SC-N41 pieces 1 and 2: opened lids clear of every case, staggered plates (D128).
- aa027df (12-08) SC-N41 piece 3: kit v0.57.0 (D128).
- b01e7b1 (12-08) SC-N41 piece 3b: the player figure (kit K153, D128).
- 54feb17 (12-08) SC-N41 piece 4: the all-sizes stage test in CI (D128).
- 2c30b6e (12-08) SC-N42 piece 1: half-open lids in the rows, the rows on the template's lines (D129).
- 4c6082c (12-08) SC-N42 piece 2: plates start right under their case; staggered neighbours one plate lin...
- 95a1e7a (12-08) SC-N42 piece 3: the owner tag at the template's size, where the plan puts it (D129).
- 24ebb52 (12-08) SC-N42 piece 4: every view held to the template, no exemption; the tag's measure and fi...
- a95f151 (12-08) SC-N42 piece 4: the owner figure held to its cell by length (D129).
- d87fd8a (12-08) SC-N42 piece 5: the sweep's and the test's findings fixed (D129).
- 49f3697 (12-08) SC-N43 piece 1: two dev ways for the smaller PC sizes, "part" and "above"; the default...
- 36b8371 (12-08) SC-N43 pieces 2 and 3: the all-sizes test looks at the dev ways locally.
- e7556eb (12-08) SC-N43 pieces 1 to 3: ajar lids in the rows, the rows part by what they need, one PC st...
- 5fb938d (12-08) SC-N44 pieces 1 to 3: the template's case rule, the front case on the floor, the tag sc...
- 7cd1466 (12-08) SC-N44 piece 4: the ajar gap lit, "No prize" readable in dark, "End show" on one row, p...
- 1639756 (12-09) SC-N44 pieces 5 and 6: K155 rework, the front case and tag over the dimmed rows, e2e:si...
- 90b378c (12-09) SC-N44 sweep fix: the owner tag's case line wraps and its name line lets the badges dro...
- d52d2ee (12-09) SC-N45 piece 1: the front case stands up into the dimmed front row where the free floor...
- 8b12b41 (12-09) SC-N45 piece 2: plates stagger on up to three levels, the planner starts at the templat...
- 9e30e3a (12-09) SC-N45 piece 3: the all-sizes test asks for the template's rule or the planner's reason...
- cb60a1d (12-09) SC-N46 piece 2: the stage screen sets the kit's docked chat strip to 120 px (D134 value...
- 823118a (12-09) SC-N46 piece 3: the planner sizes row cases for the show's own number of cases (D134);...
- 9321027 (12-09) SC-N46: the registration board's fit only shrinks (grow: false, K158): grown, its card...
- 84e4128 (12-09) SC-N47 piece 1: the studio screen yields before the row cases shrink: lower, then left...
- 06be2ef (12-09) SC-N47 piece 2: the all-sizes test holds the screen to the plan's step (as in the templ...
- 04aea9a (12-09) SC-N48 piece 2: the D136 points (cones in front of the screen, brighter ajar glow and a...
- dea6e67 (12-09) SC-N48 piece 3: plates grow with play, case number shifts beside the artifact mark, lob...
- a542a0d (12-09) SC-N48: the phone's owner badge keeps the layer's width (a short name without rank chip...
- 6a6560c (12-10) SC-N49 pieces 1 and 2: no rank 0 in the header, account and board; the artifact sign cl...
- 0606693 (12-10) SC-N49 piece 1b: the registration board's cases scroll in the kit's ScrollBox; the star...
- b2b9241 (12-10) SC-N49 piece 4b: kit v0.60.1 migration: the game's own size rules go (short-phone gem s...
- 559de00 (12-10) SC-N49 pieces 5 and 6: size tests on the kit's windows, the start screen fits its windo...
- 0629668 (12-10) SC-N49: a lowered studio screen of exactly its least height is drawn at a 1.5 display s...
- 299a706 (12-10) SC-N49: the start page fits its window with the board beside the card; the kit's fit is...
- 310a5f5 (12-10) SC-N49: the prize row's height is not part of the stage's fit signature (it looped on t...
- b40b19e (12-10) SC-N49: the start card keeps its content beside no board, the board's row may shrink (t...
- 48caa4c (12-10) SC-N49: the start page with 30 players no longer scrolls as a page (card and board do n...
- b9dbd20 (12-10) SC-N50 pieces 1, 2: kit v0.60.2 (no view in the stage's fit signature), All shows names...
- cb1f251 (12-11) SC-N51 piece 3: the start card's facts in one line (no inner scroll), the live card's f...
- ee3e483 (12-11) SC-N51 pieces 1, 2, 4: the phone ceremony and front layer lean (nothing under the fade)...
- 7f564a6 (12-11) SC-N52 pieces 2, 3: the phone plaques' numbers as a spec (not reproduced on our tree, n...
- f202bc7 (12-11) SC-N52 pieces 4, 5: rc.50, D140, the two phone layout rules kept (the kit's strip still...
- 71c82a1 (12-11) SC-N53 piece 1: "All shows" keeps room for two rows (D141), the card gives way, the pag...
- 8aa805d (12-12) SC-N53 piece 2: adopt kit v0.60.4 (ec3fdd6), --sk-scroll-fade deleted, the two phone ru...
- e8a129a (12-12) SC-N53: the compare spec does not take the ceremony (the kit's capture fixes the page c...
- 0f6fb43 (12-12) SC-N54 piece 5: adopt kit v0.60.5 (5411071), All shows counts its room with the kit's s...
- 89c4961 (12-12) SC-N57 piece 1: a spec that measures how a full stage uses its height (canvas, stage, b...
- 9dfaa8f (12-12) SC-N57 piece 2: the stage uses its height (D143, D144): 8 px to the chat, no front edge...
- 581c79a (12-12) SC-N57 piece 2d: kit v0.60.6 (the strip's height is the kit's variable; sk-compare take...
- 1d4efbd (12-12) SC-N58 piece 2: after a resize the arena re-plans on the next frame (no ResizeObserver...
- 0bacf56 (12-13) SC-N58 piece 4b: the demo show, the played match (sk-play), motion marks and the stop-p...
