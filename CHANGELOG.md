# Changelog

What changed, by release. The commits behind each line are on the branch named; the night chains'
reports are in [docs/NIGHT-RUN.md](docs/NIGHT-RUN.md).

## Unreleased on `master` (D171)

- **Nightly runs check the current state:** the kit pins of `ci.yml` and `play.yml` equal the package pin (v0.64.0 on master, v0.66.10 on `fix/sc-n67`) and a test holds every
  workflow pin equal to the package pin; Renovate moves them together in one "seasonal kit" PR. New nightly runs: the
  layout sweep, every CI job (with the dependency audit and the secret scan) and the kit's static analysis.
- **No image pulls from Docker Hub** (D175): same tags and digests from `mirror.gcr.io` (Postgres, Node, ShellCheck,
  lychee) and `ghcr.io` (Mailpit), in the workflows and the dev compose file. The server keeps Docker Hub by default:
  the Dockerfile and `ops/compose.yml` take the registry from a variable, and CI's image job passes the mirror.
- **Journey 1 waits for its states:** the case's flight and the ceremony's last winner are waited for, not timed (the
  two failed on a slow WebKit runner).

## 1.3.0 (kit v0.64.0, D160, D161)

- **Kit v0.64.0:** what runs on behind the chat and call says "More below"; a result's names wrap at spaces;
  the organiser's stage is drawn as large as a player's (BACKLOG 123); the phone result's grid shows whole rows.
- **Prize plaques:** on a PC a winner's longest name stands whole where the row has the room; on a phone the edge of
  the row that has more beyond it fades.
- **The owner's badge** comes only once the opened artifact has risen, like everything else that tells the outcome.
- **Start page:** a guest's sign-in forms scroll in their own column beside the board, so the page keeps to the window;
  "All shows" appears with the current show, not before it.
- **Registration board:** a rank stands on a line of its own.

## Unreleased on `fix/sc-n67` (kit v0.66.10, D162 to D170; not merged)

- **Kit v0.66.10 (with v0.66.9):** adopted by the pins; the kit's notes ask nothing of Cases. A swipe on a list's "More
  below" strip scrolls the list; no blank band from the heading fold above the strip (the phone's start screen, the
  result screen at 1279 x 663).

- **Kit v0.66.8 (with v0.66.6 and v0.66.7):** adopted by the pins only (the kit checked v0.66.7 and v0.66.8 in Cases:
  18 screens at the owner's three windows, fit scales identical, no fault; v0.66.6 needs no change).
- **Kit v0.66.5:** adopted by the pins only (the kit checked it in Cases: no fault).

- **Kit v0.66.4 (with v0.66.3):** the phone stage stands at scale 1 at every step (it stood at 0.6); a part's bottom
  margin counts in the fit; the winners panel of the result at 1280x630 at 150 % shows its whole foot and the page's
  top gap there is 4 px; the phone game bar has the screen's gutter above it. The prize row takes the kit's
  `usePinFit` for whether it stays pinned: nothing visible changes.
- **Kit v0.66.2 (with v0.66.1):** a phone's stage follows a step without stalling (the kit refits from the floor);
  the stage takes the phone's room in sight from the kit (`box.inSight`) and no longer reads the screen's height.
  "All shows" and the tables Cases has are unchanged: Cases has no list area or count-line button of its own.
- **Kit v0.66.0:** the stage takes its arena's box and scale from the kit (`useDrawingBox`) and no longer watches
  the page itself. Nothing visible changes.
- **Kit v0.65.1:** the phone game bar is inset like the rest of the screen; the fold of the result no longer cuts
  the third prize card. The played match hands its seed line to the kit’s report.
- **Kit v0.65.0:** lists cut to whole rows fill their box (the registration board shows more of each card); the
  fold of a scrolling screen no longer cuts a part's heading. The game's own least-rows hook and page sizing are
  gone: the kit does both.
- **Kit v0.64.6:** the website's chat on a phone is no longer one line high with the sheet open.
- **The docked screen's height is the kit's** (D176): the shell's `min-height: 0` on it is gone.
- **Kit v0.64.5:** a phone's result shows its first three placings without scrolling (the reveal follows them where
  it would push them out); a screen that reached the fit's floor while loading grows again.
- **Kit v0.64.4:** a list cut to whole rows is that much lower; a result shows one "More below"; the open phone
  chat sheet keeps its head and a message line at any text size.
- **Kit v0.64.3:** a button is a block whose word breaks only where it is longer than the button. Every button
  row was pictured at the owner's three windows in Chromium and Firefox: no word breaks, none runs out.
- **Firefox, closed cases:** a closed case looks closed; its front's art had been painted one case height up,
  where it read as an open lid.
- **Firefox, the handle and clasps:** a closed case shows them, as in Chromium.
- **My account:** "Download my data" and "Delete my account" no longer touch.
- **Phone prize row:** whole plaques only, none cut at the edge; a chevron says there are more to swipe to.

- **The glide back to the stage runs as smoothly as the way there:** a holder's unopened cases no longer change
  from `div` to `button` when "Back to stage" lets them be selected, which made React draw all thirty pictures anew
  mid-glide (BACKLOG 146).
- **The opened lid shuts while its case flies home** instead of standing open and snapping to the row's angle on
  landing (BACKLOG 147); **spin and flip flights start and end upright**, so a case no longer stands on its head
  or mirrored at the front or on its place (BACKLOG 148).

- **Stage, a prize case at the front:** the screen no longer shrinks to 60 % and the rows are no longer planned twice
  (1.1 s each, no frame drawn): the flight's trail lay outside the stage and the kit's fit counted it; kit v0.64.2
  counts a part clipped by paint containment by its own box, so the stage needs no `overflow-x: clip`. Cases 14, 27 and 29 of the Quick Test seed `sc-n32-30` glide like the
  others (BACKLOG 137).
- **Start page, a guest beside the board:** the card and the development form are not rendered there (D168), not
  hidden by CSS.

- **Result page:** every cell of the reveal grid has the same height: number, gem and, for a prize, the gold ring;
  no artifact's name stands in a cell (D163).
- **Stage and result while they load:** "Loading…", centred, in place of a blank page (D164).
- **Start page, a guest beside the board:** the sign-in box shows all its content with no scrolling at the owner's
  windows (its two link rows are one, its gaps the small spacing); the card and the development form are not drawn
  there; the lobby keeps its two rows (D165).
- **Tools:** `e2e/glide.spec.ts` (frame timing and the machine's load per flight, `docs/notes/glide-2026-12-15.md`),
  `SK_COUNT` and `SK_BOXES` for `e2e/ownerScreens.spec.ts`; the CI workflows pin the kit's v0.64.3; Renovate's
  fastify 5.12.9, eslint 10.17.0, knip 6.55.0 and setup-node 7.2.0.

## Unreleased (documents only)

- **How to check** (D132): `docs/HOW-TO-CHECK.md` holds the exact command for every check and helper
  (unit tests, typecheck, lint, browser specs, the all-sizes test, the servers and the preview, CI, the
  sweep, sk-compare, the installer harness, the website tests); CLAUDE.md and HANDOVER link it.

## 1.2.0-rc.60 (kit v0.63.2, D159)

- **Nothing tells the outcome before the artifact has risen:** the counts of cases and prizes, the prize
  plaques, the confetti, the cue, the name and its meaning follow the front case's artifact (D159).
- **"No show on the stage yet."** shows only where there is no show, no longer while one is loading.
- **"All shows"** says of a show what its card says, at the same moment, a closed registration included.
- **At 1024x600** the start page may scroll as a whole when the card and the list's two rows do not both fit
  (D141, the owner's word).

## 1.2.0-rc.59 (kit v0.63.2, D158)

- **Kit v0.63.2:** the closed chat bar and a plain list's row keep a long name's first ten characters; the
  played match and the comparison take the game's port and folder from `package.json` and check the server's
  build badge.
- **The front case's artifact** stands clear of its lid: it is drawn after its case (it was cut by the lid in
  some states).
- **The artifact's name and meaning appear last again** ("Fallen Leaf", "No prize"): they showed at once at
  "Open", while the case was still closed.
- **The owner badge's medal** is as high as the name plate beside it, no longer a share of the screen (D158).

## 1.2.0-rc.58 (kit v0.63.0, D153 to D157)

- **Owner plates** are placed as their owners are revealed, by the real names; short names stand on one line
  (D153).
- **"Auto" in the host bar:** the Owner step and "Back to stage" follow by themselves after a pause set in the
  admin screen (D154).
- **A shortened name keeps its first ten characters,** everywhere (D155); the prize plaques and the owner's
  medal have their stop points (D156).
- **An opened case is clearly opened:** grey, its lid further open, a larger symbol on its front (D157).
- The build badge (`/healthz`) says which game and which commit runs; the game has its own ports and folders
  on the owner's PC.

## 1.2.0-rc.57 (D151, D152)

- **A clean-up, the look unchanged:** each size and behaviour is set in one place (the repair audit's places:
  prize plaques, phone layout, result page, over-long words, the show row's panel, the stage's strip height,
  the size observers).
- **"All shows"** counts its least height of two rows from the rows themselves, no longer from a guess (D152).
- `master` merged into the branch (its cross-spawn range was on the branch already).

## 1.2.0-rc.56 (D150)

- **The prize plaques follow the ceremony:** each shows its case and winner the moment the ceremony reveals
  that prize; before, every prize not found during the show read "in play" to the end.

## 1.2.0-rc.55 (kit v0.62.0, D146 to D149)

- **The result page fits the owner's windows** (D148): at 1280x630 at 150 % the grid of 30 cases, the three
  prizes and the button stand whole; before, grid and prizes ran under the bottom of the screen.
- **Whole rows** (D147): the registration board and "All shows", where they scroll, show no row cut in half
  above "More below".
- **Demo show** (development only): the admin page's "Start demo show" plays a whole show by itself, 30 cases
  with long made-up names and one case left for a player. It waits while the played match is looking (D149).
- **Played match**: `pnpm play` watches the demo show in every role and window; it runs nightly on GitHub.
  The moving parts are marked for it.

## 1.2.0-rc.54 (kit v0.60.6, D145)

- **The stage does not grow** (D145): a player's stage is drawn at most at scale 1, so its cases and screen are no
  smaller than the organiser's. After a resize the cases are placed on the next frame.
- **The early-end question on a phone with large text** is whole again: its answers stand one under the other where
  the pair does not fit (at 390 px and a 32 px root font it was cut off on the left).

## 1.2.0-rc.53 (kit v0.60.6, D143, D144)

- **The stage screen is half its height or gone** (D143): where the stage lacks height, the docked chat strip gets lower first (never under the kit's 100 px), then the screen keeps its proportions down to half its full height, then it is left out, and only then the cases get smaller.
- **The stage uses its height** (D144): the gap to the chat strip is the kit's smallest spacing, the front edge under the cases is gone and the rows stand on the stage's bottom; name plates no longer run below the stage at 1280x630 at 150 % with 30 cases.
- **Kit v0.60.6 adopted:** "All shows" counts its "More below" strip with the kit's `--sk-scroll-fade-height`; `sk-compare` takes the winners' ceremony with "Back to the call".
- **Tests:** `e2e/stageSizes.spec.ts` holds the new numbers (screen, chat strip, rows on the bottom); `e2e/stageFill.spec.ts` (`SK_FILL_OUT=<dir>`) measures how a full stage uses its height.

## 1.2.0-rc.52 (kit v0.60.5, D142)

- **Kit v0.60.5 adopted** (`5411071`): the "More below" strip is `calc(var(--sk-font-size-small) + var(--sk-space-1))` (1.375rem). "All shows" no longer sets its own strip height (`--sk-scroll-fade-height` override deleted); its room is counted with the kit's tokens (D141 note).

- **Words stay whole at a large root font** (D142): `overflow-wrap: anywhere` is gone from the game's titles, labels, tile and chip names and plaque text (`break-word` instead); the result tiles and list, the ceremony chips, the image picker, the admin buttons and the start page's brand got rem least widths or wrapping rows; a phone plaque with its owner's figure wraps its text under the dot.
- **The players panel** (show row, "Players"): its columns are at most the panel's width (`min(9rem, 100%)`), so a name wraps whole at 320x568 and 32 px instead of being cut at the panel's edge.
- **The lobby spec** counts the kit's strip as the box's bottom border: the strip's words (the box's `::after`) are absent while the box is cut by the window, which made the spec count no whole row there (a measuring defect, not a layout one).
- **The stage at 320x568 and a 32 px root font:** a pinned plaque row that covers half of the scroll area or more is released (`usePlaqueFit.ts`, `data-plaques="free"`), so the board can be scrolled into view; the commitment string wraps or is cut with an ellipsis (full value in the title).
- **Tests:** `SK_WINDOWS_COMPARE=1` adds 1280x630 and 1279x663 to the all-windows list; `SK_PROBE_ONLY` and `SK_PROBE_SCREENS` narrow the sign probe.

## 1.2.0-rc.51 (kit v0.60.4, D141)

- **Kit v0.60.4 adopted** (`ec3fdd6`): the "More below" strip is the scroll box's own border; the game's
  `--sk-scroll-fade` is deleted. The two phone layout rules stay (removal check: "See the result" is cut
  at 320x568 without the ceremony rule, the front badge falls outside the case without the `.centre` rule).
- **"All shows" keeps room for two rows** (D141): the lobby's least height is chrome plus two rows plus the
  strip, in rem; the show card gives way first, the page scrolls only where the card is at the kit's floor.
  `e2e/lobbyRoom.spec.ts` holds the numbers for four roles, six states, six sizes, 16 px and 32 px.
- **Tests:** `e2e/signProbe.spec.ts` runs the kit probe on every scroll-box screen (sizes 1920x950 to
  320x568, 16 px and 32 px) and counts ResizeObserver loop notices, and takes the ceremony's end with "Back to
  the call"; the compare spec cannot take the ceremony (the kit's capture fixes the page clock, so the ceremony
  never reaches "See the result"); `setRootFont` moved into `e2e/windows.ts`.

