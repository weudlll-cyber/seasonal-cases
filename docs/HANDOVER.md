# Handover

The state of Seasonal Cases for a new planning chat. Updated at the end of every piece.

## What the project is

A moderated community live show for the Seasonal Entertainment community: players claim numbered
cases, the server seals an artifact into each case with a public commitment, and a moderator opens
the cases: a click, then three steps (D19). [CONCEPT.md](CONCEPT.md) (its newest version) governs it; the decisions are in
[DECISIONS.md](DECISIONS.md).

## Where things stand

- **Now (2026-12-15):** `master` is `1.3.0` with kit v0.64.0 (the branch: v0.66.10) (PR #8 merged, D161; the SC-N66 entry below).
- **Kit v0.64.3 on `fix/sc-n67` (2026-12-16):** adopted; every button row pictured at the owner's three windows in
  Chromium and Firefox. Found and fixed on the way: closed cases looked open in Firefox (BACKLOG 155), the account
  page's two buttons touched (156). Replaced by v0.64.4 the same day (SC-N74 piece 5); the owner
  tests this branch on that state.
- **SC-N74 (2026-12-16):** the same branch, not merged. The test rule (D174: one screen in one window per change,
  the owner's three windows once at the end, everything else nightly). The phone's prize row shows whole plaques only
  (157, kept under a quarter of the screen's height); Firefox draws a closed case's handle and clasps (154); the probe workaround for the hidden artifact name is
  gone (100). Open from the last nightly sweep: the cut text in the phone ceremony (153). `e2e/stageSizes.spec.ts`
  seals each show from a fixed seed since SC-N75 (its own test server takes it, website mode has no Quick Test).
  Then on `master` (PRs #28 and #29, merged into the branch): no CI image pull from Docker Hub, the server's images
  keep it by default (D175). And kit v0.64.5 on the branch: the phone result shows its first three placings without
  scrolling.
- **SC-N85 (2026-12-22):** kit v0.66.10 adopted (with v0.66.9; their notes ask nothing of Cases), then one thorough
  check at the owner's three windows before the owner's test. `pnpm kit:check`: pinned v0.66.10, newest v0.66.10,
  current. The check, at `454e687`: `pnpm review:pictures --screens all` with `sc-n32-30` (30 cases) and `sc-n40-24`
  (24 cases), 108 pictures, and one `pnpm play` (host, player with and without a case, viewer; 164 findings at rest:
  NEW 2, GONE 15, STAYED 162 against the last run, all the opened case's lid or art over the numbers behind it, the
  ceremony's prize pills over the names and the boards' scroll boxes). No fault of Cases' own. The nightly sweep of
  2026-12-22 failed on `master` (ceremony 640x844, 16 px, light: cut text "Unclaimed"); the narrowed probe
  `SK_SWEEP_CHECKS=probe SK_SWEEP_ONLY=ceremony pnpm sweep` on this branch passed (13.9 min). The pictures are in
  `SeasonalPlay/cases/n85/` for the planner.
- **SC-N84 (2026-12-21):** kit v0.66.8 adopted on this branch (with v0.66.6 and v0.66.7; the kit checked them in Cases
  at `0048e80`: 18 screens at the owner's three windows, no fault). Pins only, no Cases code, no test of its own (D180).
- **SC-N83 (2026-12-18):** kit v0.66.5 adopted on this branch (the kit checked it in Cases at `a7d0443`: no fault). Pins
  only, no Cases code, no test of its own (D180). `pnpm kit:check`: pinned v0.66.5, newest v0.66.5, current.
- **SC-N82 (2026-12-18):** the kit reviews its releases in Cases (D180): CLAUDE.md "Review pictures for the kit" names
  the working branch (`fix/sc-n67`) and the one command, `pnpm review:pictures` (HOW-TO-CHECK 29), which puts a local
  kit build into a scratch clone and writes pictures of named screens at the owner's three windows on its own demo
  data and ports (`SK_E2E_PORT`). A kit adoption has no test of its own. Needs the owner's word: the pictures come from
  the dev-mode test server with the kit's stand-in website's docked chat strip, not from a website-mode server (the
  demo show has no website-mode path); say if true website mode is wanted.
- **SC-N81 (2026-12-18):** kit v0.66.4 adopted (with v0.66.3: the phone stage stands at 1 at every step; the fit counts
  a part's bottom margin; the winners panel at 1280x630 shows its whole foot, the page's top gap there is 4 px). The
  plaque row takes the kit's `usePinFit` (`Plaques.tsx`, `usePlaqueFit.ts`): BACKLOG 112 is closed. Phone step
  numbers: SC-N81 report. The owner tests this branch now.
- **SC-N80 (2026-12-18):** kit v0.66.2 adopted. The stage takes a phone's room in sight
  from the kit's `box.inSight` (BACKLOG 112 says what stays: the plaque row's observer, the chat strip's value, text
  parts and widths). Phone step, production build, 390x844, case 14, machine 37 % at rest: frames 117 to 150 ms,
  longest task 76 to 111 ms. The owner tests this branch now.
- **SC-N79 (2026-12-17):** kit v0.66.0 adopted: the stage takes its box from the kit's `useDrawingBox` (BACKLOG 112
  says what it still measures itself). Measured, not fixed: on the phone stage a change of step holds the main
  thread for 1 to 2 s at a time, mostly in the kit's fit (kit finding). The owner tests this branch now.
- **SC-N78 (2026-12-17):** kit v0.65.1 adopted: both kit findings of this day are closed (the phone game bar is
  inset like the screen; the third prize card of the result at 1280x630 is whole). The night seed goes through the
  kit’s `summaryLines`.
- **SC-N77 (2026-12-17):** kit v0.65.0 adopted: the kit's least rows for "All shows" (BACKLOG 126 closed) and its
  docked page for the shell (BACKLOG 112 says what stays). The played match seals each night's show from a seed of its
  own and names it in its summary (D178, D179). v0.65.1 was not released: the two kit findings of this day (the phone
  game bar's 4 px inset, the fold on a card's border of the result at 1280x630) came with it (SC-N78).
- **SC-N76 (2026-12-17):** kit v0.64.6 adopted; no Cases button or played-match variable needed a change; the chat
  strip keeps the kit's setting (D177).
- **SC-N75 (2026-12-17):** the kit decides the docked screen's height (D176): no rule of the game's sets it (since SC-N77 the
  kit's docked page sizes the shell too).
- **Dependencies (2026-12-16, SC-N73):** the weekly minor and patch updates (fastify, tsx, eslint, knip, minimatch,
  `actions/setup-node`) are on `master`; Node 26 (`node:26-alpine` has no corepack) and TypeScript 7 (typescript-eslint
  8.76.0 wants typescript <6.1.0) are held by rules in `renovate.json` and BACKLOG 152; the engines range stays `>=22`.
  D172 and D173 (the opening card's "Begin" and a confetti piece over a case's number) are declared in the sweep.
- **Nightly runs (2026-12-16, SC-N72, D171):** every nightly workflow runs on `master` with the kit version `master` pins,
  and every task starts with their last results (HOW-TO-CHECK 28). Scheduled, UTC: `play.yml` 01:37, `browsers.yml` 02:30
  (Chromium mobile, Firefox and WebKit at desktop and phone, the 150 % windows, the image), `sweep.yml` 03:13 (new),
  `knip.yml` 03:52, `static.yml` 04:08 (new: the kit's five static tools, report only), `ci.yml` 05:29 (new: every job,
  the dependency audit, osv-scanner and gitleaks among them), `codeql.yml` Mondays 04:23 (weekly as the kit's own is).
  The kit pins of `ci.yml` and `play.yml` follow the package pin (v0.64.0 on master, v0.66.10 on this branch; they were v0.57.1 and v0.61.0); `tools/kitPins.test.ts` holds them
  equal to the package pin and `renovate.json` moves them together with it, in one "seasonal kit" PR, never automerged. The last nightly `browsers.yml` (2026-12-15) was red in `windows-150`:
  `noScroll.spec.ts` "dark 1920x950 flight 0" saw the stage `scroll` at `--fit` 0.6, the flight-trail cause of SC-N68; the
  stage got `overflow-x: clip` on master for it (`fb567be`); on this branch kit v0.64.2 counts a paint-contained part by its own box and the clip stays out (SC-N71). The first sweep on this state listed 28
  `coveredParts` findings (kit v0.64.0): every one of a kind the owner decided on 2026-12-15 (D162, D167, D169, in
  DECISIONS on `fix/sc-n67`) is declared in `e2e/sweepKnown.ts`; one is not decided and stays red: at the opening at
  1920x950 the opening card's "Begin" button lies over case 18's number (the card is a veil over the stage by design;
  owner's question, proposal: declare it intended).
- **2026-12-03:** PR #5 is merged (merge commit `30c3842`) and tagged `v1.1.0` (D96); master
  is `1.1.0` with kit v0.40.0. Night chain SC-N17 adopted kit v0.41.0 to v0.44.1 on
  `kit/v0.44-adoption` ([NIGHT-2026-12-02-kit-0.44.md](NIGHT-2026-12-02-kit-0.44.md)); night chain
  SC-N18 built the owner's stage decision (the stage scrolls at a large root font, D98, BACKLOG 87
  closed) and adopted kit v0.45.0 to v0.48.0 on the same branch (draft PR #8, `1.2.0-rc.18` at its head, not
  merged): its sheet is [NIGHT-2026-12-03-kit-0.48.md](NIGHT-2026-12-03-kit-0.48.md). Night chain
  SC-N19 adopted kit v0.48.1 and v0.49.0: the reveal box is the kit's tab stop and the game's text
  sizes are the kit's scaled tokens (D100, BACKLOG 88 and 89 closed); its sheet is
  [NIGHT-2026-12-03-kit-0.49.md](NIGHT-2026-12-03-kit-0.49.md). Night chain SC-N20 (`1.2.0-rc.18`)
  adopted kit v0.49.1 and v0.49.2: the sweep is green with no named allowance but the confetti
  (BACKLOG 74, 90 and 91 closed), the sweep workflow takes the input `checks`; its sheet is
  [NIGHT-2026-12-03-kit-0.49.2.md](NIGHT-2026-12-03-kit-0.49.2.md). SC-N21 and SC-N22 (`1.2.0-rc.20`)
  followed on the same branch: "Back to the call" at the end of the ceremony (D101) and kit v0.49.3
  (K138: the result's first three placings floored in the sweep). SC-N23 (`1.2.0-rc.21`) adopted
  kit v0.51.0: the SC-N22 work-arounds are gone, the kit's before/after capture is wired
  (`e2e/compare.spec.ts`), and the sweep's one open finding was the result's first part 8 px past
  the docked screen at six sizes (a kit finding). SC-N24 (`1.2.0-rc.22`) adopted kit v0.52.0 and
  v0.52.1: that finding is fixed by the kit (BACKLOG 92), the sweep is green, the capture test has
  fixed data, and the test rounds (K139) are not built (BACKLOG 93, the owner's word); sheet's
  SC-N24 section. SC-N25 (`1.2.0-rc.23`, no kit move): owners are secret until their Owner step with
  "Yours" and "Your case N" for the owner (D103, D104), the start card's emblem inside its circle,
  the stage's cases without overlaps (207 pairs before, none after), no focus-bar Chat button and a
  standalone dev server (D105, D106, BACKLOG 94 closed); the sheet's SC-N25 section lists what needs
  the owner's word. SC-N26 (`1.2.0-rc.24`) took the straight rows back: the stage is the half circle
  again, fitted to the stage by measured boxes without overlaps (idle 0, at the front 47 pairs
  where the stage is low, BACKLOG 95 closed, 96 open), the game's emblem is in the focus bar, and
  a failed read of the signed-in user is retried so the organiser's direction bar returns after a
  server restart (D107 to D109); the sheet's SC-N26 section lists what needs the owner's word. SC-N27 (`1.2.0-rc.25`) kept the
  app header during a live show with the show's buttons in one row above the stage, lets an
  organiser or admin take the direction over, and made the development sign-in return the same
  account for the same name and role (D110 to D112, BACKLOG 97 closed); the sheet's SC-N27 section
  lists what needs the owner's word. SC-N28 (`1.2.0-rc.26`) rebuilt the stage as "design C": it follows the
  app's theme, ten case models each on its own table, five flights and three openings varied per
  case, twelve artifact images with an admin picker, prize plaques instead of the scoreboard, and
  the most cases measured at 36 (D113 to D117, BACKLOG 96 closed, 98 and 99 open); the sheet's
  SC-N28 section lists what needs the owner's word. SC-N29 (`1.2.0-rc.27`) repaired that stage to
  match design C: visible tables, the half circle planned from the arena's box alone with cases as
  large as it allows, the owner's name always on its plate (ellipsis), a phone grid of rows that
  scrolls down, no case under the front case, and the most cases measured again at 25 (D118,
  BACKLOG 98 closed; 99 and 100 open); the sheet's SC-N29 section has the table of the largest N
  per size and what needs the owner's word. SC-N30 (`1.2.0-rc.28`) made the PC stage hold more cases
  without scrolling (D119): the hollow holds cases while none is selected, tables get shorter legs,
  the prize row slims at 800 px height or less, owner plates reach ten characters where room allows,
  and the most cases is 31 (BACKLOG 101 open: names versus count); the sheet's SC-N30 section has
  the tables. SC-N31 (`1.2.0-rc.29`) adopted kit v0.53.0, made the dev stack show what production shows
  (D121), measured the stage as the owner sees it (with the chat dock) and rebuilt it as a studio (D120):
  kit text sizes, a studio set, redrawn taller cases, 30 cases fit at every PC size with no scrolling, a
  smooth glide, an opaque artifact, and the most cases is 32 (bound by 1024x600 with the dock); the sheet's
  SC-N31 section has the tables of pieces 3, 7, 9 and 10. SC-N32 (`1.2.0-rc.30`) made the circle of single
  tables the only stage look (D122: the steps and desk looks and the setting "Stage look" are gone; the 4 Dec
  collapse of all cases to the arena's centre came from a stored show replayed without the setting and is
  fixed at its cause), gave the stage one large softly glowing studio screen with the game's emblem, fits 30
  cases at every PC size with up to three rings, shorter legs and, at 1024x600, curved podiums, keeps an
  opened case's headroom, closed BACKLOG 102 (the front case fits by its width), measured the glide in a
  headed Chromium with the GPU (BACKLOG 103 stays open: frames over 50 ms remain; SC-N33 closed BACKLOG 104), and added the Quick Test
  seed `sc-n32-30`; the most cases stays 32. The sheet's SC-N32 section has the tables of pieces 3, 5 and 7.
- **SC-N34 (2026-12-06):** `1.2.0-rc.32`; the full sweep runs on GitHub by hand only (D123, `sweep.yml`);
  the glide measured in the production build is no better than in the development build (BACKLOG 103 stays
  open; the sheet's SC-N34 section has the table). No game code changed.
- **SC-N35 (2026-12-07):** `1.2.0-rc.33`, kit v0.54.0; the sweep runs in three parts on GitHub (D123;
  `sweep.yml` on master through PR #12 and #13), about 11 minutes in all (run 47716792718, green, no
  finding); the screens spec divides its own walks among the parts (`e2e/sweepPart.ts`), and each part's
  `walked.txt` shows the parts together are the whole walk (15 of 15). sk-compare:
  `C:\Users\weudl\SeasonalCompare\cases\0.54.0\`.
- **SC-N36 (2026-12-07):** `1.2.0-rc.34`, kit v0.55.0 (pin only); the cases are drawn with fewer parts
  while they glide (`stage/glide.css`), which lowered the frames over 50 ms but left some (BACKLOG 103 stays
  open, no proposal left; the sheet's SC-N36 section has the table).
- **SC-N37 (2026-12-07):** `1.2.0-rc.35`, kit v0.56.0. Merged on master: #10 (minimatch override), #16
  (upload-artifact v7), #17 (@fastify/static v11); #6 closed for PR #8; #14 and #15 left open (the sheet's
  SC-N37 section says why); master merged into this branch. The kit parts the sweep now (the game's own
  split is gone; `walked.txt` stays as the proof). Check tiers (D124, CLAUDE.md "Check tiers"): a
  docs-only change runs only `docs` and `security` in CI, the image only when its files change and
  nightly. knip (D124) reports nightly; its first run's findings are fixed. Sweep run 47736076191 green
  (15 of 15 screens, 5 per part, 11:24); sk-compare: `C:\Users\weudl\SeasonalCompare\cases\0.56.0\`.
- **SC-N38 (2026-12-07):** `1.2.0-rc.36`, kit v0.56.0. The stage of design D5/D6 (D125): a raised stage with
  a curved bench for the back row (`StageSet.tsx`, `rowsPlan.ts`, `rowsShape.ts`; the rings and podiums
  are gone), only the front row makes room on selection, the label under the front case, the owner's
  badge with the artifact's season figure (`OwnerBadge.tsx`), plates of ten characters (the cut "●t":
  the ring plan's plates, the sheet's SC-N38 section). Renovate #18 and #19 taken into the branch.
  **Needs the owner's word:** at 1024x600 thirty cases do not keep every rule of the new stage (no count
  does there); the most cases stays 32 (BACKLOG 105). The sweep on GitHub: three runs with findings on the
  owner's badge on the phone (fixed), the fourth green (47826286503, 11:21). sk-compare:
  `C:\Users\weudl\SeasonalCompare\cases\0.56.0\`; pictures (seed `sc-n32-30`):
  `C:\Users\weudl\SeasonalCompare\cases\SC-N38-pictures\`. The sheet's SC-N38 section has the table
  per size and the checks. SC-N39 replaced that stage by design F and closed BACKLOG 105.
- **SC-N39 (2026-12-07):** `1.2.0-rc.37`, kit v0.56.0. The stage of design F (D126): one composition
  scaled to every PC arena (`rowsShape.ts` `AT`), no tables, the front case 1.7 row cases on the spot at
  0.72 H, the back row's plates over their cases; the slim prize row (`Plaques.tsx`, `usePlaqueFit.ts`:
  up to 10 in one line, balanced lines up to two, one on a screen under 700 px high, the rest scrolling
  down in the row; the commitment at its end); the phone's rows of five on shelves under the sticky prize
  row, the opened case over the dimmed rows in sight (`phonePlan.ts`, the front layer in `Stage.tsx`);
  the owner's badge follows the stage's height on a PC. The most cases is 36 (900x800 binds; BACKLOG 105
  closed). Renovate #14 (waits for its stability days) and #15 (Node 26, the owner's word) stay open.
  Sweep run 47925613598 green after one round of fixes. The sheet's SC-N39 section has the case-maximum table, the checks and the open questions.
- **SC-N40 (2026-12-08):** `1.2.0-rc.38`, kit v0.56.0. Five fixes on the design-F stage (D127): the
  meaning pill the label's size (`front.css`); fewer cases spread over the rows' full spans
  (`rowsPlan.ts`); each owner plate right under its own case at the small text token, narrower where room
  is short, the rows shifting by at most 0.03 H (`plates.ts`, `rowsShape.ts` `SHIFT_MOST`); the flight
  without the jump (`travel.ts`: the arrival stops its flight when undone, `useReturn` in the same render;
  `CentreStage.tsx`/`front.css`: the pills keep their room on the way home); a smoother glide (`flip.ts`
  from the plan's spots, no React state while the cases move, the dim on the case's body). The sheet's
  SC-N40 section has the px, the cause of the jump, the glide table and the checks. Sweep 47952817749
  green at the first run; sk-compare `C:\Users\weudl\SeasonalCompare\cases\0.56.0\`; pictures
  `C:\Users\weudl\SeasonalCompare\cases\SC-N40-pictures\`.
- **SC-N42 (2026-12-08):** `1.2.0-rc.40`, kit v0.57.1 (D129, K154: the route clears and copies all ten
  identity headers; the game's own list is gone; the installer test checks the ten on nginx and Caddy,
  131 checks green; Cases is installed on no server, so no re-run). Half-open lids in the rows, the reach
  from the drawing (`caseReach.ts`); the rows on the template's lines, the screen 0.26 to 0.30 H, the
  front case 1.7 row cases; plates at most 3 px under their case; the owner tag at the lead size, lower
  left or below the front case (`ownerTag.ts`). `e2e/stageSizes.spec.ts` holds all 72 views with no
  exemption. The template fits 1920x950 and 1280x720 with 12 cases; the others are the owner's question
  below. Found and fixed on the way: the badge ghost measured 0.96 H high (`frontGhost.ts`), so no PC plan
  had room for the tag; the owner figure reached past the tag (held to its cell by length); before "Open"
  the front case dropped into its label's room (two hidden pills hold it, `CentreStage.tsx`). Sweep
  48117370547: one finding (that case's number cut at 1920x950, 32 px), fixed, the narrowed probe re-check
  on "selected" green on the PC. CI 48131178741 on the final head: every job green but `e2e`, where only
  `stageSizes.spec.ts` fails, at exactly the sizes of the question below. sk-compare (base b8a61f4)
  `C:\Users\weudl\SeasonalCompare\cases\0.57.1\`: 11 changed, the stage's four screens as intended, result
  only the seal time, admin-settings the version. The 72 pictures were written to
  `C:\Users\weudl\SeasonalCompare\cases\SC-N42-pictures\` and deleted by that sk-compare run, which clears
  the whole `SeasonalCompare\cases` folder first (kit finding, SC-N43); only the first, pre-fix run's are left,
  in `.local/screens/sc-n42/`.
- **SC-N43 (2026-12-08):** `1.2.0-rc.41` (D130). An opened case back in its row stands with its lid ajar
  (`ROW_LID_DEG` 18, its edge at most 0.2 case widths up, `caseReach.ts` `lidRise`), the glow in the gap,
  its gem out of sight. The template's lines are the least distance between the rows: `rowsPlan.ts`
  `partOf` parts them by exactly what the back plates and the ajar lids need, the back row up as far as
  the screen keeps 0.26 H, the front row down by the rest, at every PC size. One style for every PC size:
  variant b, the first build's dev ways (`stageWay.ts`, `rowsWays.test.ts`) and the low-window gem rules on
  the PC are gone (those rules hold only on phones now); the plan's search is `rowsSearch.ts`.
  `e2e/stageSizes.spec.ts` adds the pill's text size, the kit's least text size and the screen's 0.26 H,
  allows nothing over anything else, names each overlap in px, and no longer empties its picture folder
  (local filters `SK_STAGE_ONLY`, `SK_STAGE_COUNTS`, `SK_STAGE_THEMES`). 54 of 72 views pass; the 18
  red ones are BACKLOG 106. 72 pictures `C:\Users\weudl\SeasonalCompare\cases\SC-N43-pictures\`
  (`<size>-<theme>-<count>-<state>.png`, `findings.json`; the first build's 36 pictures are still there).
  Journey 1 read the front's meaning while it was still held empty and took a blank for a prize (red in
  CI 48157964670, journey 2 red after it); it now waits for the revealed meaning. CI on the final head:
  e2e red only for `stageSizes.spec.ts` (BACKLOG 106), everything else green.
- **SC-N58 addendum (2026-12-13):** kit v0.61.0 (D146) and v0.62.0 (D147, whole rows on the board and "All shows"), the result page's first part whole at 1280x630 at 150 % (D148), `1.2.0-rc.55`: the demo show (admin "Start demo show", `pnpm dev`), the played match `pnpm play` (`e2e/play.spec.ts`, nightly `play.yml`), the stop points in HOW-TO-CHECK 24 (two rules without one: BACKLOG 124). The played match was run and every picture looked at: the winners stand whole at both owner PC windows and at 1920x1200; left are BACKLOG 125 and the phone result's half row (the kit's box). The demo waits for a watcher (D149). Pictures, `summary.md` and the line per picture (`looked.md`): `C:\Users\weudl\SeasonalPlay\cases\`.
- **SC-N58 (2026-12-12):** the stage's fit does not grow (`grow: false`, D145, BACKLOG 122 closed); the arena plans on the next frame after a resize; the early-end question in the phone panel is whole at a 32 px root font; 1.2.0-rc.54. BACKLOG 123 open. The earlier picture runs on the owner's disk were deleted (the played-through show of this chain too, in the addendum).
- **SC-N59 (2026-12-13):** in the ceremony each prize plaque shows its winner as that prize is revealed (D150, CONCEPT 1.31); 1.2.0-rc.56.
- **SC-N62 (2026-12-14):** `1.2.0-rc.58`, kit v0.63.0 on `kit/v0.44-adoption`, not merged. Owner plates are
  placed as their owners are revealed, by the real names (D153); "Auto" in the host bar (D154, its pause in the
  admin screen); a shortened name keeps its first ten characters everywhere (D155, `apps/web/src/lib/PlayerName.tsx`);
  stop points for the prize plaques and the owner medal (D156, BACKLOG 124 closed); an opened case is grey,
  further open, with a larger symbol (D157). `/healthz` says `game` and `commit`; the game has its own ports and
  folders on the owner's PC (CLAUDE.md). The nightly's red journeys were a test's doing (BACKLOG 115 closed).
  The played match against the SC-N61 run: 0 new, 0 gone, 33 stayed. The one sweep has one finding, the start
  card at 1024x600 (BACKLOG 129, needs the owner's word: what gives way). Also open: BACKLOG 130.
- **SC-N63 (2026-12-14):** `1.2.0-rc.59`, kit v0.63.2 on `kit/v0.44-adoption`, not merged. The front case's
  artifact is drawn after its case, clear of the lid (BACKLOG 130 closed); the owner badge's medal is as high
  as its name plate (D158); the badge's second figure size rule is deleted, the two phone layout rules are
  proven needed (`docs/notes/repair-audit-2026-12-13.md`, copied here; its branch is deleted). The start card
  at 1024x600 stays open: its cause is D141 itself (BACKLOG 129). Kit v0.63.2 (addendum 3): port, folder and
  build badge for sk-play and sk-compare (root `package.json` `seasonalKit`, `buildStamp('cases')`).
  Dependency updates taken: the digest pin, the minor and patch updates, jsdom 31.2.0. Left out: Node 26 (its
  image has no `corepack`, which the Dockerfile runs) and TypeScript 7 (`typescript-eslint` 8.75.0 takes
  TypeScript below 6.1 only). The meaning under the front case appears last again (it showed at once at
  "Open", BACKLOG 132). The nightly `firefox-webkit` job passed on a860344 after four runs that lost their
  runner (BACKLOG 131, closes with the next green nightly).
- **SC-N67 (2026-12-15):** branch `fix/sc-n67` on `master` 1.3.0, kit v0.64.0, **not merged**, the owner tests it.
  The owner's answers of 2026-12-15 are D162 to D166: the owner plate, the ceremony's names and the studio emblem
  stay; the result grid's cells are all one height (`Result.tsx`, `result.css`); the stage and the result page say
  "Loading…" (`.page-loading`); a guest's sign-in box beside the board is whole (`AccountEntry.tsx` one link row,
  `shell.css` the column's rows). Renovate's minor and patch updates taken without Node 26 (141). Kit measurements:
  139, 140.
- **SC-N71 (2026-12-16):** the same branch, not merged: kit v0.64.2 adopted (`pnpm kit:check`: pinned v0.64.2,
  newest v0.64.2, current). `.stage` no longer says `overflow-x: clip` (the kit counts a paint-contained part by its
  own box); the glide of cases 14, 27 and 29 did not stand still without it (`docs/notes/glide-2026-12-15.md`,
  "SC-N71"), `stageClip.test.ts` is removed (BACKLOG 149 closed). Nothing in Cases worked around the other fixes of
  the release. Closed by it: BACKLOG 139 (the sign under the last whole row), 140's game bar (0.75rem between the
  facts), 142 and 149. Still open as kit measurements: 145 (the fit still runs on every step, at about half the
  cost), 150 (the phone result still shows two "More below" signs: the floors are not over there), 151 (at 1280x630
  about 130 px of empty room lie under the sign of the pick-a-case list). The played run (the report that stays is
  the second of two, 1 new, 2 gone, 176 stayed; the first had 2 new and 2 gone of the decided D169 kind, a case's art over
  its number, cases 22 and 23): the new one is the development guest page that scrolls (D170, another moment) and one
  confetti piece over case 13's number at the ceremony's end (`compare/2.jpg`, owner's question: decorative, proposal
  to leave). The owner tests this branch next.
- **SC-N70 (2026-12-15):** the same branch, not merged: kit v0.64.1 adopted (`pnpm kit:check`: pinned v0.64.1, newest
  v0.64.1, current). Cases does not take `sk-after-fit`: the kit sets its mark once per screen and never removes
  it, so it would not hold the case glides, which start long after the stage's first fit. The owner tests after
  v0.64.2 is adopted on this branch.
- **SC-N69 (2026-12-15):** the same branch, not merged. The back glide stuttered because "Back to stage" turned a
  holder's unopened cases from `div` into `button` (a step lets them be selected), so React drew all thirty pictures
  anew in the middle of the glide (BACKLOG 146; `CaseToken` draws the button throughout, disabled while nothing can
  be selected). The opened lid is shut to the row's angle during the flight home instead of snapping on landing (147,
  `travel.ts` `closeLid`); spin and flip flights start and end upright (148, `flight.ts`). D169, D170: the covers
  that show only for a while stay, the development guest page stays (143, 144 closed). Kit measurement: 145.
  Corrects the SC-N68 line below: before D169 only the owner plate and the prize cards at the ceremony's end were
  decided (D162), not the prize band during play. Tools: `e2e/flightFrames.spec.ts` (HOW-TO-CHECK 26).
- **SC-N68 (2026-12-15):** the same branch. The glide's stand-still of cases 14, 27 and 29 (BACKLOG 137, closed): the
  cause was not the planner's cost but its trigger. A prize case's flight trail (golden dots, `travel.ts`) lies out to
  x = 1659 of a 1280 window; the stage hid it with `contain: paint`, but the kit's fit reads a fixed part's scroll
  width, so `--fit` went 1 to 0.6 while the case stood at the front and the rows were planned twice (1.1 s each, no
  frame drawn). `.stage` got `overflow-x: clip` (`stage.css`; taken out again in SC-N71 when kit v0.64.2 counts a paint-contained
  part by its own box); the kit measurement was BACKLOG 142. D167: the front case over case 18 stays (138, closed). D168: a guest's card and development form are
  not rendered beside the board (`StartPage.tsx`), no CSS hiding.
- **SC-N66 (2026-12-15):** `1.3.0`, kit v0.64.0; PR #8 is merged into `master`. The known faults at the owner's
  three windows are fixed (prize row and plaques, the owner badge's moment, the start page for a guest and while
  loading, the board's rank line). The working routine is D160: after a change the touched files' tests and the
  screen at the three windows (HOW-TO-CHECK 25), one larger test at the end; no played match per change. Pictures
  and a line each: `C:\Users\weudl\SeasonalPlay\cases\` (`looked.md`, `n66/`). No sweep ran in this task.
- **SC-N64 (2026-12-14):** `1.2.0-rc.60` on `kit/v0.44-adoption`, not merged. From "Open" until the front
  case's artifact has risen, counts, prize plaques, confetti, cue, name and meaning stay as before (D159,
  `apps/web/src/stage/reveal.ts`, BACKLOG 135); "No show on the stage yet." only where there is no show
  (134); the "All shows" row says what the card says, a closed registration included (133); the start page
  may scroll as a whole at 1024x600 (D141, 129); the empty lid of SC-N63's pictures was an unsettled
  capture (136). The played match: 0 new, 0 gone, 33 stayed. No full sweep ran in this task.
- **SC-N61 (2026-12-13):** clean-up from the repair audit (`docs/notes/repair-audit-2026-12-13.md`), 1.2.0-rc.57, D151, D152: each size and behaviour set in one place (short plaques, the PC placement, word breaking, the result reveal, the start page's rows, the focus panel without the header height). "All shows" takes its two rows from the rows (`packages/ui/src/pending/useLeastRows.ts`, BACKLOG 126). The played match against the SC-N59 run: 0 new, 0 gone, 33 stayed. Kept: the owner figure's second size rule, the two phone layout rules.
- **SC-N57 (2026-12-12):** `1.2.0-rc.53`, kit v0.60.6 (D143, D144, BACKLOG 121). Where the PC stage lacks height the chat strip gets lower (never under 100 px), then the screen (half its full height at least, else gone), then the cases; the front edge is gone, the rows stand on the stage's bottom, the gap to the chat is `--sk-space-1`. `e2e/stageSizes.spec.ts` holds the numbers, `e2e/stageFill.spec.ts` measures them. Pictures before and after: `C:\Users\weudl\SeasonalCompare\cases\SC-N57-before\` and `SC-N57-after\`.
- **SC-N54 (2026-12-12):** `1.2.0-rc.52`, kit v0.60.5 (adopted in the addendum: the strip is 1.375rem, "All shows" counts its room with the kit tokens and sets no strip of its own, D141 note) (D142). Words stay whole at a 16 px and a 32 px root font: `overflow-wrap: anywhere` is replaced by `break-word` in the game's rules and boxes got rem least widths or wrapping rows (BACKLOG 120). A phone plaque row that covers half of the stage area or more is not pinned (`data-plaques="free"`); at 320x568 and 32 px the stage area is 93 to 125 px (the kit's header and docked chat), the board is reached by scrolling. The kit probe (`e2e/signProbe.spec.ts`, now narrowed by `SK_PROBE_ONLY` and `SK_PROBE_SCREENS`, `SK_WINDOWS_COMPARE=1` adds 1280x630 and 1279x663): all sign numbers 0 at 1920x950, 1280x630, 1279x663, 390x844 and 320x568, 16 px and 32 px; one loop notice that depends on the order of window changes is the kit's, BACKLOG 116. Sheets: `C:\Users\weudl\SeasonalCompare\cases\SC-N54-sheets\`.
- **SC-N53 (2026-12-12):** `1.2.0-rc.51`, kit v0.60.4 (D141). `--sk-scroll-fade` is gone (the strip is the box's
  border); both SC-N51 phone rules stay after the removal check. "All shows" keeps room for two rows at every
  size (`e2e/lobbyRoom.spec.ts`); the page scrolls only at 1024x600 for the registration, live and ended states
  (the guest start page scrolls at every PC size, as before). The kit probe gate is `e2e/signProbe.spec.ts`: all
  sign numbers 0; one loop notice remains (stage idle, 1280x720, 16 px) and it is the kit's, BACKLOG 116.
  Sheets of the look-through at 16 px and 32 px are in `C:\Users\weudl\SeasonalCompare\cases\SC-N53-sheets\`.
- **SC-N52 (2026-12-11):** `1.2.0-rc.50`, kit v0.60.3 (D140). The kit's strip has a line of its own; the SC-N51 phone
  layout rules (ceremony rows, front caption) stay: at rest the strip still lies over the foot. The kit's collapsed-plaque trace does not occur here; `e2e/phonePlaques.spec.ts` holds the plaques'
  numbers. The look-through takes a `-end.png` where "More below" shows. Kit findings sent in the report: a scroll
  box about as high as the strip's line shows nothing at its end ("All shows" at 1024x600), a strip over the
  continuing content at rest, ResizeObserver notices still in the vite log. Open: BACKLOG 112, 115.
- **SC-N51 (2026-12-11):** `1.2.0-rc.49`, kit v0.60.2 (D139). The start card's facts in one line (no inner scroll),
  the result's reveal naming only prizes (every case in sight at 1024x600), leaner phone ceremony and front
  layer, the phone prize row swiping a plaque at a time with a shadow cue; BACKLOG 108 and 113 closed. What
  still lies under the kit's "More below" fade (320x568: the ceremony's last button, the owner banner's rank
  chip; the start page's "All shows" panel beside the board at 1024x600) is left for the kit's v0.60.3 list,
  which comes with the next task. Open: BACKLOG 112 (own window measures), 115 (nightly phone projects).
- **SC-N50 (2026-12-10):** `1.2.0-rc.48`, kit v0.60.2 (D138). The kit's fit measures a part that ends flush
  with its box at its natural height, so the stage screen's `calc(100dvh ...)` height, `--dock-reserve`,
  `useDockView` and the opening card's `max-height`/`overflow` are gone (the last one the kit counted as a
  scroll). "All shows" and the admin list name each show (`screens/showName.ts`), "Download my data" shows a
  sentence instead of raw JSON, the start screen's 1920x950 fit test (`e2e/startFits.spec.ts`) applies the
  window and runs in CI and in the nightly windows-150 job. Window measures that stay: BACKLOG 112; BACKLOG 113
  explained (the transparent box over the top row's lids is 3.6 px higher than the arena; nothing visible is cut).
  ResizeObserver loop messages are still in the vite log under v0.60.2. Pictures
  `...\SeasonalCompare\cases\SC-N50-pictures\`, `...-review\`, contact sheets `...-sheets\`
  (`pnpm sheets <review> <pictures> <out>`, HOW-TO-CHECK 11c).
- **SC-N49 (2026-12-10):** `1.2.0-rc.47`, kit v0.60.1 (D137). Four fixes (no "rank 0", the artifact sign clear of
  the case number, the phone's front labels once, the look-through captures ceremony and result), the optional
  show name, the kit v0.60.1 adoption (the game's own px media queries, gem sizes, `PHONE_BELOW`, `grow: false`
  and `overflow: hidden` on the fitted boxes are gone; the start screen's lists scroll in the kit's
  `ScrollBox`), the size tests on the kit's windows (`e2e/windows.ts`) and the complete look-through
  (`C:\Users\weudl\SeasonalCompare\cases\SC-N49-pictures\` and `...\SC-N49-review\`). The stage's arena has no
  minimum height on a PC and the studio clips by `contain: paint`: the kit's fit counts hidden content and
  marked the stage `scroll` at 1024x600 with 30 cases. Open: own window measures that stay (BACKLOG 112), and
  at 1024x600 with 30 cases the top row's empty case boxes reach 3.6 px past the arena (BACKLOG 113, needs the
  owner with 108).
- **SC-N48 (2026-12-09):** `1.2.0-rc.46`, kit v0.59.0 (D136). The owner's points 1 to 5 and 8 are built, 6
  needed no change, 7 and the fit part of 9 wait for kit v0.60.0 (not tagged when this piece was written; then
  the game's own size rules go: `(max-width: 699px)` rules, `PHONE_BELOW` in `useArenaLayout.ts` and
  `usePlaqueFit.ts`, the two `grow: false`). Needs the owner's word: shows have no name field, so the live
  title reads "<Season> show". Look-through pictures `C:\Users\weudl\SeasonalCompare\cases\SC-N48-review\`
  (`e2e/review.spec.ts`; its result-page step still times out, BACKLOG 110; v0.60.0 adoption is 109).
- **SC-N47 (2026-12-09):** `1.2.0-rc.45` (D135). The studio screen yields before the row cases shrink
  (`rowsPlan.ts` `ScreenStep`, `rowsSearch.ts` `STEPS`): as in the template, lower, left out; `data-limit` is
  `rule`, `screen-lower`, `screen-out` or `plates`. 1280x720 with 24 cases: screen lower (23 px); 1024x600 with
  24 and 30 cases: screen left out; every other view as before. Row cases at the rule everywhere: 1024x600 45.9
  / 45.9 / 44.3 (12 / 24 / 30), 1280x720 68.2 / 68.2 / 56.8. `pnpm e2e:sizes`: 72 of 72, the test holds the
  screen to the plan's step. Needs the owner's word (BACKLOG 108): the 120 px strip on a short window.
  Pictures `C:\Users\weudl\SeasonalCompare\cases\SC-N47-pictures\`.
- **SC-N46 (2026-12-09):** `1.2.0-rc.44`, kit v0.58.0 (D134). The stage screen sets the docked strip to 120 px
  (`shell.css`, `data-screen` on the shell); the planner sizes row cases for the show's own count
  (`rowsSearch.ts`; D120's cap at 30 is gone); the control row is one line at 900x800; the stage's fit has
  `grow: false` (the kit's growth to 1.5 cost it height; the registration board has it too, its cases went out
  of sight); the owner tag's ellipsis is allowed in the sweep
  (BACKLOG 107 closed). Arena heights 1920x950 560, 1280x720 330, 1024x600 222, 900x800 410 px. Row cases for
  12 / 24 / 30: 115.7 / 108.5 / 86.8 px (1920), 68.2 / 65.0 / 56.8 (1280), 45.9 / 22.0 / 22.0 (1024), 84.7 /
  47.6 / 38.1 (900). `pnpm e2e:sizes`: 72 of 72. Needs the owner's word (BACKLOG 108): at 1024x600 with 24 and
  30 cases the cases stay at 22 px, and the 120 px strip is taller than the kit's old 100 px on a short window.
  Pictures `C:\Users\weudl\SeasonalCompare\cases\SC-N46-pictures\`.
- **SC-N45 (2026-12-09):** `1.2.0-rc.43` (D133). The front case may stand up into the dimmed front row
  (`rowsShift.ts` `frontOf`, the lowest foot its labels allow); plates stagger on up to three levels
  (`plates.ts` `plateLevels`, `PC_LEVELS`; gap 2 px); the planner starts at the template's rule and sets
  `limit` (`rule` or `plates`, shown as `data-limit`); the least case is 20 px and the stage no longer clamps it
  at 36 px. `pnpm e2e:sizes`: 72 of 72 views pass (BACKLOG 106 closed). Row cases: 1920x950 86.8 px and
  1280x720 56.8 px (the rule), 1024x600 25.5 to 26.5 px (58 to 60 %), 900x800 13 px (34 %), both `plates`. Needs
  the owner's word: whether such small cases are acceptable there, or which lever to take (a plate line lower
  than the kit's small text, a gap under 2 px, fewer cases in the front row). The sweep
  finds one `cut text` at 900x800 and a 32 px root font (the tag's name "bot-9", BACKLOG 107, needs the owner's
  word); a case's button is never narrower than the kit's target size. Pictures
  `C:\Users\weudl\SeasonalCompare\cases\SC-N45-pictures\`.
- **SC-T1 (2026-12-09):** documents only (D132): `docs/HOW-TO-CHECK.md`, the exact command for every
  check and helper, linked from CLAUDE.md "How we check" and "What runs" below.
- **SC-N44 (2026-12-09):** `1.2.0-rc.42` (D131, K155). The front case's body stands on the floor in front of
  the front row (`frontBox.ts` `FRONT_FACE`, `rowsShift.ts` `frontOf`); the front row makes room by the least
  C where one clears it (`roomFor`), else the front case lies over it; the front case and the owner tag may
  lie over the dimmed rows (owner, 2026-12-08). The tag stands beside the front case's labels
  (`ownerTag.ts` `tagBeside`), its medal 0.147 of the arena's height (`--tag-medal`), its texts in the kit's
  fit sizes, the name on one line with an ellipsis; the stage's container query is gone. The plate rule is
  7.9 em (`caseBox.ts`); where no plan fits the planner takes the largest case that keeps the idle rows and
  the front case and tag (`rowsSearch.ts` `bestOf`), no count larger than 30. Piece 4 kept: the lit ajar gap
  with open latches, "No prize" readable in dark, the medal's figure at 92 %. Dropped under K155: the
  direction hint's 6 rem shrink ("End show" on one line at 900x800) and the phone prize-row changes. The
  all-sizes test runs as `pnpm e2e:sizes`; 54 of 72 views pass, 1920x950 and the phones all of theirs; the
  18 red ones are BACKLOG 106 (the case size at 1280x720, 1024x600, 900x800). Pictures
  `C:\Users\weudl\SeasonalCompare\cases\SC-N44-pictures\`.
- **SC-N41 (2026-12-08):** `1.2.0-rc.39`, kit v0.57.0 (D128). Opened lids clear every case (the rows move
  apart as far as needed, `rowsShift.ts` `heldClear`); staggered plates with at least ten characters
  (`plates.ts`, `phonePlan.ts`; BACKLOG 101 closed); the player figure (K153): the route copies
  `X-Acting-User-Figure`, the server keeps it per account (migration 0006), busts beside the names, the
  whole figure on the owner tag and laughing in the ceremony, none on the stage plates; master took the
  cross-spawn range in PR #21 (Renovate #18 closed). `e2e/stageSizes.spec.ts` runs in CI's `e2e` job:
  six sizes, light and dark, 12, 24 and 30 cases, idle and opened. The sheet's SC-N41 section has the
  per-size table, the checks and the questions. Sweep 48066379750 green at the first run; CI 48066385374
  green; sk-compare `C:\Users\weudl\SeasonalCompare\cases\0.57.0\`; pictures
  `C:\Users\weudl\SeasonalCompare\cases\SC-N41-pictures\`.
- **Night chain SC-N16 (2026-11-27):** `1.1.0-rc.8`, kit v0.40.0 (D94) with its rules about where
  a check may look and write; the development database was emptied (D95)
  ([NIGHT-2026-11-27-kit-0.40.md](NIGHT-2026-11-27-kit-0.40.md)).
- **Night chain SC-N15 (2026-11-27):** `1.1.0-rc.7`, kit v0.39.1 (D93)
  ([NIGHT-2026-11-27-kit-0.39.md](NIGHT-2026-11-27-kit-0.39.md)).
- **Night chain SC-N14 (2026-11-27):** `1.1.0-rc.6`, kit v0.38.0 (D89): "Admin" in
  the header for organisers and admins only (D90), the shared call in website mode (D91), the
  way to the server behind Bingo Royale (D92)
  ([NIGHT-2026-11-27-kit-0.38.md](NIGHT-2026-11-27-kit-0.38.md)).
- **Night chain SC-N13 (2026-11-26):** `1.1.0-rc.5`, kit v0.34.0 (D86–D88): the
  sign-in brake holds guesses sent at once, the kit's buttons, panels, fields and header looks,
  the keys in `prod.keys` which a backup carries
  ([NIGHT-2026-11-26-kit-0.34.md](NIGHT-2026-11-26-kit-0.34.md)).
- **Night chain SC-N12 (2026-11-26):** `1.1.0-rc.4`, kit v0.32.0 with every part it
  offers the game, the load check apart (D79–D85): step badges and API client; guarded feed
  fetch, https headers and two database roles; `ops/install.sh` and the installed command
  `scases` (the kit's admin command), operator address, host baseline, container hardening, one
  [operator guide](operator-guide.md); the kit's guards, sweep and website stand-in. Rehearsed on
  the owner's PC with a copy of the development data; the list for a real server is in
  [NIGHT-2026-11-26-kit-0.32.md](NIGHT-2026-11-26-kit-0.32.md).
- **Night chain SC-N11 (2026-11-25):** on a server Cases runs in Docker only (D76–D78),
  `1.1.0-rc.3`.
- **Night chain SC-N10 (2026-11-25):** `1.1.0-rc.2` on `kit/v0.17-adoption` (draft PR #5),
  kit v0.22.0 with its backup and server parts; not merged: the owner looks at it first. Open: the
  kit's finding BACKLOG 70. Needs the owner's hand: the age key on the VPS, the GitHub settings
  (59). Word: the privacy contact text.
- **Phase:** version 1.0.0 on `master`, tag `v1.0.0` (task SC-R1, 2026-11-23): P0 to P3
  built, P4 (installer, security reviews) built; the first show on a server is next. The work
  branch `proto/cases-v1` is merged and deleted; the chains below ran on it.
- **Working cheaply** (2026-11-23, DECISIONS D54): CLAUDE.md has the section of that name,
  the saving rules every Seasonal project follows.
- **Repository:** `weudlll-cyber/seasonal-cases` (public). Master is protected (checks `verify`,
  `security`, `docs` and, since 2026-11-22, `e2e` (D38); a pull request; no force push, no
  deletion). Kit `v0.5.0` on master
  (D15), `v0.11.1` on `proto/cases-v1` since 2026-11-23 (D47; `v0.11.0` earlier that day,
  D40; `v0.8.0` before, D18).
- **On `proto/cases-v1`:**
  - the contracts;
  - the domain:
    - registration with rank conflicts;
    - sealing with a sha256 commitment;
    - the click and three steps under one direction holder (SC-N2);
    - projections that never hold unopened content;
  - the use cases with the event log (JSON lines, or PostgreSQL since SC-N2) and Quick Test;
  - the server with dev sign-in, dev admin API, claim and the socket side;
  - the client: lobby, registration board, stage, direction bar, result, dev admin, on the kit;
  - three browser journeys (CI job `e2e`) and 80 pictures in `.local/screens/proto-v1/`.
- **Night chain SC-N2 (running):** kit v0.8.0 (D18), the click and three steps (D19), the
  scoreboard (D20), fix A (the stage follows live → sealed → registration → setup → ended) and
  fix B (no direction bar after the end) are on `proto/cases-v1` (piece 1). The moving case
  (D21): the travel to the front and home, the slow opening (piece 2). The start page on the
  kit's start card, the opening with Begin, focus mode with the kit's game bar, the ceremony and
  the result on the kit's result frame (D22, piece 3). Website mode (D23, piece 4):
  - the sign-in through the website on the kit's checks;
  - accounts keyed by website origin and user id, with rights mapped and the rank and badges
    taken from the Discord steps;
  - the account-changes feed, 7-day sessions in a session store, the docked website chat, the
    back link, and everything under `/games/cases/`.

  PostgreSQL (D26, piece 5): accounts, sessions, the feed's cursor and the shows' event log in
  the database, the sealed secret encrypted with `SC_DATA_KEY`; tables for 2FA are ready.

  Standalone accounts (D24, piece 6): registration, sign-in by name or e-mail, the forgotten
  password by mail (Mailpit in development), roles and ranks in the admin area, the first admin
  by `pnpm sc admin promote <name>` (`pnpm dev:sc …` on the development database), the lobby on
  the start page and "My matches".

  Two-factor sign-in for standalone admins (D24, piece 7), then the independent review
  ([security-pass.md](security-pass.md)): 13 findings, all fixed but one. The settings catalogue
  in the admin area (D25, piece 8): new shows copy its values; the season tint, the polish from
  the pictures. The chronicle at `/chronicle` (piece 9).

  The open-rounds listing for the website (BACKLOG 25): `/api/public/open-rounds`, the
  organiser's "Show on the website" mark. CI of the hand-over commit `1172a27`: 44898497976
  green; this extra's run is on the branch (`gh run list --branch proto/cases-v1`).

  The dev role "moderator" is now "organiser". Concept v1.4.

- **Night chain SC-N3 (done):** toward production. Piece 1: prize names through one helper,
  look-alike names refused, the common-password dictionary, `pnpm sc admin reset-2fa`.
  Piece 2: `pnpm build` and `pnpm start` (one process, the built client, health and ready,
  JSON logs, graceful stop), every variable in [CONFIG.md](CONFIG.md).
  Piece 3: the member summary for the website's profile (`/api/website/member-summary`).
  Piece 4: the installer, `sudo ./deploy/install.sh` ([INSTALL.md](operator-guide.md)), both modes,
  `--update` and `--check`, tested by `deploy/test/installer.test.sh` and shellcheck in CI.
  Piece 5: sound, synthesised (Web Audio), off until a viewer turns it on in the game bar.
  Piece 6: Firefox passes the journeys; WebKit's findings are in BACKLOG 12 (not fixed: budget
  rule). Piece 7: the second independent security review, its fixes; release candidate
  `1.0.0-rc.1` ([CHANGELOG](../CHANGELOG.md), [RELEASING.md](RELEASING.md)).
  Piece 8: the play-through, 54 pictures in `.local/screens/proto-v3/`, three layout fixes.
  Follow-up (2026-11-22): a phone path through the game bar's panel for the journeys, Escape
  closes the panels, the bar keeps the stage's gutter, the result's rings whole, the start card
  counts picks; WebKit's phone journeys 1 and 3 still stall on slow drawing (BACKLOG 12).

- **Night chain SC-N4 (done):** the owner's decisions of 2026-11-22 (D27–). Piece 1: the
  gem turns only in the centre case and the ceremony (D27), the logo per theme (D28), the phone
  menu wraps (D29), the spotlight painted once, WebKit's phone journeys pass, journey 4 on the
  test-only plain cookie, the admin's setup form no longer loses what was typed. Concept 1.6.
  Piece 2: no bots in real shows (403 outside development), unclaimed cases ("Unclaimed", their
  prizes "not won" everywhere), "End show" asks before an early end (D32–D34). Concept 1.7.
  Piece 3: recovery codes re-issued with the password and a code (D35); names of Latin letters,
  digits, `-`, `_` and a registration that answers alike for every e-mail (D36); 60 a minute
  per address for claims and sign-ins, the installer asks for the trusted range (D37).
  Piece 4: `e2e` is a required check of master's protection (D38).
  Piece 5: the applause button for everyone watching a live show; the stage counts it and the
  confetti grows with it (D39). Concept 1.8.
  Piece 6: the third independent review: a socket message without its ack no longer stops the
  server; Latin look-alikes out of names; a re-issue ends other sessions; mail capped per
  address. Version `1.0.0-rc.2`.
  Piece 7: the play-through and 62 pictures in `.local/screens/proto-v4/` (the header's height
  loop and the ceremony's pictures fixed); the six-project browser matrix stopped at 19 of 36,
  Firefox failing there (BACKLOG 40, closed by SC-D5).

- **Day chain SC-D5 (done, 2026-11-23):** kit v0.11.0 replaces four stand-ins (D40); the
  kit-version watch `pnpm kit:check` (D41); the four proposals D42–D45 (registration with a
  confirmation link, a letter in every name, applause per account or address, separate address
  budgets); the six-project browser matrix 36 of 36 under load; a fourth independent review and
  its fixes; 66 pictures in `.local/screens/proto-v5/`; version `1.0.0-rc.3`.

- **Night chain SC-N6 (done, 2026-11-23):** kit v0.11.1 (D47), sign-in's brake against
  guessing in front of the cap (D48), "Unclaimed" whole on the phone, D42–D45 confirmed (D46);
  the case that really opens (D49, `stage/CasePicture.tsx`, the phases in `stage/motion.ts`);
  `/dev/opening` (development only); the opening's frames in `.local/screens/opening-frames/`; a
  fifth independent review, six of seven low findings fixed. Final report in
  [NIGHT-RUN.md](NIGHT-RUN.md).

- **Task SC-P7 (done, 2026-11-23):** the owner's D50–D53. The artifact rises straight up from
  the case's centre (it started up to 57 px off and drifted in; measured centred in every frame
  now); the sign-in brake counts failures only, 20 per 15 minutes per address and per account
  (`auth/failureBrake.ts`); a visually hidden polite live region says the opened artifact at the
  Open step; the inner row at 1280 × 720 stays as it is. Version `1.0.0-rc.4`.

- **Night chain SC-N7 (done, 2026-11-24):** branch `kit/v0.17-adoption`, draft PR, version
  `1.1.0-rc.1`, nothing merged or tagged. Piece 1 done: kit v0.17.0 with the migrations of
  0.12.0–0.17.0 (D56, D57), no stand-in left in `packages/ui`. Piece 2 done: the kit's
  `AppHeader` with its folded Menu (D58). Piece 3 done: the game read against the handbook,
  the replacements that keep the look (season colours as the kit's tokens, `sk-visually-hidden`,
  arena tones as own tokens) and the rest listed (BACKLOG 58–65). Piece 4 done: the draft PR's
  four required checks green, a whole show played, the pictures in `.local/screens/sc-n7/`.
  Night chain SC-N8 (running): the phone bar and the largest text are fixed and asserted in the
  screens run (D60, BACKLOG 65, 66 closed). Privacy is built (D61, BACKLOG 58 closed): `/account`
  (download and delete), `/privacy`, the erasure (tombstone, event log redacted, shows folded
  again), `SC_PRIVACY_CONTACT`, 14 days of logs from the installer. The four kit parts are built (D62, BACKLOG 60 closed): the back link in focus mode,
  the website's season feed, `afterFonts`, `withoutChat`. The production bundle holds no development tool and the mail
  tokens travel after `#` (D63, BACKLOG 61, 62 closed; `pnpm bundle:check`). The accessibility check (axe, D66, BACKLOG 71) runs in the e2e job;
  one finding of the kit's `DockedScreen` waits for the kit (BACKLOG 70). State per piece in
  [NIGHT-RUN.md](NIGHT-RUN.md).

- **Task SC-R1 (2026-11-23):** the brake per account and address (D55: 20 failures brake one
  account at one address, 100 the account everywhere, 20 an address); version `1.0.0`; master's
  "Working cheaply" (D54) brought in; `proto/cases-v1` merged into master and tagged `v1.0.0`
  ([TAGS.md](TAGS.md)); the branches deleted.

- **The kit's server parts (D69, D70):** CSRF check, security headers, session cookie, guarded
  fetch and the health routes `/healthz`, `/readyz` are the kit's.
- **Backups (D68, BACKLOG 72):** the kit's, set up by the installer with the owner's age public key
  ([operator-guide.md](operator-guide.md), section 5, with the drills). **Needs the owner's
  hand on the VPS:** make the key on the own computer, give the installer the public key, pull the
  first backup and drill it.
- **Kit:** `kit: pinned v0.66.4, newest v0.66.4, current` (`pnpm kit:check`, 2026-12-18; v0.66.4 is adopted on `fix/sc-n67`, in place of v0.66.0 (v0.66.1 with it); v0.66.0 is adopted on `fix/sc-n67`, in place of v0.65.1; v0.65.1 is adopted on `fix/sc-n67`, in place of v0.65.0; v0.65.0 is adopted on `fix/sc-n67`, in place of v0.64.6; v0.64.6 is adopted on `fix/sc-n67`, in place of v0.64.5; v0.64.5 is adopted on `fix/sc-n67`, in place of v0.64.4; v0.64.4 is adopted on `fix/sc-n67`, in place of v0.64.3; v0.64.3 is adopted on `fix/sc-n67`, in place of v0.64.2; v0.64.2 in place of v0.64.1; v0.64.1 in place of v0.64.0; v0.64.0 is
  adopted, in place of v0.63.2; v0.63.2 in place of v0.63.1; v0.63.0 is adopted; v0.62.0 and v0.61.0 are adopted; v0.60.6 is adopted (SC-N57);
  v0.60.5 is adopted (SC-N54 entry); v0.60.4 is adopted (SC-N53 entry, D141); v0.60.3 is adopted (SC-N52 entry, D140); v0.60.2 is adopted (SC-N50 entry); v0.60.1 (K164 to K168) is adopted, the game's own size rules are gone, see the SC-N49 entry; v0.58.0 (K157 to K166) is adopted: the dock strip token, the grown fit (the stage and the registration board opt out with
  `grow: false`, two findings), the stand-in's figure, sk-compare `--root`; v0.57.1's route fix, K154, is
  adopted, D129); the pin changes only on the owner's word;
  merged into master with PR #8). v0.49.2 fixed the
  result's headline and reveal (BACKLOG 90 and 91 closed); v0.50.1 measures the first three
  placings (K138). v0.50.0's test rounds (K139, the website's GAME-INTEGRATION.md §4) are not used
  yet; they are planned as the next task (BACKLOG 93). v0.56.0's check tiers (K150) and knip (K151)
  are adopted (D124). Left for the kit: the scaled text
  tokens exist only inside a fitted root, so the game's shared parts keep the fallback form
  `var(--sk-fit-font-size-X, var(--sk-font-size-X))`. Waits for the owner: the look of the four
  size steps (D100). "Back to the call" stands at the end of the stage ceremony too (D101,
  SC-N21, `1.2.0-rc.19`); the game's name for the kit's frames is `cases` on the result and the
  start card.
- **Morning sheets:** the newest chain's is
  [NIGHT-2026-12-03-kit-0.49.2.md](NIGHT-2026-12-03-kit-0.49.2.md), the ones before it
  [NIGHT-2026-12-03-kit-0.49.md](NIGHT-2026-12-03-kit-0.49.md),
  [NIGHT-2026-12-03-kit-0.48.md](NIGHT-2026-12-03-kit-0.48.md),
  [NIGHT-2026-12-02-kit-0.44.md](NIGHT-2026-12-02-kit-0.44.md),
  [NIGHT-2026-11-27-kit-0.40.md](NIGHT-2026-11-27-kit-0.40.md),
  [NIGHT-2026-11-27-kit-0.39.md](NIGHT-2026-11-27-kit-0.39.md),
  [NIGHT-2026-11-27-kit-0.38.md](NIGHT-2026-11-27-kit-0.38.md),
  [NIGHT-2026-11-26-kit-0.34.md](NIGHT-2026-11-26-kit-0.34.md) and
  [NIGHT-2026-11-26-kit-0.32.md](NIGHT-2026-11-26-kit-0.32.md); earlier chains are in
  [NIGHT-RUN.md](NIGHT-RUN.md).

## What runs

The exact, copyable command for every check and helper, with its ports, duration and output:
[HOW-TO-CHECK.md](HOW-TO-CHECK.md) (D132). The lines below are the overview.

- `pnpm verify` (format, lint, typecheck, tests, then the kit-version line) and
  `pnpm test:coverage`. `pnpm kit:check` alone prints the pinned kit tag against the newest; CI's
  `verify` job writes it to the job summary and warns when behind, never failing (D41); Renovate
  has a rule for the kit's tags once the app is enabled.
- On a server: the compose stack (`ops/compose.yml`: the game, its one-shot migration and
  PostgreSQL), installed and checked by `ops/install.sh`; the installed command `scases`
  updates, rolls back, backs up, restores and uninstalls. CI job `deploy` tests both, job
  `image` the image (only when a Dockerfile, a compose file or the lockfile changed; every night in
  `browsers.yml`).
- What runs where (CLAUDE.md "Check tiers", D124): locally only the touched files' lint and format, the
  typecheck and the touched packages' fast tests; in CI a docs-only change runs only `docs` and
  `security` (the job `changes`, the kit's changes.yml). `pnpm exec knip` lists unused files, exports
  and dependencies (`knip.json`); `.github/workflows/knip.yml` reports them nightly and never fails.
- `pnpm dev`: server 127.0.0.1:3970, client 0.0.0.0:5470 (http://localhost:5470; the phone at
  http://192.168.0.66:5470 on the home Wi-Fi), on PostgreSQL. No test, sweep or measurement
  writes its database (K125); it was emptied on 2026-11-27 (D95) and then given one ended show.
  Quick Test seed `sc-n1-01`. What is left running after the newest chain is in its sheet.
- The local website-mode preview (`sk-preview`, README, port 4420) runs the game in website mode
  on a database of its own, with the kit's three default members, "Preview Host", "Preview Player" and "Preview Tester".
- The development services: `docker compose --env-file ops/compose.dev.env -f
ops/compose.dev.yml up -d` (PostgreSQL 127.0.0.1:5570, Mailpit SMTP 1170, web
  http://localhost:8570); they restart by themselves. `pnpm dev:reset-db` empties the database.
- `pnpm dev` keeps everything in PostgreSQL (`apps/server/dev.env`) and rebuilds the shows from
  their events on start. Without `DATABASE_URL` the server uses `.local/data/*.jsonl` and memory.
- `pnpm e2e --project=chromium`: the journeys on their own stack (3980/5480; 3990/5485 for
  website mode), without a database.
- `SK_STAGE_SHOTS=<dir> pnpm e2e:sizes`: the all-sizes test (`e2e/stageSizes.spec.ts`, Chromium, its own stack) with its 72 pictures and `findings.json` in `<dir>` (none without it); `SK_STAGE_ONLY`, `SK_STAGE_COUNTS`, `SK_STAGE_THEMES` narrow it. The only way to start this test.
- `pnpm sweep`: every screen at CONCEPT §7's sizes in both themes into `.local/screens/sc-n17/`,
  and each walked by the kit's `sweep` (the findings are in `findings.txt`, the walks in `walked.txt`).
  The full sweep runs on GitHub, never on the owner's PC (D123): start it with
  `gh workflow run sweep.yml --ref <branch>` (optional `-f checks=probe` for a narrowed one), find the run
  with `gh run list --workflow sweep.yml --limit 1` and wait with `gh run watch <id> --exit-status` (about
  11 minutes: three parts side by side since SC-N35, each its own job with its own stack,
  and a summary job); the merged report and the pictures are the artifacts `sweep-report` and
  `sweep-screens-0` to `-2` (one per part). It has no push, pull request or schedule trigger. GitHub lists a
  manual-only workflow from the default branch alone, so `sweep.yml` lives on master (PR #12) and is started
  with `--ref <branch>`. The kit divides the screens among the parts (since v0.56.0, over all the spec's
  `sweep` calls). The latest run, its link and duration are in the sheet's SC-N37 section. On the PC
  only a narrowed re-check: `SK_SWEEP_CHECKS=<kind> SK_SWEEP_ONLY=<screens> pnpm sweep`.
  `pnpm e2e --project=screens` runs the website-mode header's spec beside it.
- `pnpm e2e --project=<p>` for `chromium-mobile`, `firefox`, `firefox-mobile`, `webkit` and
  `webkit-mobile`: the journeys in every browser and size (nightly on master); all 36 passed on
  2026-11-23, one project per run.
- The store tests need PostgreSQL: the development database, or `SC_TEST_DATABASE_URL` (CI).
- Journey 5 needs Mailpit (the development services above; a service in CI).
- `pnpm dev:sc admin promote <name>` makes a standalone account an admin on the dev database
  (`sudo scases admin …` on a server); that admin
  sets up two-factor sign-in in the admin area before the accounts and settings open.
- Journey 6 signs in as its browser project's seeded admin (`e2e/rootAdmin.ts`), so it runs
  once per project and e2e server start.
- Registering a local account needs mail: the link arrives in Mailpit (http://localhost:8570)
  in development; without SMTP the registration answers 503.
- Stopping a background `pnpm --filter @sc/server dev` leaves its node child running: end the
  process that listens on the port as well.

## What is open

[BACKLOG.md](BACKLOG.md) part one; summary in [OPEN.md](OPEN.md).

## Needs the owner's word

- **SC-N69, what is left:** the glide's numbers were taken at 28 to 86 % machine load, never quiet
  (`docs/notes/glide-2026-12-15.md`). Proposal: a run at a quiet moment of the owner's choosing (HOW-TO-CHECK 26) if
  the numbers matter; the causes are gone either way. A spin or flip flight still turns the case through half a
  turn in the middle of its way (meant, D116); proposal: keep, since both ends are upright now.

- **SC-N62, forks taken, each to be confirmed or changed:** unticking "Auto" drops the waiting step at once
  (the step on screen stays); an opened case's symbol turns grey with its case; a revealed owner's plate takes at
  most two case places of width, so that owners revealed later still find a level, and a longer name is cut after
  that; a prize plaque's name stands on one line with an ellipsis, where it wrapped before.

- **SC-N64, two things seen and left as they are:** the screen reader still hears the artifact at "Open"
  (D52), before it has risen; with "Auto" on a slow machine the owner badge can stand before a late picture
  of the rise. Say so if either should wait too.

- **SC-N63, a reading to confirm (D158):** "never larger than the name line" is read as the badge's name plate.
  Read as the single line of the name, both stops would leave one size (26 px), too small for the figure.

- **The organiser's stage at the fit's floor (BACKLOG 123, SC-N58):** on a PC it is drawn at 0.6, a player's at 1, so SC-N58's number "player's fit not above the organiser's" is not met. Proposal: the game puts stage and host bar in one fit part (the organiser then gets 1 as well, its texts and front case larger), or the kit fixes its measure first.

- The stage of design F (SC-N39, D126), forks taken where the decision is silent, each to be confirmed
  or changed: the commitment stays at the prize row's end (the show's row exists only while live and
  not on a phone); "x of y found" leaves the row (the show's row says the prizes left); the back row's
  plates stand over their cases (the band under them is the front row's); a PC's prize row takes at
  most two lines, one on a screen under 700 px high, more prizes scrolling down inside it (a third line
  at 900x800 or a second at 1024x600 leaves no room for the cases); on a phone the opening and the
  ceremony stand above the rows and the studio's screen and lamps are off behind them.
- SC-N44 (D131, K155), the question: at 1280x720, 1024x600 and 900x800 the row case stays under 90 % of the
  template's rule; the front case's floor (its body in front of the front row's feet, its labels inside the
  arena) and ten characters for every plate (two-level stagger) leave no larger case. Which yields? Proposal:
  a three-level stagger for tight rows, and the front case's labels allowed beside its body where the floor
  is short. K155: the game-own size rules that remain are listed in the SC-N44 report, "K155 findings"; the
  owner decides on each.
- SC-N42 (D129), SC-N43 (D130), the question: with ajar lids and the rows parted by what they need, the
  band between the rows holds at every PC size. What is left is the state with a case at the front at
  1280x720 (30 cases), 1024x600 and 900x800: the owner tag at the lower left (its name at the lead size,
  up to two lines, beside its medal) lies over the front row's leftmost cases and plates, up to 19 px
  deep, and the front row moved out to both sides crowds its plates under ten characters (up to 80 px
  short at 1024x600). Idle, 1024x600 with 30 cases pushes case 30's plate out of the arena, and 900x800
  with 30 cases cuts six plates by up to 16 px. The plan then falls back to the least case, `data-fits`
  false, and `e2e/stageSizes.spec.ts` is red for those 18 views (BACKLOG 106). Proposal: a smaller owner
  tag on the PC (the name at the body size on one line, a smaller medal), standing over the dimmed front
  row's middle gap instead of the lower left.
- SC-N40 (D127), forks taken: the name's token is `--sk-fit-font-size-small` (the kit has no `-sm`);
  plates keep clear of the other cases' closed bodies, not of an opened lid (clearing the lids would
  move the rows by 0.05 to 0.13 H, over the 0.03 H allowed), and the back row is drawn over the front
  row so a plate stays readable over an open front-row lid; with a plate under its own case the plates
  at 1280x720 are narrower than ten characters for all 30 cases (rc.37: 7), as the pitch there is 74 px;
  beside the front case a back-row plate in the middle may shrink to its dot.
- Decided 2026-11-22 and built: the limits, no bots in real shows, the asked trusted range
  (D34, D37), the ceremony and the motion as built (D30, D32), the website-mode rank (D31).

- Whether the show is fun (the P1 gate), after playing it.
- The proposals of CONCEPT §14 that remain: the artifact names and order, Fredoka as the stage
  font, the defaults N = 24 and W = 3. Names, order and defaults are settings in the admin area
  now (D25), so the owner can change them there.
- The choices of the night recorded in [NIGHT-RUN.md](NIGHT-RUN.md) "Choices made without the
  owner", among them the separate "Start show" step after sealing.
- The website's side for the slug `cases` (BACKLOG 27): it lives in the website repository.
- The independent review's questions that remain ([security-pass.md](security-pass.md), "Out of
  scope or for the owner"; the enrolment window, recovery codes, names and the registration
  answer are decided and built, D35, D36):
  - no way to reset another admin's 2FA from the admin area (only `pnpm sc admin reset-2fa`);
  - website mode shares one origin with the website and the other games;
  - plain SMTP and an `http://` feed origin belong on a trusted network or behind TLS;
  - the TOTP brute-force rate under Mini Games' 10 per 15 minutes.
- Renovate PR #15 (minor and patch) sets `engines.node` to v26 while CI and the image run Node 22, so
  its install fails (ERR_PNPM_UNSUPPORTED_ENGINE). Proposal: a `renovate.json` rule that leaves
  `engines` alone, or a decision to move to Node 26. PR #14 (pin Node.js) is green but waits for
  Renovate's minimum release age.
- CLAUDE.md "Before reporting" asks for `pnpm verify`, while "Check tiers" (K150) says never a full
  local run. Kept as it is (the tasks still ask for `verify`); proposal: "Before reporting" points at
  the tiers.
- A write right for a sibling clone of this repository (for example
  `C:\Users\weudl\seasonal-cases-2`) would let future night chains run independent pieces in
  parallel; tonight's permissions cover this folder only.

- **The four decisions of 2026-11-23, proposals until the owner confirmed them** (D42–D45,
  confirmed by D46):
  - registration makes the account only once the mail's confirmation link is used (24 h, once);
  - an account name contains at least one letter;
  - applause is limited per account for signed-in users and per address for guests, and guests
    may applaud;
  - separate address budgets: sign-ins 20 a minute, claims 300 a minute; in front of the
    sign-ins' cap the brake against guessing (D51): 20 failed sign-ins per 15 minutes per
    address and per account, a success not counted.
  - The lock-out question of D51 is closed by D55: 20 failures brake an account at one address
    only; 100 brake it everywhere; an address is braked from 20 across all accounts.

- **Where this repository departs from the kit's HANDBOOK (v0.17.0)**, read against the game on
  2026-11-24 (night chain SC-N7, piece 3; the open items are BACKLOG 59 and 64):
  - coverage thresholds are the domain's 90 % lines / 85 % branches and the application's
    80 / 75 (CLAUDE.md "game logic 85 % branches"), not 95 % of lines, branches and functions
    everywhere (decided 2026-11-24, D64: no coverage target, tests where they guard something
    real; BACKLOG 63, closed);
  - the repository's GitHub settings differ from the handbook's list (59);
  - the steps "before production" are not all done (64); `.gitleaksignore` is not added;
  - the earlier chains' morning sheets are one file, `docs/NIGHT-RUN.md` (since SC-N12 a file
    per chain);
  - some browser tests wait on the clock (`waitForTimeout` in journey 1 for the case's
    travel), where the handbook passes time in;
  - the handbook asks that each rule's test be run once without the change; the chains did
    that for the probes recorded in BACKLOG "Checks run", not for every rule.

## Needs the owner's hand

- The Renovate app for the new repository: no onboarding PR appeared during SC-N1.
