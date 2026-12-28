# Handover

The state of Seasonal Cases for a new planning chat or a fresh CC session. Only what holds today; the history is in git
and [CHANGELOG.md](../CHANGELOG.md), older handovers in [archive/](archive/).

## What the project is

A moderated community live show for the Seasonal Entertainment community: players claim numbered cases, the server
seals an artifact into each case with a public commitment, and a moderator opens the cases (D19).
[CONCEPT.md](CONCEPT.md) governs it; the owner's decisions are in [DECISIONS.md](DECISIONS.md) (it names its files and
lists "What holds today").

## Where things stand

- `master` is version 1.3.0 on kit v0.67.6. The branch `chore/kit-0.68.0` (draft PR #61, never merged by a task) adopts kit 0.68.0 at commit 92c74ed (the commit that adds the kit's docs/ADOPT-v0.68.0.md, final head named by the owner's rule; the kit branch may move on, later commits are not followed), **not yet tagged**: Cases is pinned to that commit; after the kit is tagged a small follow-up re-pins to tag v0.68.0 (Renovate's pattern takes tags only). The server changes only when the owner runs his update. The version 1.3.0 is tagged only after the owner's test (D209).
- **On the adoption branch:** the kit's musts are taken (`recoveryHash`, `rateLimitKey` null, 10 s default timeout, `useLeastRows(3)` on the start page, D211, `--sk-list-ground` on the lobby panel); the workarounds for signs, fades and pinned copies are gone; the start card's three layout rules stay in `shell.css` until the kit's fit takes the card's floor (BACKLOG 168). The review helper counts the game bar's rows from its items' positions. Journey 7 passes on the three phone projects.
- **Kit findings still open on 92c74ed (for the kit, nothing is built around them):** (1) the probe still judges an entering part at its first frame: the owner plaque and the lower third are reported as lying over a case number while not yet visible (src/testing/probeBase.ts:156-160, probeCover.ts:56 and :116; BACKLOG 116); (2) the start card still settles over its box while players join (box 337 px, 6 to 7 px over after seven joins and after `sk-refit`; played match 52238993848 has 6 scrollbar findings; src/fitMeasure.ts:170-204, src/fitSettle.ts:111 and :163; BACKLOG 169); (3) the foot shadow of a scroll box is `position: fixed` and lies over the docked chat at 1280x630@1.5 and 1024x600@1.5 (css/scroll-box.css:96-110; BACKLOG 116); (4) the Sweep stops in all three parts at the ceremony screen, where the game holds the page clock: the kit's settle waits for a fit that a held clock never gives (dist/testing/screens.js:46-49, sweepMotion.js:31-56; BACKLOG 173). The exported `ROOT_FONT_EVENT` is taken (KF-6, done). Pictures: `SeasonalPlay/cases/n103/kit-finding/`.
- **The plan:** "Umbau-Plan für Kit, Webseite und Spiele", <https://claude.ai/artifact/RqiEhKs4HYp6MNzcaz4gNt>.
- Open items: [BACKLOG.md](BACKLOG.md). The full audit (`docs/audit/SIMPLER-2026-12-25.md`) is on the branch
  `audit/simpler-2026-12-25`, not merged; the owner's answers to it are D209 and D210.

## How to start

- Commands, ports, the preview and the nightly runs: [HOW-TO-CHECK.md](HOW-TO-CHECK.md); the rules of work:
  [CLAUDE.md](../CLAUDE.md). Start every task with the last nightly runs.
- Releasing and running a server: [RELEASING.md](RELEASING.md), [operator-guide.md](operator-guide.md); settings:
  [CONFIG.md](CONFIG.md).
- Development: `pnpm dev`. Quick Test seeds: `sc-n32-30` (30 cases), `sc-n40-24` (24), `sc-n1-01` (12).

## Needs the owner's word

- Older forks, each to be confirmed or changed: unticking "Auto" drops the waiting step at once; an opened case's symbol
  turns grey with its case; a revealed owner's plate takes at most two case places of width; a prize plaque's name stands
  on one line with an ellipsis; the screen reader hears the artifact at "Open" (D52), before it has risen.
- The browser-test frame samplers (e2e1-04 of the audit) run only by hand and no workflow runs them: one shared
  `frameLoop` cannot be proven by CI; proposal: leave them as they are.
- From the adoption (BACKLOG): 170 (registration page: the lobby panel starts below the fold at 1280x630@1.5), 171 (show list links are 24 px high against the 44 px hit target; the kit's dense list allows 24), 172 (a long owner name without a space in "All cases"), 173 (the Sweep and the held clock). On master the lobbyRoom spec's older two-row check fails 5 of 5 at 1920x950 (not a flake, not caused by the branch).
- Needs the owner's hand: the Renovate app for the repository; the GitHub settings (BACKLOG 59).