## 1.2.0-rc.50 (kit v0.60.3, D140)

- **Kit v0.60.3 adopted** (`5b31c3e`): its "More below" strip has a line of its own, the probe names fixed parts over
  one another and content in a collapsed box and waits for animations. No change was needed in the game's code
  to take it; CLAUDE.md links the kit's "Working principles" (K169).
- **The two phone layout rules of SC-N51 stay** (`moments.css`: the ceremony's one-line rows;
  `stageParts.css`: the front layer's side-by-side caption): the kit's strip keeps its line free at the end of a scroll box only, at rest it
  still lies over the foot, and without the rules "See the result" was wholly under it at 320x568 and the owner's
  badge left the stage (the all-sizes test's "front badge" finding).
- **The phone plaques hold their numbers** (`e2e/phonePlaques.spec.ts`): at 390x844 and 320x568, at 16 px and 32 px,
  every plaque at least 40 px and at most 85 % of its row, its text whole, no word broken mid-letters at 16 px. The
  kit's trace of a collapsed plaque does not occur here; `plaques.css` is unchanged.
- **The look-through takes a second picture where "More below" shows** (`e2e/review.spec.ts` `end: true` for the
  start page's board, the owner screen and the ceremony): the box scrolled to its end (`-end.png`).

## 1.2.0-rc.49 (kit v0.60.2, D139)

- **The start card is one line leaner** (`StartPage.tsx` `factsLine`: "12 cases · 3 prizes · 6 owners"), so the live
  and ended cards need no inner scroll at 1024x600; `e2e/startFits.spec.ts` checks the live card's fit mark at
  every desktop window.
- **The result's reveal names only the prizes** (`Result.tsx`: a blank's name is read out and listed under "All
  cases"), so every case shows at 1024x600 without the docked strip cutting the last row.
- **The phone's ceremony and front layer are leaner** (`moments.css`, `stageParts.css`): the shown winners one line
  each, the artifact's name and the prize side by side, so more of them is in sight under the kit's "More below".
- **The phone prize row swipes a plaque at a time** (`plaques.css`): each plaque whole (at most 85 % of the
  row, words wrapped), the commitment on its own line, a soft shadow at the row's end while more follow.
- BACKLOG 108 and 113 closed (D139).

## 1.2.0-rc.48 (kit v0.60.2)

- **Admin lists shows by name; one helper** (`screens/showName.ts`: the name, else "<Season> show") serves the
  lobby and the admin list; the admin row shows the id only as a tooltip. The stage's focus panel stays inside
  the gutters on a phone (`moments.css`); the start card keeps its content height (`flex: 1 1 auto`).
- **`setWindow` keeps its CDP session** (`e2e/windows.ts`): detaching it dropped the size override, so on the
  nightly's runner (and on the PC) the page fell back to 1280x720 while Playwright still reported the window asked
  for; the start-screen test's window check caught it.
- **Kit v0.60.2** (K168): pinned in the four package files. The game no longer tells the fit about a view
  change (the stage's signature is `caseCount:step`, `Stage.tsx`); the kit's fit settles on its own.
- **The start screen with 30 players fits its window** (D137, D138): the card and the board no longer size the
  grid's rows (`contain: size`, `shell.css`), so the page does not scroll; the "All shows" panel shows part of
  its list with the kit's "More below" and scrolls inside its box.
- **"All shows" names each show** (D138): the show's own name, else its season ("Autumn show"); the show summary
  carries `season`.
- **"Download my data"** is fetched by the page and saved as a file; a refusal (a development sign-in has no
  data) is a sentence on the page, never the server's raw JSON (`AccountPage.tsx`).
- **No window measure of the game's own on the stage** (K155): the stage screen takes the box the stage column
  leaves it (`stage.css`, `shell.css`), `--dock-reserve` is gone, the focus panel's width is the bar's, the
  confetti falls to its box's edge. The focus panel's height still reads `--shell-height` (BACKLOG 112).
- **The opening card has no height limit and no scroll of its own** (`moments.css`): v0.60.2 measures a part that
  fills its box at its natural height, so a card limited to a share of the stage scrolled inside itself and the
  fit counted it as hidden content (the sweep found it at 1920x950, 1280x720 and 1024x600).
- **Tests:** the start screen's fit test is its own spec, `e2e/startFits.spec.ts`, and checks that the window is the
  one asked for; it runs in CI's `e2e` job and in the nightly `windows-150` job. `pnpm sheets` makes contact
  sheets of the pictures (`tools/contactSheets.ts`, HOW-TO-CHECK 11b).

## 1.2.0-rc.47 (kit v0.60.1)

- **Four fixes** (SC-N49, D137): no "rank 0" in the header, the account page or the registration board for a
  player without a rank (`roleText` in `ShellBar.tsx`); the artifact sign on an opened case stands clear of
  the case number (`openCase.css`); the phone's front labels show each fact once (`CentreStage.tsx`); the
  look-through captures the ceremony and the result (`e2e/review.spec.ts`).
- **An optional show name** (D137): `name` in the setup form, the contracts, the domain's `ShowSetup`
  and the views; empty means the season's name ("Winter show"); the start card, the opening, the focus bar,
  the chronicle and the result show it.
- **Kit v0.60.1** (K164 to K168): pinned in the four package files. The game's own size rules are gone:
  the px media queries are the kit's view marks (`data-sk-view`, `useDockView`), the short-phone gem sizes,
  `PHONE_BELOW` and the window measures, `grow: false` and `overflow: hidden` on the fitted stage. The start
  screen's lists scroll in the kit's `ScrollBox` (registration board, lobby), the start page fits its
  window, its brand line is visually hidden on a PC. The stage's arena has no minimum height of its own on a
  PC, the studio clips by paint containment, not `overflow: hidden`, and its least height is 12.5 rem: the
  kit's fit marked the stage `scroll` at 1024x600 with 30 cases.
- **The start page of a show in registration is two columns on a PC** (card and lobby left, the board right,
  `shell.css`) so 30 players do not scroll the page; its card is a definite box (the kit's strict
  `overflows` marked a fractional-height card `scroll`). The kit's fit is told what changes after it: the
  stage's signature carries the view (`useDockView`), the arena re-plans synchronously (`flushSync` in
  `useArenaLayout.ts`), a screen at the least height is drawn at a 1.5 display scale (`screenShown`).
  Confetti is clipped by paint containment, the end-show question takes the whole bar, the opening card has
  less padding: none of them counts as cut content for the kit any more.
- **Tests on the kit's windows** (`e2e/windows.ts`): the kit's check sizes plus 1920x1200; 1280x630 and
  1279x663 at 1.5 run only in the nightly job `windows-150` and by hand (`SK_WINDOWS_150=1`, D137 point 9); `data-sk-fit` asserted at every PC size from 1024x600; the start screen's
  no-scroll check is live (D137); the look-through takes `SK_REVIEW_ONLY`.

## 1.2.0-rc.46 (kit v0.59.0)

- **Kit v0.59.0** (K167, switch points in root-font steps): pinned in the four package files; the game
  needed no migration. The sweep with the 32 px root font passed on that commit.
- **The owner's findings** (D136): cones in front of the screen (`Beams` after `Screen` in `StageSet.tsx`); an
  opened case has a brighter glow and the artifact symbol beside its number (`openCase.css`, `mark` on
  `CasePicture`); the prize row always shows names (`usePlaqueFit.ts`, `plaques.css`); plates grow to
  `NAME_TIMES` (3.2) times the ten characters where nothing is near (`plates.ts`); no "Rank 0"
  (`OwnerBadge.tsx`); an empty players panel says "No players have joined yet"; the start card shows the
  show's name with "Live now". Not changed, waiting for kit v0.60.0: the start screen's fit and the
  scrollbar of point 7 (cause: the start screen itself overflows `.sk-docked-main`, not the preview bar).
- **The phone's owner badge keeps the layer's width** (`ownerBadge.css`): with a short name and no rank chip it
  shrank to its words and dropped its plate under the medal, out of the stage at 320x568 (red in CI on
  `e2e/stageSizes.spec.ts`).
- **Tests:** `e2e/stageChecks.ts` (`d136Faults`) in the all-sizes test; `e2e/review.spec.ts`, the look-through of
  every screen into `SK_REVIEW_OUT`.

## 1.2.0-rc.45

- **The studio screen yields before the row cases shrink** (D135): where the arena is too low for the row
  cases at the template's rule, the planner first lowers the screen (down to a screen just shown), then leaves
  it out (the wall, its lights and side walls stay), and the rows' lines move up into the room; only then do
  the cases shrink below the rule. It reports the step as `data-limit` (`rule`, `screen-lower`, `screen-out`,
  `plates`). The all-sizes test holds the screen to the plan's word (as in the template, lower or left out) and
  the row case to the rule unless the plan says `plates`; `findings.json` also keeps the screen's height.

## 1.2.0-rc.44 (kit v0.58.0)

- **Kit v0.58.0** (K157 to K166): pinned in the four package files. The stand-in website now sends a figure
  per member; journey 4 proves the website's own figure (member 7's, `ANA_FIGURE` in `e2e/stubShared.ts`)
  reaches the board. sk-compare is run with `--root`. Two fits have `grow: false`, each a finding: the
  stage's (the kit's growth to 1.5 took it 24 px of height at 1280x720) and the registration board's (grown,
  its card pushed the cases out of sight: none in view at 1920x950, one of two at 390x844).
