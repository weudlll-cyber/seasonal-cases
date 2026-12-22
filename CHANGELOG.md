# Changelog

What changed, by release. Older releases: [docs/archive/CHANGELOG-1.2.md](docs/archive/CHANGELOG-1.2.md).

## Unreleased on `master` (SC-N87, D181 to D188)

- **Smaller:** the working rules are the kit's HANDBOOK with a short CLAUDE.md; settled documents moved to
  `docs/archive/`; knip findings cleared; `screens.css` split; `pnpm sheets` (contact sheets) removed.
- **Start page** says "Loading…" while the current show is asked; the account delete form opens with its final fields.
- **Command guard:** read-only chains, pipes and second lines pass (D185).
- **Kit v0.66.11** (pins only).

## Unreleased on `master` (D171)

- **Nightly runs check the current state:** the kit pins of `ci.yml` and `play.yml` equal the package pin and a test holds every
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

## SC-N67 (merged with kit v0.66.11, D162 to D170)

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
