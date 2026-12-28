# Handover

The state of Seasonal Cases for a new planning chat or a fresh CC session. Only what holds today; the history is in git
and [CHANGELOG.md](../CHANGELOG.md), older handovers in [archive/](archive/).

## What the project is

A moderated community live show for the Seasonal Entertainment community: players claim numbered cases, the server
seals an artifact into each case with a public commitment, and a moderator opens the cases (D19).
[CONCEPT.md](CONCEPT.md) governs it; the owner's decisions are in [DECISIONS.md](DECISIONS.md) (it names its files and
lists "What holds today").

## Where things stand

- `master` is version 1.3.0 on kit v0.67.6. The branch `chore/kit-0.68.0` (draft PR #61, never merged by a task) adopts kit 0.68.0 at commit 03d0805, **not yet tagged**: Cases is pinned to that commit; after the kit is tagged a small follow-up re-pins to tag v0.68.0 (Renovate's pattern takes tags only). The server changes only when the owner runs his update. The version 1.3.0 is tagged only after the owner's test (D209).
- **On the adoption branch:** the kit's musts are taken (`recoveryHash`, `rateLimitKey` null, 10 s default timeout, `useLeastRows(3)` on the start page, D211, `--sk-list-ground` on the lobby panel); the workarounds for signs, fades and pinned copies are gone; the start card's three layout rules stay in `shell.css` until the kit's fit takes the card's floor (BACKLOG 168). The review helper counts the game bar's rows from its items' positions. Journey 7 passes on the three phone projects.
- **Kit findings from the adoption (for the kit, nothing is built around them):** the kit exports `ROOT_FONT_EVENT` (src/refit.ts:37) from no entry, so `e2e/windows.ts` keeps its own event name until the re-pin follow-up, which switches to the kit's export (the kit's running fix); the probe counts a text sliding in at opacity above 0 as cut (src/testing/probeBase.ts:117-118, probeRules.ts:57-68 and :96-107; the owner plaque entering at 390x844, frames in the kit-finding pictures); the fit settles the start card on a scale that is over its box by 4 px (BACKLOG 169, kit src/fitMeasure.ts:169-204, src/fitSettle.ts:111-125 and :163-190).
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
- Needs the owner's hand: the Renovate app for the repository; the GitHub settings (BACKLOG 59).
