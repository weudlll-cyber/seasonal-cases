# Handover

The state of Seasonal Cases for a new planning chat. Updated at the end of every piece. The history of every earlier
chain is in [archive/HANDOVER-2026-12-22.md](archive/HANDOVER-2026-12-22.md) and the other files of
[archive/](archive/).

## What the project is

A moderated community live show for the Seasonal Entertainment community: players claim numbered cases, the server
seals an artifact into each case with a public commitment, and a moderator opens the cases: a click, then three steps
(D19). [CONCEPT.md](CONCEPT.md) governs it; the owner's decisions are in [DECISIONS.md](DECISIONS.md) (D1 to D180 in the
archive).

## Where things stand (2026-12-24, SC-N95)

- **Hold until the kit's list and fit rebuild is released:** Cases changes only red CI, security and dependency updates, and real game faults. No layout work on signs, fades, "More below" or pinned copies, and no picture runs. SC-N94 is cancelled (D205).

### Earlier (2026-12-24, SC-N93)

- **SC-N93:** kit v0.67.6 adopted (pins only; the fade is a pixel mask, BACKLOG 161 closed). A registration card's name ends with "…" after its first 10 characters (D203). The nightly Browsers failure is the kit's fit loop on the phone stage (BACKLOG 160, kit block in [archive/MORNING-SC-N93.md](archive/MORNING-SC-N93.md)). Needs the owner's word: send the kit block.

### Earlier (2026-12-24, SC-N92)

- **SC-N92:** kit v0.67.5 adopted (pins only). Nightly Browsers red since kit v0.67.1 (BACKLOG 160); the kit's fade leaves blank bands over "More below" (BACKLOG 161). Details: [archive/MORNING-SC-N92.md](archive/MORNING-SC-N92.md).

### Earlier (2026-12-23, SC-N90)

- **SC-N90:** kit v0.67.1 adopted (the result page's "More below" is correct); pnpm `minimumReleaseAge` and `blockExoticSubdeps` on (D198). The four code-scanning alerts are still open (no `security_events` scope, BACKLOG 154); Dependabot alerts still off (the command is blocked, BACKLOG 155). Details: [archive/MORNING-SC-N90.md](archive/MORNING-SC-N90.md).

### Earlier (2026-12-22, SC-N87)

- **Everything is on `master`** (D183): version `1.3.0`, kit v0.67.5. The owner tests master. The server changes only
  when the owner runs his update.
- **Kit:** `pnpm kit:check`: pinned v0.67.5. The kit reviews its releases in Cases on `master` (HOW-TO-CHECK "Review
  pictures"); an adoption has no test of its own (D180).
- **SC-N87 (night of 2026-12-22):** `fix/sc-n67` merged (PR #24); the project made smaller (D182): settled documents in
  `docs/archive/`, a short CLAUDE.md, `HOW-TO-CHECK` commands only, `OPEN.md` gone; knip findings cleared, `screens.css`
  split, the start page says "Loading…", the account delete form opens with its final fields; read-only chains pass the
  command guard (D185). Standalone accounts stay; embedded in the website only the website's login is reachable (D187,
  test in `apps/server/src/websiteRoutes.test.ts`).
- **The last check at the owner's three windows** (SC-N87, kit v0.67.0, 54 pictures): no fault of Cases' own; what
  stays is the opened case's lid or art over the numbers behind it, the ceremony's prize pills over names, the boards'
  scroll boxes (the played match lists them every night). The registration board's 14 px / second "More below" at
  1280x630 is fixed (SC-N88, D189): one-row floor, the legend stands whole. The result page shows a "More below" over
  little or nothing at 1280x630 and 1279x663 (kit finding, v0.67.1 is meant to cure it).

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
- Older forks, each to be confirmed or changed: unticking "Auto" drops the waiting step at once; an opened case's symbol
  turns grey with its case; a revealed owner's plate takes at most two case places of width; a prize plaque's name stands
  on one line with an ellipsis; the screen reader hears the artifact at "Open" (D52), before it has risen.
- Needs the owner's hand: the Renovate app for the repository; the GitHub settings (BACKLOG 59).