- **A lower docked chat strip on the stage screen** (D134): `--sk-dock-strip-height: 120px` on the shell
  while the route is the stage (`data-screen`), other screens keep the kit's default. Arena height 1920x950
  490 to 560 px, 900x800 288 to 358 px; 1280x720 350 to 330 px and 1024x600 230 to 222 px (the kit's strip
  was 100 px below 760 px high before; BACKLOG 108).
- **Row cases sized for the show's own number of cases** (D134): the planner no longer caps a show at what
  30 cases get. Case widths for 12 / 24 / 30 cases: 1920x950 115.7 / 108.5 / 86.8 px (was 86.8 for all),
  1280x720 68.2 / 65.0 / 56.8 px (was 56.8), 1024x600 45.9 / 22.0 / 22.0 px (was 26.5 / 25.5 / 26.5), 900x800
  84.7 / 47.6 / 38.1 px (was 13 for all). 30 cases are unchanged at the three larger sizes.
- **The control row on one line at 900x800**: the hint takes what the buttons leave and the controls keep
  their words together (`stageParts.css`); the stage gains 52 px there (arena 358 to 410 px).
- **Plates keep 2 px of play from a lower neighbour's body** (`plates.ts`): 24 cases at 900x800 had a plate
  1.1 px into its neighbour's body.
- **Sweep:** the owner tag's ellipsis is allowed by name like `span.owner-name` (BACKLOG 107 closed).
- **All-sizes test:** the template's rule is that of the show's own count; 72 of 72 views pass.

## 1.2.0-rc.43 (kit v0.57.1)

- **The front case stands up into the front row** (D133): where the free floor in front of the front row is
  too low for it, it takes the lowest foot at which its label and meaning stay inside the arena, over the
  dimmed front row, and the row cases are no longer made smaller for its room.
- **Plates on up to three levels** (D133): a tight row alternates its plates on as many levels as two plates
  of one level need to be a plate and its gap apart (2 px now, was 4), at most three on a PC; every plate shows
  ten characters. On the arc a plate also stands under the body of a lower neighbour that would cut into it.
  Where the front row moves out for the front case and that would put a plate over a lid, it stays instead.
