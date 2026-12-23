# Handover

The state of Seasonal Cases for a new planning chat. Updated at the end of every piece. The history of every earlier
chain is in [archive/HANDOVER-2026-12-22.md](archive/HANDOVER-2026-12-22.md) and the other files of
[archive/](archive/).

## What the project is

A moderated community live show for the Seasonal Entertainment community: players claim numbered cases, the server
seals an artifact into each case with a public commitment, and a moderator opens the cases: a click, then three steps
(D19). [CONCEPT.md](CONCEPT.md) governs it; the owner's decisions are in [DECISIONS.md](DECISIONS.md) (D1 to D180 in the
archive).

## Where things stand (2026-12-22, SC-N87)

- **Everything is on `master`** (D183): version `1.3.0`, kit v0.67.0. The owner tests master. The server changes only
  when the owner runs his update.
- **Kit:** `pnpm kit:check`: pinned v0.67.0. The kit reviews its releases in Cases on `master` (HOW-TO-CHECK "Review
  pictures"); an adoption has no test of its own (D180).
- **SC-N87 (night of 2026-12-22):** `fix/sc-n67` merged (PR #24); the project made smaller (D182): settled documents in
  `docs/archive/`, a short CLAUDE.md, `HOW-TO-CHECK` commands only, `OPEN.md` gone; knip findings cleared, `screens.css`
  split, the start page says "Loading…", the account delete form opens with its final fields; read-only chains pass the
  command guard (D185). Standalone accounts stay; embedded in the website only the website's login is reachable (D187,
  test in `apps/server/src/websiteRoutes.test.ts`).
- **The last check at the owner's three windows** (SC-N87, kit v0.67.0, 54 pictures): no fault of Cases' own; what
  stays is the opened case's lid or art over the numbers behind it, the ceremony's prize pills over names, the boards'
  scroll boxes (the played match lists them every night) and, new with the kit's overlay: the player's registration board
  at 1280x630 is 14 px taller than before, so that page scrolls 5 px under a second "More below" over the prize legend
  (needs the owner's word: accept, or give the board less).

## What runs

- Commands: [HOW-TO-CHECK.md](HOW-TO-CHECK.md). `pnpm verify` is CI's `verify` job; locally only the touched files'
  tests, lint, typecheck (CLAUDE.md "Work").
- Nightly on `master` (UTC): `play.yml` 01:37, `browsers.yml` 02:30, `sweep.yml` 03:13, `knip.yml` 03:52 (report only),
  `static.yml` 04:08 (report only), `ci.yml` 05:29, `codeql.yml` Mondays 04:23.
- On a server: the compose stack (`ops/compose.yml`), installed by `ops/install.sh`; the command `scases` updates, rolls
  back, backs up, restores and uninstalls ([operator-guide.md](operator-guide.md), [RELEASING.md](RELEASING.md)).
- Development: `pnpm dev` (server 3970, client 5470, PostgreSQL on 5570, Mailpit on 8570); the website-mode preview on
  4420 (HOW-TO-CHECK). Quick Test seeds: `sc-n32-30` (30 cases), `sc-n40-24` (24), `sc-n1-01` (12).

## What is open

[BACKLOG.md](BACKLOG.md). The nightly sweep's "Unclaimed" cut at 640x844 (BACKLOG 153) is red on master on some nights.

## Needs the owner's word

- The pictures of the kit's review come from the development-mode test server with the kit's stand-in chat strip, not
  from a website-mode server (the demo show has no website-mode path); say if true website mode is wanted.
- Colours without a kit token (cases' paint, stage and studio sets, lining, lights, gem) are the game's own palette, every
  literal named once in `apps/web/src/stage/palette.css`. The kit has season, text, surface and border tokens only (they
  flip with the theme, a suitcase's paint does not); only `--sk-color-scrim` and `--sk-color-surface` fit. Proposal: keep
  it, or ask the kit for an art palette.
- The development sign-in (name and role, no password) stays in development builds only (D63); production has the
  standalone accounts and the website's login. Say if it should go as well.
- Older forks, each to be confirmed or changed: unticking "Auto" drops the waiting step at once; an opened case's symbol
  turns grey with its case; a revealed owner's plate takes at most two case places of width; a prize plaque's name stands
  on one line with an ellipsis; the screen reader hears the artifact at "Open" (D52), before it has risen.
- Needs the owner's hand: the Renovate app for the repository; the GitHub settings (BACKLOG 59).
