# Decisions

The decisions that govern Seasonal Cases, as dated facts. Only the owner makes them; a change to
one is a new dated entry here, in the same commit as the work it governs ([CLAUDE.md](../CLAUDE.md)).
Proposals are listed in [CONCEPT.md](CONCEPT.md) §14 and in [HANDOVER.md](HANDOVER.md) until the
owner confirms them. Settled decisions D1 to D159 are in
[archive/DECISIONS-D1-D159.md](archive/DECISIONS-D1-D159.md) and still govern.

## From 2026-12-14

- **D160 — The working routine (owner, 2026-12-14).** A fault found during the work is fixed right away, not
  reported; a report is made only when no known fault is left. Cosmetic faults are faults and are fixed too.
  A new fault is first checked against the last change; if that caused it, the change is reworked so that the
  old fault stays fixed and the new one is gone, never patched over. Before a spot is repaired its git history
  is read: repaired more than once, it is reworked at its cause (known: the registration page, the ceremony
  name plates). After each change the small test is what changed: the unit tests of the touched files and that
  screen at the three windows (1280x630 and 1279x663 at 150 %, 390x844). One larger test comes at the end, with
  every listed screen opened directly. No played matches and no long runs; one game's test at a time on the
  owner's PC, cores left free. What needs the owner (whether something is meant, or a change of how a screen
  looks by design) does not stop the work: it is left and listed at the end with picture and proposal.
- **D161 — Kit v0.64.0 and version 1.3.0 (2026-12-15).** Kit v0.64.0 is adopted in place of v0.63.2. The
  game's own `overflow-y` on the kit's docked main part and its `overflow-wrap` for the reveal's names are gone:
  the kit does both. The branch `kit/v0.44-adoption` is merged as `1.3.0`. What Cases still shows that lies in
  a kit part goes to the kit; Cases adds no rule against it.
- **D162 — What stays, as it is (owner, 2026-12-15).** The owner plate ("Case N belongs to …") may lie over
  names and cases and stays as it is. At the end of the ceremony the names stay on two levels as today and a
  prize card may cover a name plate; nothing changes there. The stage screen's emblem stays as it is.
- **D163 — The result grid's cells are all the same height (owner, 2026-12-15).** Every cell carries the
  number, the gem and, for a winner, the gold ring. A prize's name is not inside a grid cell.
- **D164 — Loading shows "Loading…" (owner, 2026-12-15).** The stage, while it loads, shows "Loading…"
  centred on the stage area in place of a blank page.
- **D165 — The guest's sign-in box shows all its content (owner, 2026-12-15).** Fields, button, "Create an
  account" and "Forgotten password" are all visible, with no scrolling and no "More below", at 1280x630 and
  1279x663 at 150 % and at 390x844.
- **D166 — The glide stutter is measured first (owner, 2026-12-15).** It is measured on an unloaded machine
  before anything is changed; the numbers go to `docs/notes`.
- **D167 — The front case may stand over another case's number (owner, 2026-12-15).** The case that comes to
  the front when opened may stand over another case's number (case 18 at 24 cases, 1280x630) for as long as it
  stands in front, as the owner plate does (D162). No planner rule changes.
- **D168 — A guest's column beside the board (owner, 2026-12-15).** On a PC with a board, a guest's column holds
  the sign-in box and the lobby; the current show's card is not drawn there, because the lobby's first row names
  the same show. The card and the development form are not rendered there (React knows the view), not drawn and then hidden
  by CSS. The header's development
  sign-in stays.
- **D169 — Covers that show only for a while stay (owner, 2026-12-15).** These covers stay as they are, because they
  show only for a while: an opened case's artifact beside and touching its own number; the opened lid's lip over a
  number while it moves; the "See the result" button over a name while it appears; the prize band "Prize N · case N
  · name" over numbers and names during play. Of the covers, before D169 only the owner plate and the prize cards
  at the ceremony's end were decided (D162). BACKLOG 143 is closed for these kinds.