- **Row cases at the template's rule, smaller only by what the plates need** (D133): the planner starts at the
  rule and says why it went below it (`limit`: `rule` or `plates`, the stage's `data-limit`). 1920x950 and
  1280x720 at the rule (86.8 and 56.8 px); 1024x600 at 25.5 to 26.5 px and 900x800 at 13 px, where the
  stagger and the lids need the arena's height. The least case is 20 px (was 36); the stage's `max(36px)` on
  the case's width is gone.
- **A case's button is never narrower than the kit's target size** (`--sk-floor-target`, D114): the sweep
  found the buttons of the 13 to 26 px cases 20 to 21 px wide at 900x800 and 1024x600 (`small control`);
  the picture stands centred in the wider button.
- **The tag's name line** is as high as the show font's letters (1.3), so a short name is not clipped at a
  32 px root font (the sweep's `cut text` on "bot-9").
- **All-sizes test:** the row case at the rule or under it where `data-limit` says `plates`; the front
  case's label and meaning inside the arena (in place of its body on the floor); plate levels in the
  placement check (`e2e/stagePlates.ts`); 72 of 72 views pass.

## 1.2.0-rc.42 (kit v0.57.1)

- **Row cases at the template's size where they fit** (D131): 1920x950 now plans its cases at the
  template's rule (86.8 px, was 77.5). The plate's width rule drops its 0.3 em of slack (7.9 em of the plate
  text, was 8.2). Where no plan fits, the planner takes the largest case at which the idle rows hold and the
  front case and the owner tag stand, before the least case. No count gets larger cases than 30 do.
- **The front case on the free floor** (D131): its body stands on the floor in front of the front row; the
  front row makes room by the least C that clears it where such a C exists, else it stays and the front
  case lies over it. While a case stands open at the front, the front case and the owner tag may lie over
  the dimmed rows (owner decision of 2026-12-08); the held plates keep their idle widths.
- **The owner tag beside the front case** (D131, K155): it stands on the floor beside the front case's
  labels, never under the front case's lid or artifact; its medal is a share of the arena's height, its texts
  are in the kit's fit sizes, a long name ends in an ellipsis on one line. The stage's container query is gone.
- **Small findings:** the ajar gap glows stronger, with the latches open; "No prize" is readable in dark.
- **All-sizes test:** the front case's body on the floor in front of the front row's feet, the row case
  within 10 % of the template's rule, and on a PC the front case's labels inside the arena; the front case
  and the owner tag may lie over the dimmed rows (each such overlap is kept in `findings.json` as
  `allowed`). New script `pnpm e2e:sizes`, the only way to start it.

## 1.2.0-rc.41 (kit v0.57.1)

- **Ajar lids in the rows** (D130): an opened case standing back in its row shows its lid only slightly
  ajar (its edge at most 0.2 case widths up), with the case's glow in the narrow gap; the artifact stays
  out of sight. Only the case at the front opens fully. The planner takes the lid's reach from the same
  drawing (`caseReach.ts`).
- **The rows part by what they need** (D130): the template's lines are the least distance between the
  rows; where the back row's plates and the ajar lids need more room, the back row rises as far as the
  screen keeps 0.26 H and the front row drops by the rest, exactly that much, at every PC size.
- **One style for every PC size** (D130): variant b for 1024x600 is dropped, and so are the smaller risen
  gem on a low PC window and SC-N43's dev-only ways; the phone keeps its own layout.
- **Stricter all-sizes test:** the pill's text no larger than the label's, no text under the kit's small
  size, the screen's bottom at 0.26 to 0.30 H, nothing over anything else at any size; a found overlap
  names its size in px. The test no longer empties the folder it writes its pictures to.
- **Journey 1 no longer reads the held meaning:** the unclaimed show read the front's meaning before it
  was revealed, took the empty placeholder for a found prize, and then missed the plaque (and left its
  show live for journey 2); it now waits for the revealed meaning.

## 1.2.0-rc.40 (kit v0.57.1)

- **Kit v0.57.1** (D129, K154): the route clears all ten identity headers on the way in and copies them
  from the sign-in's answer; Cases keeps no header list of its own. The installer test checks the ten on
  nginx and Caddy. Cases is installed on no server, so no installer re-run is needed.
- **Half-open lids in the rows** (D129): an opened case standing back in its row shows its lid half open,
  the artifact still visible; only the case at the front opens fully. The planner takes every lid's
  reach from the drawing's own geometry (`caseReach.ts`).
- **The template kept** (D129): both rows stay on the template's lines (within 0.015 H), the studio screen
  ends between 0.26 and 0.30 H, the front case is 1.7 row cases; nothing gives the composition up to make
  room.
- **Plates right under their case** (D129): at most 3 px under it; a staggered row's low plate stands one
  plate line under its neighbours' plates.
- **The owner tag** (D129): the name at the lead size at every size, the whole player figure filling its
  circle; the tag stands at the lower left, else centred below the front case, never over a case or
  plate. Its measure no longer stretches to the stage's height.
- **Every view proved, no exemption:** `e2e/stageSizes.spec.ts` holds all 72 views to every assertion,
  and on a PC to the template's lines and sizes. 1280x720 (24, 30 cases), 1024x600 and 900x800 do not
  fit the template yet (needs the owner's word, HANDOVER).

## 1.2.0-rc.39 (kit v0.57.0)

- **Opened lids never cover another case** (D128): the rows move apart as far as the lids need; the back
  row may rise to the arena's top.
- **Staggered plates** (D128): where neighbouring owner plates would show fewer than ten characters, every
  second one stands a line lower, on the PC and on the phone (at most five cases to a shelf there).
- **The player figure** (D128, kit K153): the website's figure of each player, beside the name in the
  prize row, the players, the registration board, the chronicle and the result; whole in the owner tag
  in place of the season figure, and laughing in the ceremony. The stage's small owner plates show the
  name only. A member without a figure gets the website's random one; it is in the data download.
- **Kit v0.57.0.** Master takes cross-spawn in the range `>=7.1.0 <9` (PR #21) instead of Renovate #18.
- **Every size proved in CI:** the stage at six sizes, light and dark, 12, 24 and 30 cases, idle and with
  a case at the front (`e2e/stageSizes.spec.ts`).

## 1.2.0-rc.38 (kit v0.56.0)

- **The meaning pill** under the front case is the size of the artifact's label (D127): the same text
  token and height (16 px text, 19 px high; it was 20 px and 40 px).
- **Fewer cases spread over the full rows** (D127): a show of 24 cases keeps the size planned for 30 but
  stands across the whole bench and front row, the outermost cases at the rows' ends.
- **Each owner plate stands right under its own case** (D127), centred, in both rows; where room is short
  a plate grows narrower instead of moving aside, and the rows shift by at most 0.03 of the arena's height
  to make room. The name is at the kit's small text token (14 px), no longer the body token.
- **The flight leaves its place with the first frame.** The case no longer shows at the front before it
  flies (the development build ran the arrival twice); on "Back to stage" it no longer shows in its row
  for a moment, nor drops before it flies home, and it lands exactly on its place.
- **A smoother glide:** the row cases glide by their plan's spots without reading the page, React draws
  nothing while they move, each case carries one animation (the dimming moved to its body), and the
  lighter picture lasts until the longest flight is over. 30 cases at 1920x950 (production build): the
  longest frame 100 to 200 ms instead of 183 to 400 ms, frames over 50 ms 2 to 6 instead of 6 to 10 per
  leg.

## 1.2.0-rc.37 (kit v0.56.0)

- **The stage of design F (D126):** one composition for every PC size, scaled to the arena's height: the
  screen on the wall, the bench's back edge, both rows' feet, the spot and the lit edge at fixed shares of
  it, the rows a little lower at their ends. No tables anywhere: a case stands over its soft shadow. The
  back row's plates stand over their cases.
- **The front case** is 1.7 times a row case and stands on the spot just below the back row's feet, its
  label and meaning under it. While a case is open nothing moves but the front row making room.
- **The slim prize row:** one plaque per prize, a dot in the season colour, the number, the name and the
  state; up to 10 in one line on a PC, never sideways; more take a second line (at most two, one on a
  screen under 700 px high, the rest scrolling down in the row). A plaque narrower than its text shows the
  dot, the number and "in play", "owner next" or the winner. The count "x of y found" and the images are
  gone from the row; the commitment stays at its end.
- **The phone:** rows of five on shelves; the screen scrolls down while the prize row stays above (each
  plaque short, a tap shows the full name, more prizes swipe sideways); an opened case stands over the
  dimmed rows in sight with the owner's badge under it; the opening and the ceremony stand above the rows.
- **The owner's badge** on a PC follows the stage's height, so on low windows it stays under the front
  row.
- **The most cases is 36** (900x800 binds; 1024x600 holds 44). BACKLOG 105 closed.

## 1.2.0-rc.36 (kit v0.56.0)

- **The stage of design D5/D6 (D125):** a raised stage with a curved front edge, a glowing light strip, a
  front face and a lit spot; a curved bench along the back for the back row (14 of 30), its end walls,
  panelled face and lit edge; the wall ends at a skirting line under a framed screen with the emblem, a
  truss with lamps and light cones and two glowing pillars. The rings and the curved podiums are gone:
  where tables cannot hold the cases they stand directly on the stage.
- **Selection:** the back row never moves; the front row makes room, each case moving away from the
  middle in its own order. The front case stands on the spot with its label and meaning under it; its
  risen artifact is at most 0.6 case widths, so it stays clear of the back row.
- **The owner's badge** replaces the black lower third: a round medal with the season figure of the found
  artifact (the four for "all four") flies in with a soft trail, beside it the orange plate "Case N
  belongs to <name>" with the rank. On the phone it stands above the centre case at the full width, the
  plate under the medal where both do not fit side by side.
- **Plates:** owner names keep ten characters at 1920x950 and 1280x720 (the cut "●t" is gone); plates drop
  by whole lines.
- **Open:** at 1024x600 thirty cases do not keep every rule of the new stage (the screen goes, the risen
  artifact stands before the back row, plates are cut); the most cases stays 32 until the owner decides.
- Renovate: jsdom 31.0.1 and cross-spawn 8 (the override keeps its 7.1.0 floor).

## 1.2.0-rc.35 (kit v0.56.0)

- **Kit v0.56.0 adopted**, pin and lockfile: the privacy page's list already shows its bullets without the
  kit's plain.css, which the game does not load; nothing opt-in imported. Nothing looks different.
- **The sweep is parted by the kit:** v0.56.0 counts the screens over all `sweep` calls of a run, so the
  game's own split (`e2e/sweepPart.ts`, its test and `shard: ''`) is gone. Each part still lists the
  screens it walked in `walked.txt`, written at a screen's first look; `.github/workflows/sweep.yml`
  follows the v0.56.0 template.
- **Check tiers (K150, D124):** CLAUDE.md takes the kit's four tiers. In CI the job `changes` (the kit's
  changes.yml) lets a docs-only change run only the docs job (with the changed files' format check) and
  the security job; the production image is built and scanned only when a Dockerfile, a compose file or
  the lockfile changed, and every night in `browsers.yml` (one copy of its steps in
  `.github/actions/image`).
- **knip (K151, D124):** knip 6.49.0, `knip.json` and the nightly report `.github/workflows/knip.yml`. Its
  first run's findings were fixed: 40 exports used only in their own file are no longer exported, an unused
  type is gone, and `packages/ui` no longer lists `@sc/contracts`, `react-dom` and `@types/react-dom`.
- Merged on master in this run: the minimatch security override (#10), upload-artifact v7 (#16) and
  @fastify/static v11 (#17); master is merged into this branch.

## 1.2.0-rc.34 (kit v0.55.0)

- **Kit v0.55.0 adopted**, pin and lockfile only: its ball, caption, plain list and bare panel are opt-in
  and not imported, so nothing looks different.
- **The cases are drawn with fewer parts while they glide** (BACKLOG 103 proposal 3, `stage/glide.css`):
  from a flip until the travel time is over the stage carries `is-gliding`, which hides the inside faces,
  the glow, the latches, the handle and the front's marks; at rest the picture is unchanged. Frames over
  50 ms in the production build fell from 39 to 29 moving away and from 53 to 46 on the return (3 runs
  each). Spreading the thirty starts over six frames (proposal 2) was measured and not built.

## 1.2.0-rc.33 (kit v0.54.0)

- **Kit v0.54.0 adopted** (pin and lockfile in the root and the three packages that use it): "More below" is a
  fade (the game has no scroll-box styling of its own to remove), the start title is limited by the window's
  height, the sweep can run in parts (K145). Nothing else in the game changed.
- **The sweep runs in three parts (D123):** `.github/workflows/sweep.yml` (landed on master on its own, PR #12)
  walks three parts side by side and merges them in a summary job, each part naming its blob report (PR #13);
  the engine.io override (GHSA-c8pq-854x-25q2) is on master too. The screens spec divides its own walks
  among the parts (`e2e/sweepPart.ts`: it calls the kit's sweep once per screen) and lists them in
  `walked.txt`. The full sweep takes about 11 minutes.

## 1.2.0-rc.32 (kit v0.53.0)

- **The full sweep runs on GitHub by hand only (D123):** `.github/workflows/sweep.yml` takes the branch and
  an optional `checks` list, uses the shared setup, runs up to 120 minutes, keeps the report and the
  pictures, and has no nightly run. No game code changed; the glide in the production build was measured
  (BACKLOG 103 stays open).

## 1.2.0-rc.31 (kit v0.53.0)

- **The emblem on the studio screen is much more transparent** (opacity 0.15 in both themes, D122); its
  size and the screen's glow are as built.
- **Cut text at the PC sizes (BACKLOG 104):** the opening card is never taller than the stage and scrolls
  inside itself (`stage/moments.css`); the front case on a short stage stands at least 0.35 rem above the
  stage's foot (`stage/front.css`); the meaning pill is one line up to 20 rem like the label (a prize named
  "Golden Ticket" no longer wraps at a narrow front case and pushes the label above the stage); the front
  case's width is chosen with its foot and half a label line counted (`stage/frontBox.ts`,
  `stage/useArenaLayout.ts`: at the 32 px root font the old block was 17 px too small). Measured at
  1920x950, 1280x720, 1024x600 and 900x800, 16 and 32 px, fresh load: no text is cut.
- **The return glide is translate-only** (the size change applies at the start, `stage/flip.ts`), and the
  cases, their pictures, the studio set and the podiums are drawn again only when they changed
  (`memo`); the glide cancels its own animations instead of asking the page for all of them.

## 1.2.0-rc.30 (kit v0.53.0)

- **The circle of single tables is the only stage look (D122):** the steps and desk looks, the setting
  "Stage look" (`presentation.stageLook`), `stage/rowsPlan.ts`, `LookArt.tsx` and `stageLook.ts` are gone;
  a stored `stageLook` is ignored when read. Cause of the 4 Dec collapse (all cases at the arena's centre):
  a show stored before the setting existed replayed without the field, so the look was undefined and the
  planner returned no positions; the planner now always places every case.
- **The studio is one large softly glowing screen with the game's emblem,** darker side walls, the truss and
  spotlights as before (`stage/StudioSet.tsx`).
- **30 cases fit at every PC size:** up to three rings (`stage/arc.ts`, `stage/ring.ts`: boxier rings on a
  low stage, inner rings give up only where they meet an outer one), shorter legs, and where single tables
  cannot hold 30 cases (1024x600) curved podiums (`stage/podium.ts`, `stage/Podiums.tsx`); an opened case
  keeps its headroom at the arena's top.
- **The cases' glow is a painted halo, not thirty filters,** which cut the frames over 50 ms of the glide
  (measured in a headed Chromium with the GPU, docs/NIGHT-2026-12-03-kit-0.49.2.md, SC-N32 piece 5).
- **Quick Test seed `sc-n32-30`** (30 cases, 3 prizes, a bot in every case); the most cases stays 32.

## 1.2.0-rc.29 (kit v0.53.0)

- **Kit v0.53.0 adopted;** the project's command guard now judges substitutions and backticks, and the
  `minimatch` override is `>=11.0.10 <12`.
- **The dev stack shows what production shows (D121):** `pnpm dev` starts the kit's stand-in website
  (5380) and proxies `/embed`, so the chat dock and call place are there (`apps/web/devSite.ts`).
- **The stage is a studio (D120):** a set behind it (`stage/StudioSet.tsx`), redrawn taller cases
  (`stage/CasePicture.tsx`, ratio 1.45 on steps and desk), every game text size is the kit's token.
- **Three looks, one setting ("Stage look", `presentation.stageLook`):** steps (default), desk and tables
  (`stage/rowsPlan.ts`, `stage/LookArt.tsx`, `stage/stageLook.ts`); every size is planned for at least
  30 cases; the box model moved to `stage/caseBox.ts`.
- **The PC stage never scrolls:** the arena has no scroll bar on a PC and the stage takes what the screen
  leaves it (its 22 rem minimum went); the front case's width fits the arena's height
  (`e2e/noScroll.spec.ts`).
- **The cases glide as a FLIP of `transform`** (`stage/flip.ts`); the empty case's artifact is opaque.
- **The most cases is 32 (was 31),** bound by 1024x600 with the dock.

## 1.2.0-rc.28 (kit v0.52.1)

- **The PC stage holds more cases without scrolling (D119):** while no case is selected the half
  circle is planned over the whole arena, the front's hollow included; with a case selected the
  others move to a plan clear of its box and return after Back to stage (`stage/stagePlan.ts`
  `planIdle`/`planStage`, `stage/useArenaLayout.ts`).
- **Tables get shorter legs where room is tight** (0.62 down to 0.25 case widths) before a case
  shrinks (`stage/studio.css`).
- **The prize row slims** to one line per prize on windows 800 px high or less (`stage/plaques.css`).
- **Owner plates up to ten characters wide,** clear of every case picture and other plate
  (`stage/plates.ts`); the phone's rows moved to `stage/phonePlan.ts`.
- **The most cases is 31 (D119, was 25):** binding size 1024x600; 1280x720 holds 50, 1920x950 99.

## 1.2.0-rc.27 (kit v0.52.1)

- **The stage is repaired to match design C (D118):** each case's table has a visible top (at least
  1.1 case widths), leg and foot behind the opaque case (`stage/studio.css`); the half circle is
  planned from the arena's box alone, with up to five rings, and the case size is the largest at
  which every case with its table and plate fits without overlap, monotone in the arena's size and
  never in the count (`stage/arc.ts`, `stage/stagePlan.ts`); the front case's hollow is sized from
  its measured parts (`stage/frontBox.ts`, `stage/frontGhost.ts`), so no case lies under it (BACKLOG
  98 closed). `tokenSizeFor` is gone.
- **The owner's plate always shows the name** (ellipsis to the room, the full name as accessible name
  and title); the dot-only rule is gone.
- **A phone shows straight rows** that fill the arena's height, as many columns as fit, scrolling
  down, never sideways (`stagePlan.ts` `planPhone`).
- **The most cases is 25 (D118, was 36):** measured again at the five sweep sizes in both themes;
  the binding size is 1024x600. 1280x720 holds 40, 1920x950 99, the phones all.

## 1.2.0-rc.26 (kit v0.52.1)

- **The stage is rebuilt as "design C" (D113, D117):** it follows the app's light and dark theme
  (`stage/studio.css`: wall, floor, spotlight, wood and velvet tokens per theme); ten case models
  (`stage/caseModels.css`) chosen per case from the show's id and the case number
  (`stage/variety.ts`); each case stands on its own small table; the owner's name is a plate with
  a colour dot, the dot alone where the cases are narrower than a name needs.
- **Flights and openings vary per case (D116):** five flights with a golden trail (`stage/flight.ts`,
  `stage/travel.ts`), three ways of opening (snap, slow, stuck, `stage/caseOpening.css`), a speed
  factor of 0.65 to 1.35 per case around the settings' averages; velvet lid lining; the prize's name
  and "Prize N" under the rising artifact; reduced motion moves the case straight in 200 ms. The
  case at the front is sized from the measured box and from the free height on a phone
  (`useArenaLayout.ts` `fitFront`); BACKLOG 96 is closed, what stays is BACKLOG 98.
- **Artifact images (D115):** twelve silhouettes (`stage/artifactImages.ts`), a default per slot,
  an optional `image` per artifact and `blankImage` in the settings (no migration), a picker in the
  admin settings (`screens/ImagePicker.tsx`).
- **Prize plaques replace the scoreboard** (`stage/Plaques.tsx`, `plaques.css`): image, name,
  "Prize N" and the state of its case; `Scoreboard` is removed.
- **The most cases is 36 (D114):** measured at the five sweep sizes (the binding one is 1024x600);
  one source, `CASES_RANGE` in `packages/contracts`, for the setup limit and the form; stored
  settings above it are clamped when read (`apps/server/src/settings.ts`). Tokens shrink down to 40
  px where many cases need it (`arc.ts` `tokenSizeFor`). This lowers D3's 99; the default 24 stays.

## 1.2.0-rc.25 (kit v0.52.1)

- **The app header stays during a live show (D110),** as in Seasonal Bingo Royale: the emblem, the
  way back in website mode, the menu, the account and the theme are on every screen, and the kit's
  focus mode (`useFocusMode`) is no longer used. The show's buttons (Sound, Applaud, Players, Full
  screen, and for the direction holder on a phone the direction panel) and the facts "cases left",
  "prizes left" and "Your case N" are one row directly above the stage, the kit's `GameBar` without
  `back` and `lead` (`shell/FocusBar.tsx`, drawn by `stage/Stage.tsx` inside a `stage-column`). Full
  screen shows the stage with that row, never the header; the emblem in the bar's lead (D108) is
  gone with the lead. The `.focus-lead` and `html[data-sk-focus]` rules are removed.
- **An organiser or admin can take the direction over (D111):** "Take over the direction" in the
  stage's direction line (`stage/TakeOver.tsx`), asked first; the server moves the direction at once
  whether or not the holder is connected (`takeOver` command, `tookOver` event,
  `direction:takeOver` message, `apps/server/src/directionHandlers.ts`, split out of
  `realtime.ts`). The former holder is told "You no longer direct this show." and watches as a
  viewer. Players and guests never see it. `e2e/journey7.spec.ts` runs it in the six browser
  projects.
- **The development sign-in returns the same account for the same name and role (D112),**
  replacing D24's fresh account per sign-in; the real sign-in is untouched.
- **`engine.io` is overridden to 6.6.13 or later** (GHSA-c8pq-854x-25q2, D97), found by the local
  audit.

## 1.2.0-rc.24 (kit v0.52.1)

- **The stage's half circle is back (D107):** the cases stand on one to four concentric half
  ellipses, two rings up to 32 cases, laid out in pixels from the measured boxes
  (`stage/arc.ts`, `stage/useArenaLayout.ts`) so that no two cases overlap at any size; the rings
  fill the stage's width and height and the case at the front keeps the hollow at the arc's foot.
  `e2e/stageOverlap.spec.ts` keeps measuring (the sheet's SC-N26 table). The three straight rows of
  `1.2.0-rc.23` are gone.
- **The game's emblem before the name in the focus bar (D108),** in the kit's `lead` part of the
  game bar.
- **A failed read of the signed-in user is retried (D109):** the page stays loading and asks
  api/me again every 2 s, so an organiser whose page loaded while the server was restarting gets
  the direction bar back without a reload (`lib/session.ts`).

## 1.2.0-rc.23 (kit v0.52.1)

- **Owners are secret until their Owner step (D103):** the server sends a case's owner (id, name,
  steps, rank) to a player or a guest only once that case reached its Owner step, the result
  included; a player always gets his own case. The show view carries a new `players` roster (names
  sorted alphabetically, a case number only for a revealed case). The stage, the scoreboard and the
  players' panel read the same rule (`stage/ownerRule.ts`); the registration board after the close
  shows no owner but the viewer's own. The direction holder's view and the claimants during
  registration are unchanged.
- **The player's own case (D104):** "Yours" under it on the stage until its Owner step, and the fact
  "Your case N" in the focus bar.
- **The start card's emblem lies inside its circle (both themes)**, no new asset (`BrandLogo`
  `emblemOnly`).
- **The stage's cases do not overlap (piece 3):** rows spread edge to edge over the stage's height,
  laid out from measured boxes (`stage/arc.ts`, `stage/useArenaLayout.ts`); the case at the front
  keeps its column free. `e2e/stageOverlap.spec.ts` measures overlaps by element boxes: 207
  overlapping pairs over 54 size and state rows before, none after.
- **No Chat button in the focus bar (D106)**; the dock's own bar stays and shows the unread count.
  `apps/server/dev.env` no longer sets `SC_CHAT_ORIGIN`, so the dev server runs standalone (D105);
  the README says how to set it when the website's dev server runs.

## 1.2.0-rc.22 (kit v0.52.1)

- **Kit v0.52.1 (with v0.52.0):** the pin moves in all packages and the lockfile. The result's first
  part follows the box it scrolls in, so the 8 px finding of SC-N23 is gone with the game's
  `<main>` wrapper as it is (BACKLOG 92). `mappedRoles(who)` is called without options, so the
  `tester` role stays off (v0.52.1); the test rounds (K139) are not built (BACKLOG 93).
- **The capture test's data is fixed:** the server's times and show ids carry `data-sk-volatile`
  (`Result.tsx`, `ArtifactTable.tsx`, `Lobby.tsx`, `Admin.tsx`); no visible change.

## 1.2.0-rc.21 (kit v0.51.0)

- **Kit v0.51.0 (with v0.49.3, v0.50.0, v0.50.1):** the pin moves in all packages and the lockfile.
  v0.50.1 (K138 amended): the kit measures the first three placings by their real row height, so
  `NOT_WHOLE_AT_32` and the floors by size and font are gone from `e2e/sweepSettings.ts` (one floor
  with `first: true`, least 3), and the compact placings of SC-N22 are gone from `result.css`.
  v0.50.0: the preview signs in three members ("Preview Tester" too; the README and HANDOVER say
  three). v0.49.3: the game's own scrolling boxes stay as they are.
- **The kit's before/after capture (K140):** `e2e/compare.spec.ts` calls `captureScreens` with ten
  screens of the sweep that stand on their own, each building its state again; it does nothing
  without `SK_COMPARE_OUT`. `sk-compare` has to be told to put the spec into the base clone (the
  old kit has no `captureScreens`), see the SC-N20 sheet's SC-N23 section.
- **Open:** the sweep finds the result's first part 8 px past the docked screen at six sizes at 16 px
  (a kit finding, SC-N20 sheet).

## 1.2.0-rc.20 (kit v0.49.3)

- **Kit v0.49.3 (K138):** the result keeps its first three placings wholly in view. The sweep floors
  them (`e2e/sweepSettings.ts`, `RESULT_FLOORS`: `first: true`, least 3, at 16 px at every size and
  at 32 px at the sizes where the rows hold). The placings' rows are compact where the kit's result
  is one column (`result.css`, a container query on the kit's `sk-result`): the small text, tight
  padding and lines. The sizes at 32 px where they still do not hold are named in the spec and
  reported (SC-N22 sheet). The sweep takes `SK_SWEEP_ONLY` (a comma list of screen names) beside
  `SK_SWEEP_CHECKS`, for a narrowed re-check of one screen.

## 1.2.0-rc.19 (kit v0.49.2)

- **"Back to the call" ends the stage ceremony too (SC-N21, D101):** the kit's `BackToCall` stands
  in the ceremony's end paragraph after "See the result", with the call id the result page gets
  (`App.tsx` → `Routes` → `Stage` → `Ceremony`, prop `call`); nothing is drawn without a live call.
  The two buttons sit side by side with a gap (`moments.css`). `Stage.tsx` gave its case arena to a
  small `Arena` part (the function limits). Two tests in `moments.test.tsx` (with and without a call).
- **The game's name for the kit's frames:** `ResultFrame` and `StartCard` were given
  `game="mini-games"`, the kit's name for another game; both say `cases`.
- **A test made steady:** `ShellBar.test.tsx` waits up to 5 s for the lazily loaded dev tools (it was
  red once in a full parallel run, green alone).

## 1.2.0-rc.18 (kit v0.49.2)

- **The checks and the documents of SC-N20 (pieces 3 to 6):** the preview's and the dev server's
  WebSocket measured (no `WebSocket connection ... failed`, socket.io stays on its WebSocket; the dev
  server logs a `postMessage` origin error of its chat frame, 5380 against 5470); BACKLOG 74, 90
  and 91 closed (the nightly Browsers run of 2026-12-03 on master green; the kit's v0.49.1 and
  v0.49.2); the sweep once on the pin: no finding and no named allowance but the confetti. The sheet
  is docs/NIGHT-2026-12-03-kit-0.49.2.md. No code changed.

## 1.2.0-rc.17 (kit v0.49.2)

- **Kit v0.49.2 (SC-N20 piece 1; the tag was there at 07:07 UTC on 2026-12-03, v0.49.1 and v0.49.2
  in one pin):** the result's headline is never cut (v0.49.1) and the result is one column below
  42 rem, so the reveal never gets 0 px (v0.49.2, K137). Both named allowances in
  `e2e/screens.spec.ts` are gone (`cut text: [result-first] h1 "The winners"` and `axe:
scrollable-region-focusable: .sk-result-reveal`); the sweep of piece 6 is what answers. No
  `@container` rule in the game, no ops bundle pinned: nothing else to take. Neither release
  declares the scaled text tokens outside a fitted root, so the fallback form
  `var(--sk-fit-font-size-X, var(--sk-font-size-X))` stays.

## 1.2.0-rc.16 (kit v0.49.0)

- **The sweep's `checks` input (SC-N20 piece 2, kit v0.49.1 template):** `.github/workflows/sweep.yml`
  has the `workflow_dispatch` input `checks` (a comma list of probe, floors, axe, contrast; the
  nightly run has none and stays full), refuses anything else and hands it over as
  `SK_SWEEP_CHECKS`; `e2e/screens.spec.ts` passes it to the kit's `checks`. A narrowed re-check is
  `gh workflow run sweep.yml -f checks=<kind>` (CLAUDE.md "How we check"). The report line "Test
  timeout of 90000ms exceeded" came from the game's own `timeout: 90_000` in
  `e2e/playwright.config.ts`: the project `screens` has the hour its spec means now.

## 1.2.0-rc.15 (kit v0.49.0)

- **The checks of SC-N19 (piece 3):** the sweep found 97 + 109 + 31 + 140 + 578 texts off the
  tokens, all of one kind: the scaled tokens `--sk-fit-font-size-*` exist only inside a fitted
  root (`data-sk-fit-scale`: the stage and the board), so on the result, the admin and the other
  docked screens the sizes of piece 2 fell back to the inherited one. Fixed in the form: `result.css`
  uses the plain tokens (`--sk-font-size-*`; the result is no fitted root), and the declarations that
  a screen outside a fitted root can reach (`shell.css` h2, `artifact.css`, `board.css`, `case.css`,
  `.ceremony-slot`) read `var(--sk-fit-font-size-X, var(--sk-font-size-X))`, both the kit's tokens,
  no formula of the game's own. Three sizes outside the form joined them: `.sign-in label,
.admin-setup label` (0.95rem), `.result-reveal` (15px) and `.ceremony-slot` (15px) are the body
  token. The one allowance for the reveal box (`axe: scrollable-region-focusable`) is back: the
  kit's v0.48.1 fix looks at the box's height only, and at a 32 px root font on 900x800 and 1024x600
  the reveal's column is 0 px wide (BACKLOG 91).

## 1.2.0-rc.14 (kit v0.49.0)

- **Kit v0.49.0 (SC-N19 piece 2, D100):** the pin moves from v0.48.1. All 19 scaled font sizes of
  the form `max(var(--sk-floor-*), calc(var(--fit, 1) * Npx))` (board, result, shell, artifact,
  front, moments, scoreboard, stage, stageParts, and the room above a risen case in `case.css`)
  are now the kit's scaled tokens `--sk-fit-font-size-small`, `-body`, `-lead` or `-title`,
  whichever is nearest to N at a 16 px root font (the sheet `docs/NIGHT-2026-12-03-kit-0.49.md`
  has the table). The case number (`.cp-number`) keeps its size and is declared as
  `intendedTextSizes` with D100. `OWN_SIZES`, `FITTED` and their allow lines are gone from
  `e2e/screens.spec.ts`. Closes BACKLOG 88.

## 1.2.0-rc.13 (kit v0.48.1)

- **Kit v0.48.1 (SC-N19 piece 1):** the pin moves from v0.48.0. The result's reveal box is a Tab
  stop and a named region ("The reveal") while it scrolls, which answers the finding of SC-N17
  (BACKLOG 89): the sweep's allowance for `axe: scrollable-region-focusable: .sk-result-reveal`
  is gone. The game sets no `tabIndex` on the reveal (the `tabIndex` in `RegistrationBoard.tsx`,
  `Scoreboard.tsx` and `Stage.tsx` are its own scroll areas), and its reveal list has an
  `aria-label` but no heading, so `revealLabel` is not passed and the default stays.

## 1.2.0-rc.12 (kit v0.48.0)

- **The checks of SC-N18 (piece 6), on the final tree:** the audit is clean; journeys and
  accessibility in Chromium 8 of 8; the sweep once: one finding, the kit's result headline cut at
  32 px on 1024x600 (BACKLOG 90), now allowed by name in `e2e/screens.spec.ts` with the kit's
  `file:line`; the stage has none. The preview as host and as player and the development server
  were walked once in a fresh browser: no console error. Nothing else changed in the game.

## 1.2.0-rc.11 (kit v0.48.0)

- **Kit v0.48.0 (SC-N18 piece 5):** the pin moves from v0.47.0. The Renovate rule for the kit is
  the one in ADOPTION.md, "Renovate and the kit", after the group rule; it replaces the game's own
  rule, which differed (a group of its own, "seasonal kit", on its own schedule): the kit is now in
  no group and never automerged, and its PR follows the weekly schedule and the three days' wait of
  the other updates. The game has no bar of its own for the back link (`FocusBar` gives the kit's
  `GameBar`), so `inBar` is not needed. `dry_run` of the release image and the ops bundle wait with
  BACKLOG 86 (the way to the server). The sweep's allowance for `.sk-result-reveal` stays (kit,
  unfixed at v0.48.0: `src/react/ResultFrame.tsx:99`; v0.48.1 fixes it, not taken without the
  owner's word).

## 1.2.0-rc.10 (kit v0.47.0)

- **Kit v0.47.0 (SC-N18 piece 4):** the pin moves from v0.46.0. The call slot is now the dock's
  last child and the view is kept across layout and theme: the game styles neither
  `.sk-chat-dock-row` nor `.sk-call-slot` (no match in `apps/`), so there is none to fix and
  nothing to change. The offers `ScrollBox`, `checks` and `sharedSetup` are taken by none. The
  frame's own fix for `.sk-result-first` at large text needs nothing: the game has no rule for
  it and lays out no `.sk-result` of its own. The sweep's axe now waits where a fade runs; any new
  finding there is fixed in piece 6.

## 1.2.0-rc.9 (kit v0.46.0)

- **Kit v0.46.0 (SC-N18 piece 3):** the pin moves from v0.45.0. `sk-preview` signs in two members
  by default, "Preview Host" and "Preview Player", at `/preview/` with a bar to change member; the
  game had no `--role` argument, and its `--can-host` is gone from the command so the pair comes
  (a host cannot pick a case, only a player can). `README.md` "The local website-mode preview"
  matches the kit's ADOPTION.md, "The local preview" for Cases (the variables, the pair, the
  address per member, how a show reaches its result, `startPreview`). The wait page and the empty
  account feed need nothing; the game has no account-feed workaround to drop.

## 1.2.0-rc.8 (kit v0.45.0)

- **Kit v0.45.0 (SC-N18 piece 2):** the pin moves from v0.44.1. The kit's PC backup standard (K133)
  and its shared Windows pull script (`ops/pull-backups.ps1`: `-LocalDir`, `-KeyFile`, `-Keep` 30,
  `-LogFile`) are for "every game on its way to the server": nothing is built here, it is noted in
  BACKLOG 86 (waits for the server). No change to the game's code.

## 1.2.0-rc.7 (kit v0.44.1)

- **The stage at a large root font (SC-N18 piece 1, D98):** the desktop stage scrolls as the phone
  one does (`.stage-screen { overflow-y: auto }` at every width, `stageParts.css`), the studio
  keeps `22rem` (`stage.css`) and the case at the front has a floor of `9.375rem` (`front.css`).
  At 16 px the stage's pictures on 1024x600, 1280x720 and 1536x768 are byte-identical before and
  after; at 32 px on 1024x600 and 900x800 the studio and its cases are whole and the screen
  scrolls. Closes BACKLOG 87. The text sizes of the game stay (D99, BACKLOG 88).

## 1.2.0-rc.6 (kit v0.44.1)

- **Kit v0.44.1 (SC-N17 piece 6):** the pin moves from v0.44.0; no code change in the kit. Its
  rule, a local audit before a task's first push and after every red security job (K132), is in
  `CLAUDE.md` "How we check": `pnpm audit --audit-level high`, no hook. Run once on this tree
  (all dependencies, development included): no known vulnerabilities. Owner decision D97
  (2026-12-02) on overrides for advisories is in `docs/DECISIONS.md`.

## 1.2.0-rc.5 (kit v0.44.0)

- **Kit v0.44.0 (SC-N17 piece 5):** the pin moves from v0.43.0. Migration "every game": the
  header's brand on 320 × 568 (the kit's compact brand below 360 px) is a size in the sweep's
  default walk, so the sweep at the end of the chain looks at it, light and dark; the game sets
  no big button of its own (`.sk-btn--big` is in no file of `apps/web/src`), and the kit's now
  grows only as far as its words need at a 32 px root font, which the sweep walks too; the
  sweep's `KNOWN` list holds no allowance for a small link at a scroll edge, so none goes. Also
  in this kit: `cross-spawn` 7.1.2 in the kit's own lockfile, which a game does not inherit: this
  game has the same fix since 1.1.0 by its pnpm override (`pnpm-workspace.yaml`), which stays.

## 1.2.0-rc.4 (kit v0.43.0)

- **Kit v0.43.0 (SC-N17 piece 4):** the pin moves from v0.42.1. Migration "every game": the
  kit's template is `.github/workflows/sweep.yml` (by hand on a branch and nightly on master,
  03:17 UTC, never for a push or a pull request; Mailpit beside it, as the sweep's registration
  page reads a mail) with the new script `pnpm sweep` (`package.json`: the screens spec alone). The
  sweep was in no push or pull-request run before either (`ci.yml` runs the project `chromium`,
  `browsers.yml` the other browsers), so nothing was taken out. `EDGES` in `e2e/screens.spec.ts`
  keep one size just below each layout switch (699, 640, 480 wide and 900 × 800), four instead of
  ten (K129). The preview port is 4420 (`README.md`, "The local website-mode preview", now with
  `--port 4420`). The open chat sheet on 320 × 568: the sweep has no allowance for a target under
  it (its `KNOWN` list holds the confetti only); `setupPerSize` has no use, as no screen has a
  `setup`. The sweep's pictures go under `.local/screens/sc-n17/` from now on.

## 1.2.0-rc.3 (kit v0.42.1)

- **Kit v0.42.1 (SC-N17 piece 3):** the pin moves from v0.42.0; `--sk-floor-target` is a fixed
  44 px again. The game sizes with it in two places, both `min-height`, never `height`
  (`apps/web/src/board/board.css:69`, `apps/web/src/stage/stage.css:170`), so a button grows with
  its own text at a 32 px root font; no other rule sets a height of 44 px. Piece 2 noted no
  break, so there is nothing to fix; each button's text at 32 px is judged by the sweep at the
  end of the chain.

## 1.2.0-rc.2 (kit v0.42.0)

- **Kit v0.42.0 (SC-N17 piece 2):** the pin moves from v0.41.0. Migration "Seasonal Cases" (1 to 7):
  the game has no floors, workarounds or text-size allowances of its own, so there is nothing to
  drop: every size is `max(var(--sk-floor-*), …)` of the kit's tokens, which now follow the root
  font (2); no screen-reader text workaround (3) and no padding for a first line's ascent (4) is
  in the code (searched in `apps/web/src`); the sweep's `KNOWN` list holds only the confetti
  (decision D30), so no `intendedTextSizes` or `intendedTargets` replaces an allowance (5, 6); the
  root font's event (7) needs no listener, the shell height already watches with a
  `ResizeObserver` (`apps/web/src/shell/useShellHeight.ts:32`) and none is added. The screens at
  a 32 px root font are looked at by the sweep at the end of the chain.

## 1.2.0-rc.1 (kit v0.41.0)

- **Kit v0.41.0 (SC-N17 piece 1):** the pin moves from v0.40.0. Migration "Seasonal Cases" (1 and 3
  to 6): the 100 px strip and the call slot reach the game through `useDockReserve`, which
  answers 100 (the game has no number of its own: `apps/web/src/board/RegistrationBoard.tsx:137`,
  `apps/web/src/stage/Stage.tsx:141`); the sweep walks the kit's default five sizes plus `EDGES`
  at the widths and heights where a layout switches (`e2e/screens.spec.ts`); no screen has
  `floors`, so `first: true` has no place. The text-size findings (5) come with the sweep at the
  end of the chain.

## Unreleased

- **Tooling: the sweep's own workflow in three parts (D123):** `.github/workflows/sweep.yml` is started by
  hand (`gh workflow run sweep.yml --ref <branch>`), walks three parts side by side (the kit's
  `SK_SWEEP_SHARD`, kit v0.54.0 template) and merges them in a summary job; GitHub lists a manual-only
  workflow from the default branch alone, so it lands on master on its own. Also the `engine.io`
  override (GHSA-c8pq-854x-25q2) that the game branch already has, as its own commit.
- **Tooling: each part of the sweep names its blob report** (`PLAYWRIGHT_BLOB_OUTPUT_NAME`): the first run
  merged three files of one name and its summary failed on a broken archive.

- **A command guard for Claude Code sessions (SC-G1, D102):** `.claude/hooks/command-guard.mjs`, a
  PreToolUse hook registered in `.claude/settings.json`, blocks a command with `&&`, `||`, `;`, a
  pipe or a second line outside quotes, `git worktree`, a forced push, `git filter-branch`,
  `git filter-repo`, `git replace`, an agent with `isolation: "worktree"` and unbalanced quotes.
  Tests in `tools/command-guard.test.ts`; ESLint lints the hooks without type information.
  A session loads the hook at its start.

## 1.1.0 (2026-12-01, tag `v1.1.0`)

- **Security:** `ws` 8.23.0 or newer (8.23.1 resolved) by a pnpm override (`pnpm-workspace.yaml`),
  for GHSA-37g9-w4hg-h9qr (memory exhaustion by automatic pongs). The advisory is in socket.io's
  dependency chain, not in the game's own code.
- **Security:** `cross-spawn` 7.1.0 or newer by a pnpm override (`pnpm-workspace.yaml`), for
  GHSA-ghv9-86vm-4v8m (command injection on Windows when spawning batch files). It is eslint's
  dependency: a dev dependency, not in the production image.

## 1.1.0-rc.8 (kit v0.40.0)

Branch `kit/v0.17-adoption`, night chain SC-N16: kit v0.40.0 (DECISIONS D94). Nothing players
see changes in the game itself.

- **Website-mode preview:** the kit's `sk-preview` shows the game in website mode on this PC
  (README).
- **Tests:** the browser tests' servers have no database; the two-factor journey no longer fails
  when a code's 30 seconds turn at the wrong moment.

## 1.1.0-rc.7 (not tagged; the tag follows the merge with the owner's word)

Branch `kit/v0.17-adoption`, night chain SC-N15: kit v0.39.1 (DECISIONS D93).

- **Accessibility:** every state of a page (signed out, loading, not found) stands in a landmark.
- **Start page and "My matches":** the links to a result no longer lay over the line above them;
  their rows are a little taller.
- **Development and CI:** the database counts as ready only over TCP there too.

## 1.1.0-rc.6 (not tagged; the tag follows the merge with the owner's word)

Branch `kit/v0.17-adoption`, night chain SC-N14: kit v0.38.0 (DECISIONS D89).

- **Header (D90):** "Admin" shows for organisers and admins only.
- **Shared call (D91):** in website mode the website's shared call appears beside the chat while
  it is live, and the result offers "Back to the call".
- **Large text (kit):** at 200 % the game bar grows and wraps instead of cutting its facts or
  pushing buttons off the window; the start card scrolls; on a low phone the open chat takes its
  own room. A website organiser's header stays one row at 1536 x 768.
- **Server (kit):** `scases status` writes nothing; a restore that fails starts the game again; a
  rollback renames files into place.
- **Found by the checks and fixed:** a new database is no longer called ready while it is still
  being set up; the sign-in's two links keep their touch areas apart on narrow phones.

## 1.1.0-rc.5 (not tagged; the tag follows the merge with the owner's word)

Branch `kit/v0.17-adoption`, night chain SC-N13: kit v0.34.0 (DECISIONS D86).

- **Sign-in:** wrong passwords sent at the same moment are held to the brake's limits; before, each
  of them was checked.
- **Controls (D87):** the kit's buttons, panels and fields: bolder, larger button text, a red
  button for deleting the account, disabled controls look locked.
- **Header (kit):** the account chip is filled, "Sign in" is the solid button when signed out, the
  back link takes a lower row on a phone; badges give way before the header folds.
- **Backup and restore (D88):** the keys are in a file of their own (`prod.keys`), travel in every
  backup, are put back by `scases restore` and refused if they differ, unless forced.
- **Result page:** on a PC it takes the full content width, so the cases stand in a grid beside
  the winners instead of one long column.
- **Found in the play-through and fixed:** the admin area's two checkbox rows are full touch
  targets again; one owner is said "1 owner" on the start card, and the website's open sign-up
  says "1 prize" for a show with one winner.

## 1.1.0-rc.4 (not tagged; the tag follows the merge with the owner's word)

Branch `kit/v0.17-adoption`, night chain SC-N12: kit v0.32.0 with every part it offers the game
(DECISIONS D79).

- **Step badges (D80):** a website member's steps are drawn by the kit beside the name, after it,
  on the board, the stage's cases and the lower third (before: the game's own icons, before the
  name).
- **Header (kit):** the account chip reads "Signed in as …" with its space on wide windows; a fold
  no longer depends on how the page got there; the brand link is a 44 px target.
- **Result page and other docked screens (kit):** their content can be scrolled by keyboard.
- **Server (D81, D82):** the website's account feed is read with the kit's guarded fetch; over
  https the pages ask the browser to upgrade http addresses; the running game connects to its
  database with a role that can only read and write rows, and a separate service migrates before it
  starts. An installed game is converted once by its update.
- **Server operations (D83, D84):** the installer is `ops/install.sh`; the installed game has the
  command `scases` (status, update, confirm, rollback, backup, restore, drill, logs, uninstall);
  the operator's e-mail address is the privacy page's contact; a standalone server gets a firewall,
  automatic security updates and fail2ban; the database container is hardened; one guide,
  `docs/operator-guide.md`.
- **Found in the play-through and fixed:** one prize is said "1 prize" (not "1 prizes"), and the
  word "Unclaimed" stays whole under a small case on the stage.
- **Found by the kit's checks and fixed (D85):** text links and link-like buttons standing alone are
  44 px targets, their words where they were; the start card is no longer squeezed and cut on the
  start page when a board or list follows it; the "you hold it" line on the registration board is a
  darker green in the light theme.

## 1.1.0-rc.3 (not tagged; the tag follows the merge with the owner's word)

Branch `kit/v0.17-adoption`, night chain SC-N11: Cases moves to Docker (DECISIONS D76, D77).

- **A production image** (`Dockerfile`): the game, its production dependencies and the built client,
  as a non-root user, healthy when `/readyz` answers.
- **The compose stack** (`ops/compose.yml`): the game and PostgreSQL 17, the database not published,
  the game on a loopback port; a website install joins the website's network; development is
  unchanged.
- **Docker is the only server path (D76, D78):** the installer installs and updates the compose
  stack (it needs Docker and says how to get it), backs up before an update, reports health with
  `--check`; the native path (a local PostgreSQL role, a systemd service, Node on the server) is
  gone. The kit's backup runs against the database container; `admin.sh` runs inside the game's
  container. The website's account feed now works behind its Caddy too.
- **The image holds only what runs**, and CI builds it and scans it with Trivy (job `image`).

## 1.1.0-rc.2 (not tagged; the tag follows the merge with the owner's word)

Branch `kit/v0.17-adoption`, night chain SC-N10: the whole move to kit v0.22.0 (DECISIONS D67 to
D69), on top of 1.1.0-rc.1.

- **Kit v0.22.0.** The game bar's panel buttons carry `aria-controls` (kit v0.20.0).
- **The kit's server parts (D69, D70):** the CSRF check (`writeCheck`; a write that names no origin
  is now refused too), the security headers (the kit's strict set: no referrer, scripts and styles
  from the game only, framed only as the mode allows; helmet is gone), the session cookie
  (`__Host-sc_session` at the root of its own host, `__Secure-sc_session` under the website's path;
  a session of a build before this one signs in again), the season feed's guarded fetch, and
  `/healthz` and `/readyz` in place of `/api/health` and `/api/ready` (the installer waits for
  `/readyz`).
- **The kit's header, game bar and start card (v0.22.0):** the game's four CSS patches are gone; a
  fact in the game bar wraps instead of ending in "…" and the bar has the kit's own padding; the
  start card has no countdown because no start time is passed.
- **Account page:** "Download my data" is a button of the same shape and size as "Delete my
  account".
- **Fixed:** the header's Menu button no longer shows beside the links on a wide window, and signed-in
  users no longer get the folded header at 1280 × 720 (the stylesheet order).
- **Backups (D68):** with your age public key the installer sets up the kit's encrypted nightly
  backup (database and the settings with every secret; no uploads exist), a timer at 03:30, and
  `sudo ./deploy/backup.sh` to back up, restore and drill; pulling to your own computer and
  restoring are in docs/INSTALL.md. Without a key the installer says there is no backup. Drilled on
  the dev stack (docs/OPERATIONS-CASES.md).

## 1.1.0-rc.1 (not tagged; the tag follows the merge with the owner's word)

Branch `kit/v0.17-adoption`, night chain SC-N7: the whole kit, v0.17.0, before the first server
(DECISIONS D56).

- **Kit v0.17.0** (from v0.11.1, the migrations of 0.12.0 to 0.17.0):
  - the 49 shared custom properties are `--sk-…` (0.14.0);
  - "Applaud" is the game bar's press button and the Chat button opens the dock's chat through the
    kit's hook (0.13.0): `packages/ui/src/pending/` is gone;
  - sign-in's failure counting is the kit's `FailureBrake` (0.15.0; D57);
  - the open phone chat sheet is never taller than the space left above the bar (0.17.0).
- **The kit's header (D58):** `AppHeader` in the kit's order, with "name (role)" in the chip and, in
  development, "Quick Test" and "Dev sign-in"; on a narrow screen the pages and the account fold
  into one "Menu" button in place of the wrapping menu.
- **The phone bar and the largest text (D60):** on a phone the game bar's fact wraps instead of
  ending in "…" and the buttons keep one row; no page scrolls sideways at a 200 % root font; an
  owner's name, a lower third and an artifact's name wrap instead of being cut. The screens run
  asserts it (overflow, ellipsis, the text floor, the bar's height) at four sizes in both themes.
- **Privacy (D61):** a standalone player can download their data ("Download my data", a JSON
  file without any secret) and delete their account (password, and a current code with a second
  factor; the last admin is told to make another admin first). Every show, the chronicle, the
  result pages and "My matches" then show "deleted player"; the sealed distribution and its
  commitment do not change, and the stored event log holds no name any more. The website's feed
  deletion runs the same erasure. A privacy page (`/privacy`, in the header and under the sign-in
  and registration forms) says what is stored, why, for how long and whom to ask
  (`SC_PRIVACY_CONTACT`). The installer keeps the game's server logs 14 days, in a journal
  namespace of their own (`journalctl --namespace=seasonal-cases -u seasonal-cases`).
- **The kit's four parts (D62):** the way back to Seasonal Entertainment stays in the game bar
  during a live show (website mode); a new show in website mode takes the website's season (its
  public season feed, read by the kit's `seasonFeedReader` through a guarded fetch: https only,
  public addresses only, no redirect), and the date's season while the feed has not answered or
  is stale; the stage and the registration board fit again once the show font has loaded;
  without a chat the screens sit in the kit's `DockedScreen` `withoutChat`, so the page follows
  the phone's keyboard.
- **The production bundle (D63):** the start page's development form, the "Dev sign-in" menu, the
  admin's Quick Test and "Fill with bots" are loaded under Vite's build-time DEV flag, not hidden
  by a runtime check; `pnpm bundle:check` (also a CI step) builds the client and searches the built
  files for seven development strings: none is found (the build before held all of them).
- **Mail links (D63):** a password reset's and a registration's token travel after the link's `#`
  (`/reset#token=`, `/confirm#token=`), which a browser never sends: not to the server, not in a log,
  not in a referrer. The page takes the token off the address when it is spent.
- **Kit v0.19.0 and the header's step badges (D65):** a website member's steps (at most three)
  show beside the name in the header's chip, and in the folded Menu, drawn and checked by the kit's
  `AppHeader` (`account.steps`); the game keeps them as the website gave them (a new `steps`
  column, migration 0004) and passes them on unchanged. A standalone account shows none. The
  screens run holds a 32-character name with three steps on three phone sizes in both themes at
  the normal and the largest text.
- **Smaller fixes (SC-N9):** the opening's showcase page is a development build's only (the
  production bundle check searches for it too); at 360 px and the largest text the folded header's
  Menu button no longer covers the brand's name (the header run asserts it).
- **Security pass 6 (SC-N9):** two admins deleting together can no longer leave the game without an
  admin; the downloaded file is not cached; a deletion interrupted by a crash is finished at the
  next start; the season feed's guarded fetch also refuses NAT64, 6to4 and Teredo addresses.
- **The accessibility check (SC-A1):** axe runs on every screen, light and dark, desktop and phone,
  in the required e2e job. Fixed in the game: the case buttons' names contain their visible text, the
  phone scoreboard can be scrolled from the keyboard, the stage is the page's `main` with a hidden
  `h1`.
- **The pictures:** `.local/screens/sc-n7/` has four sizes in both themes and the phone sizes again
  with a 200 % root font; the 200 % ones show sideways overflow on four screens (BACKLOG 66).
- **A dev tool can no longer take the game down:** the header's lazily loaded quick tools sit in an
  error boundary, the kit's dev menu is named in the dev server's `optimizeDeps`, and each mode's
  dev server has its own dependency cache (the first browser-test run in CI crashed the page: the
  dev module had run on a second copy of React).
- **The game against the kit's handbook:** no visible change: the season colours in the stage's
  and the scoreboard's CSS are the kit's tokens, an opened case's artifact name is hidden with the
  kit's `sk-visually-hidden`, and the stage's, the gem's and the case's own tones are named arena
  tokens. What differs from the handbook and would change something is listed for the owner
  (docs/BACKLOG.md 58–65).

## 1.0.0 (2026-11-23, tag `v1.0.0`)

The first release: the release candidates below, merged into master with the owner's word
(DECISIONS, 2026-11-23).

- **The show** (rc.1–rc.4): a moderated live show of numbered cases with sealed artifacts and a
  public commitment; the click and three steps, the moving case that really opens (D49, D50),
  the opening and the ceremony, the scoreboard, sound, applause, the result with its proof.
- **Accounts and security** (rc.1–rc.4): website mode on the kit's checks; standalone accounts
  with a confirmation link, two-factor sign-in for admins with keyed recovery codes; five
  independent reviews and their fixes.
- **Toward production** (rc.1): PostgreSQL, `pnpm build` and `pnpm start`, the installer for
  Debian and Ubuntu, health and ready, the member summary and the open rounds for the website.
- **The kit:** `@seasonal/kit` v0.11.1, with `pnpm kit:check` watching for new tags.
- **This release:** sign-in's brake per account and address (D55): 20 failed sign-ins in 15
  minutes brake one account at one address, 100 brake the account everywhere, 20 brake an
  address across accounts; a success counts nothing. Master's "Working cheaply" (D54) is in.

## 1.0.0-rc.4 (not tagged; merged as 1.0.0)

Branch `proto/cases-v1`, night chain SC-N6 and task SC-P7: the owner's decisions of 2026-11-23
(D46–D53).

### Task SC-P7

- **The artifact rises straight up (D50):** it stays on the case's centre from its first visible
  frame to its last; only its height and size change. It started up to 57 px to the right (its
  centring offset shrank with the rise's scale). A long name is whole on a narrow case.
- **The brake counts failures only (D51):** 20 failed sign-ins per 15 minutes per address and per
  account; a successful sign-in does not count. The cap of 20 a minute stays.
- **A screen reader hears the opened artifact at once (D52):** its name and meaning, in a
  visually hidden polite live region, at the Open step.

### Night chain SC-N6

- **Kit v0.11.1 (D47):** its peer ranges are wider; nothing in Cases changes with it.
- **Sign-in's brake against guessing (D48):** 20 tries per 15 minutes per address and 5 per
  login and address, in front of the password check and before the 20-a-minute cap counts
  (its counting changed by D51 in SC-P7).
- **The phone's cases:** "Unclaimed" is whole at 360 and 390 px (88 px columns).
- **D42–D45 confirmed (D46).**
- **The case that really opens (D49):** every case is a case with a handle, latches and a lid
  hinged at its back edge. At "Open" the latches flip, the lid swings open towards the viewer, the
  lining glows in the season's colour, the artifact rises out of it and the meaning comes last;
  opened cases on the stage stand open, and the ceremony opens each winner's case.
- **`/dev/opening`:** the opening on its own, with replay, speed and season, in development only.

## 1.0.0-rc.3 (not tagged; merged as 1.0.0)

Branch `proto/cases-v1`, day chain SC-D5: the owner's decisions of 2026-11-23 (D40, D41) and the
proposals D42–D45, standing until the owner says otherwise.

### The kit

- **Kit v0.11.0 (D40), `d888d96`:**
  - the cases' fit floors, the dock reserve, the local chat frame and the sound toggle are the
    kit's;
  - the bar's chat button shows the dock's unread count and opens the dock's chat;
  - the bar's lead shows on a narrow phone again;
  - the open rounds come from the kit's `openRoundsPage`, which leaves out a round without an
    https join address;
  - recovery codes are HMAC-SHA-256 with the new `SC_RECOVERY_KEY` (kit K20); codes stored
    before keep working until used (kit K27).
- **The kit-version watch (D41), `02bf9fb`:** `pnpm kit:check`, last in `pnpm verify`, and a
  notice in CI. It never fails. Today it says v0.11.0 against v0.11.1.

### Accounts and security

- **`6a91c93`:**
  - an account exists only once the mail's confirmation link is used (D42);
  - a name needs a letter (D43);
  - applause is limited per account, or per address for guests (D44);
  - sign-ins have 20 and claims 300 requests a minute per address, each its own budget (D45).
- **The fourth independent review's fixes, `52dc6ef`:**
  - a waiting registration keeps its first form, so a later one cannot set the password;
  - a refused mail leaves the last link working;
  - the proxy chain is walked past every trusted hop;
  - the recovery key may not be the data key.

### Tests

- **The browser matrix:** 36 of 36 (three browsers, two sizes, six journeys); journey 6 uses an
  admin per project (`52dc6ef`).
- **The pictures:** `proto-v5`, with the registration's pending page.

## 1.0.0-rc.2 (not tagged; merged as 1.0.0)

Branch `proto/cases-v1`, night chain SC-N4 (the owner's decisions of 2026-11-22, D27–D39).

### The show

- The main prize's gem turns only in the centre case and the ceremony; the logo per theme; the
  phone menu wraps; the spotlight painted once (`0b2c8ef`).
- No bots in real shows; cases nobody claimed are "Unclaimed" and their prizes "not won"
  everywhere; "End show" asks before an early end (`95ab963`).
- The applause button: counted per live show, the confetti grows with it (`db03755`).

### Accounts and security

- Recovery codes re-issued with the password and a current code; the name rule (Latin letters
  with diacritics, digits, `-`, `_`); a registration that answers alike for every e-mail; 60 a
  minute per address for claims and sign-ins; the installer asks for the trusted range
  (`2b379cb`).
- `e2e` is a required check of master (`39fd2b8`).
- The third independent review and its fixes: a socket message without its ack is dropped (it
  stopped the server); the name rule keeps Latin look-alikes out; a re-issue ends the other
  sessions; at most 3 mails an hour per address; a name lost in a race answers 409
  (docs/security-pass.md, third pass).

### Tests and browsers

- The journeys in Chromium, Firefox and WebKit at desktop and phone sizes (nightly); WebKit's
  phone journeys pass; the admin's setup form keeps what was typed.

## 1.0.0-rc.1 (not tagged; merged as 1.0.0)

Branch `proto/cases-v1`, from `master` (the bootstrap of night chain SC-N1, piece 1).

### The show (SC-N1, SC-N2)

- The show's domain: registration with rank conflicts, sealing with a sha256 commitment that the
  result verifies, the direction held by one organiser and handed over, projections that never
  carry a case's content before "Open" (`90a40e1`).
- The client: the start page on the kit's start card, the registration board, the stage with a
  click and three steps (Open, Owner, Back to stage), the scoreboard, the moving case, the
  opening with Begin, focus mode with the kit's game bar, the ceremony, the result frame
  (`10b486a`, `c36b3e1`, `aaa6022`, `ad20ab0`).
- The season tint, the chronicle, the lobby and "My matches" (`2edcd6a`, `17886f4`).
- The settings catalogue in the admin area; a show keeps the values it was created with
  (`3d81756`).
- Fixes from the play-throughs: the ceremony kept on the stage, phone layouts (`1172a27`).

### Sign-in and accounts (SC-N2)

- Website mode under `/games/cases/`: the website's sign-in through its proxy, rights, rank and
  badges, the account-changes feed, the docked chat, the back link (`3d2d783`).
- PostgreSQL for accounts, sessions and the shows' events, the sealed secret encrypted at rest
  (`2b326a2`).
- Standalone accounts: registration, sign-in by name or e-mail, the forgotten password by mail,
  roles and ranks (`2edcd6a`); two-factor sign-in for admins (`f482024`).
- The first independent security review and its fixes (`49433d9`, docs/security-pass.md).

### Toward production (SC-N3)

- One way to name a prize; look-alike names refused; a 49 233-entry common-password list;
  `pnpm sc admin reset-2fa` (`06eafb6`).
- `pnpm build` and `pnpm start`: one process with the built client, a checked configuration
  (docs/CONFIG.md), `/api/health` and `/api/ready`, JSON logs, a graceful stop (`eeab324`).
- The website's open sign-ups and the member summary for its profile (`031f379`, `40d6bb3`).
- The installer for Debian and Ubuntu, both modes, `--update` and `--check` (`8d6b838`,
  `be9764c`, docs/INSTALL.md).
- Synthesised sound, off until a viewer turns it on (`dd90ada`).
- Browser runs in Firefox and WebKit, findings in BACKLOG 12 (`0336ab8`).
- The second independent security review and release readiness (this release).
