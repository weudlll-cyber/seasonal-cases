# Handover

The state of Seasonal Cases for a new planning chat or a fresh CC session. Only what holds today; the history is in git
and [CHANGELOG.md](../CHANGELOG.md), older handovers in [archive/](archive/).

## What the project is

A moderated community live show for the Seasonal Entertainment community: players claim numbered cases, the server
seals an artifact into each case with a public commitment, and a moderator opens the cases (D19).
[CONCEPT.md](CONCEPT.md) governs it; the owner's decisions are in [DECISIONS.md](DECISIONS.md) (it names its files and
lists "What holds today").

## Where things stand

- Everything is on `master` (D183), version 1.3.0, kit v0.67.6 (`pnpm kit:check`). The server changes only when the
  owner runs his update. The version 1.3.0 is tagged only after the owner's test (D209).
- **Hold until the kit's list and fit rebuild is released (D205):** Cases changes only red CI, security and dependency
  updates, and real game faults. No layout work on signs, fades, "More below" or pinned copies; no picture runs on the
  old state; no new work on Cases' own account code (the kit's accounts module replaces it after the owner's test).
- **The plan:** "Umbau-Plan für Kit, Webseite und Spiele", <https://claude.ai/artifact/RqiEhKs4HYp6MNzcaz4gNt>.
- **When the kit releases the rebuild, Cases:** adopts it (pins only, D180); removes its own workarounds for the sign and
  the pinned copy; replaces the review helper's use of `data-sk-scrolls`; sets `--sk-list-ground` where a list sits on a
  picture or gradient; runs journey 7 again (BACKLOG 160); then does one final picture run in game mode and website
  mode.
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