- **D170 — The development guest page stays (owner, 2026-12-15).** In the development build, a guest's start page at
  1280x630 without the board scrolls under the development sign-in form; it stays as it is. A production build has
  no such form. BACKLOG 144 is closed.
- **D171 — Nightly runs check the current state, and every task starts with them (owner, 2026-12-15).** (Numbered
  D171 because the open branch `fix/sc-n67` already holds D162 to D170; master has none between.)
  (a) Every nightly workflow (the browser suite in every supported browser, the played match, the layout sweep, the
  security and quality jobs) runs on `master` with the kit version `master` uses. A change of the kit version moves
  every workflow pin that names a kit version (`play.yml`'s and `ci.yml`'s reusable workflows of
  `weudlll-cyber/seasonal-kit`) in the same change; Renovate keeps those pins current together with the package pin.
  (b) Every task starts with the last nightly runs: before any other work `gh run list` per scheduled workflow;
  anything red, or a finding a nightly run lists, goes on that task's fault list and is fixed under the working
  routine (D160); a run that could not run at all (install, timeout, runner) is an obstacle and is removed.
  Built with it: the sweep runs nightly on master as well (it keeps D123's "on GitHub, never on the PC"; D123's "the
  nightly run on master is gone" no longer holds), `ci.yml` runs every job nightly (the dependency audit, osv-scanner and
  gitleaks among them), `static.yml` is the kit's nightly static analysis; CodeQL stays weekly as the kit's own is.
- **D172 — The opening card's "Begin" may lie over a case's number (owner, 2026-12-16).** At the show's opening the card's
  "Begin" button may lie over a case's number (case 18 at 1920x950); the card is a veil that goes away when the show
  begins. The sweep declares it in `e2e/sweepKnown.ts`.
- **D173 — A confetti piece may lie over a case's number (owner, 2026-12-16).** At the end of the ceremony a confetti piece
  may lie for a moment over a case's number (case 13). The sweep declares it in `e2e/sweepKnown.ts`.
- **D174 — The test rule (owner, 2026-12-16).** After a change only a small test of exactly what changed: the unit tests of
  the touched files and the changed part on one screen in one window. Once, at the end of a task, the screens it touched at
  the owner's three windows, every picture in full size; a fault seen only in another browser or size is checked once there.
  Other sizes and browsers are the nightly runs' job. No second runs, no comparison measurements, no manual re-run of a
  nightly workflow after a merge. This replaces the full sweep started by hand at the end of a chain (D123's run stays on
  GitHub, by schedule).
- **D175 — No image is pulled from Docker Hub (2026-12-16).** GitHub's runners
  share addresses and hit its anonymous pull limit. The same tags and digests come from `mirror.gcr.io` (Postgres, Node,
  ShellCheck, lychee) and `ghcr.io/axllent/mailpit`; no registry account. Renovate looks their versions up under the
  original names (`renovate.json`). Corrected the same day (planner rule, 2026-12-16): what the owner's server pulls
  stays on Docker Hub by default. The Dockerfile's `SC_BASE_REGISTRY` and `ops/compose.yml`'s `SC_PG_REGISTRY` default
  to `docker.io/library`; only GitHub's runners pass `mirror.gcr.io/library`; the backup drill's image is Docker Hub's
  again. Workflow service containers and tool images stay on the mirrors.
- **D176 — The kit decides the docked screen's height (owner, 2026-12-17).** Cases sets no rule of its own on the
  height of the kit's docked screen or its parts, as Mini Games since 2026-12-16. Where a screen needs more than the
  window, the page scrolls as the kit lays it out.
- **D177 — The stage's chat strip keeps the kit's own setting (owner, 2026-12-17).** Cases goes on setting the strip's
  height on the stage through the kit's `--sk-dock-strip-height` (D134, D143); it is the kit's setting, not a game rule
  on the docked screen (D176).
- **D178 — Fixed hard data for comparisons, one random case a night (owner, 2026-12-17).** A comparison after a change
  uses fixed test data, the hardest there is: for Cases the most cases with the longest names, the Quick Test seeds
  `sc-n32-30` and `sc-n40-24`, and `sc-n1-01` for 12 cases. The nightly runs play one random case per game a night; a
  case they find goes into the fixed data. The fixed set stays small, and a nightly run stays within about one hour.
  The played match's demo show is sealed from a seed of its own each night and names it in its summary
  (`e2e/playSeed.ts`); `SC_PLAY_SEED` plays it again.
- **D179 — A game asks the kit before building what it lacks (owner, 2026-12-17).** Cases changes only what belongs to
  the game; a kit cause is measured and reported, never worked around; what Cases still needs from the kit is reported
  as a kit finding before anything is built for it (kit K179, K194).
- **D180 — The kit reviews its releases in Cases; a kit adoption has no test of its own (owner, 2026-12-18).** Cases
  keeps the section "Review pictures for the kit" in `CLAUDE.md`: the working branch (now `fix/sc-n67`) and one command
  (`pnpm review:pictures`, `docs/HOW-TO-CHECK.md` 29) that writes pictures of named screens at the owner's three windows
  from a local kit build, on its own demo data and ports. Adopting a kit release is the Renovate pull request or a bump
  of the pins on the working branch; CI runs, and nothing is built or checked by hand for the adoption itself. Cases
  tests only where it changes its own code: a small test of that spot, then once that spot at the owner's three
  windows. A kit finding names the screen, the window, the branch and the commit, so the kit reproduces it with the
  command before it fixes anything, and Cases builds nothing around a kit fault.

## 2026-12-22, task SC-N87: fewer rules, smaller project

- **D181 — The kit HANDBOOK is the one shared rule page (owner, 2026-12-22).** Only rules that apply to all projects
  and make sense stay. Cases keeps a pointer to the HANDBOOK and only its own rules in `CLAUDE.md`; the copies of the
  HANDBOOK's rule sections are removed from Cases. Supersedes D132's sheet-per-project in part: `docs/HOW-TO-CHECK.md`
  holds commands only.
- **D182 — Every project gets smaller (owner, 2026-12-22).** Code (without tests) and documents are counted before and
  after a task; Cases ends each night smaller in both. Settled material goes to `docs/archive/`; the live documents
  are `CONCEPT`, `DECISIONS`, `BACKLOG`, `HANDOVER`, `HOW-TO-CHECK`, `RELEASING`, `CONFIG`, `operator-guide`.
- **D183 — All working states live on master (owner, 2026-12-22).** Every working state is merged to master now and
  regularly. A branch lives as long as one task and is merged when it is finished and checked, then deleted. The
  server changes only when the owner runs his update. The owner tests master. Supersedes the long-lived branch that
  the owner tested (SC-N67); the working branch for the kit's review pictures is `master`.
- **D184 — A played match only where it can matter (owner, 2026-12-22).** A played match is needed only where the
  change can have altered what the match shows.
- **D185 — Read-only commands may be chained (owner, 2026-12-22).** A chain, a pipe or a second line passes the
  command guard when every command in it only reads (git status, log, diff, show, grep and similar, ls, cat, rg, wc).
  Anything that changes state stays blocked: one command per call (D102 otherwise unchanged).
  `.claude/hooks/readRules.mjs`, tested in `tools/command-guard.test.ts`.
- **D186 — One decisions file (owner, 2026-12-22).** Decisions stay in `docs/DECISIONS.md`; settled ones move to
  `docs/archive/` (D1 to D159 now). `CLAUDE.md` says where. `docs/OPEN.md` is gone: `docs/BACKLOG.md` is the list
  and `docs/HANDOVER.md` the state.
- **D187 — Cases stays installable standalone with its own accounts (owner, 2026-12-22).** A standalone server keeps
  its accounts (password, 2FA, recovery). They are locked only where Cases runs embedded in the website, where only
  the website's login is reachable (`apps/server/src/websiteRoutes.test.ts`). The development sign-in exists only in
  a development build (D63).
- **D188 — Lists show whole rows (owner, 2026-12-22, with kit v0.67.0).** A list's minimum rows show whole; a half
  row under "More below" is allowed; headings are never cut.
