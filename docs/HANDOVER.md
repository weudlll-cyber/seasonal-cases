# Handover

The state of Seasonal Cases for a new planning chat or a fresh CC session. Updated at the end of every piece. History:
[archive/HANDOVER-2026-12-24.md](archive/HANDOVER-2026-12-24.md) (SC-N87 to SC-N93),
[archive/HANDOVER-2026-12-22.md](archive/HANDOVER-2026-12-22.md) and the other files of [archive/](archive/).

## What the project is

A moderated community live show for the Seasonal Entertainment community: players claim numbered cases, the server
seals an artifact into each case with a public commitment, and a moderator opens the cases: a click, then three steps
(D19). [CONCEPT.md](CONCEPT.md) governs it; the owner's decisions are in [DECISIONS.md](DECISIONS.md) (D1 to D180 in
[DECISIONS-D1-D159.md](DECISIONS-D1-D159.md) and [DECISIONS-D160-D180.md](DECISIONS-D160-D180.md); latest D209).

## Where things stand (2026-12-26, SC-N98 to SC-N101)

- **SC-N99 audit themes (merged one by one, PRs #48 to #53):** the security, two-mechanisms,
  duplicate-code, dead-code, stale-comment-doc and magic-numbers themes of `audit/simpler-2026-12-25`; the sheet with a
  row per finding is in each PR description. The owner's answers to the audit questions are D209.
- **SC-N100 and SC-N101 (second chain `chore/audit2-*`, merged one by one, PRs #54 to #59):** #54 builds D209: a failed
  event-log write breaks the store (503, not ready), a non-loopback mail relay needs TLS, production refuses the
  committed dev recovery key and cookie secret (digests in `config.ts`; `production.test.ts` fails if `dev.env`
  changes without a new digest); the direction guard answers and logs every error of a command (SC-N101). All six are merged:
  #54, #55 (patch-on-patch: four fixes, the rest of the theme is "needs the owner's word", "needs a migration" or left
  to the block plan and layout; the table is in the PR), #56 (other: four fixes; two findings go with the kit's accounts module, one is stage layout; the table is in the PR), #57 (config-ci-ops: three comment and doc fixes; the other three findings need the owner's word), #58 (test-complexity: tests next to their code, seeded registration fuzz, shared fixtures and one sign-in helper; test files only), #59 (remaining findings built where nothing visible changes: one helper for the direction's socket messages, one limits table in localRoutes.ts, one `DEFAULT_SETTINGS`, comments; the rest are listed in the PR with their reason, mostly e2e changes that only a CI e2e run can prove).
- **SC-N98 (merged, PR #47):** two-factor code tries also limited to 30 per 15 minutes per account across
  all addresses (D208); D207 (coverage thresholds, living documents, merges) and the "What holds today" list at the top
  of DECISIONS.md; RELEASING asks for the owner's word for releases and tags only.
- **SC-N97 (merged, PR #45, 2026-12-25):** the audit's security fixes (data key,
  version argument, two-factor tries per address, admin page on a network error) and the stale facts in the decision
  files; BACKLOG 163 to 165 hold the audit's larger themes. The full audit (448 files read, 230 findings) is on
  `audit/simpler-2026-12-25` (`docs/audit/SIMPLER-2026-12-25.md`), not merged. The audit's `.claude/settings.json`
  findings (infra-01 to infra-03) go to the owner through the kit planner.
- **State:** everything is on `master` (D183), version 1.3.0, kit v0.67.6 (`pnpm kit:check`). Nightly runs of
  2026-12-24: Browsers red (BACKLOG 160, the kit's fit loop on the phone stage; kit block in
  [archive/MORNING-SC-N93.md](archive/MORNING-SC-N93.md)), Sweep red (BACKLOG 159), the rest green. Code-scanning,
  Dependabot and secret-scanning alerts: 0 open. The server changes only when the owner runs his update.
- **Hold until the kit's list and fit rebuild is released (D205):** Cases changes only red CI, security and dependency
  updates, and real game faults. No layout work on signs, fades, "More below" or pinned copies; no picture runs on the
  old state; no new work on Cases' own account code (the kit's accounts module replaces it after the owner's test,
  Cases first). SC-N94 is cancelled.
- **The plan:** "Umbau-Plan für Kit, Webseite und Spiele", <https://claude.ai/artifact/RqiEhKs4HYp6MNzcaz4gNt>. Kit steps 1
  to 4 come before the owner's test: the list and fit rebuild; the test tools reduced to two, with a night-to-night
  comparison; header and bars by container queries; the kit's CSS cleanup. After the test: the accounts module and
  points, settings from one value list, one installer.
- **When the kit releases the rebuild, Cases:** adopts it (pins only, D180); removes its own workarounds for the sign and
  the pinned copy; replaces the review helper's use of `data-sk-scrolls`; sets `--sk-list-ground` where a list sits on a
  picture or gradient; runs journey 7 again (BACKLOG 160); then does one final picture run in game mode and website
  mode.
- **Nightly:** the nightly run covers game mode and website mode (D205, BACKLOG 162); today it runs game mode only.
- **Where things are:** commands and the preview in [HOW-TO-CHECK.md](HOW-TO-CHECK.md) (preview 4420, game server 3991,
  client 5486; members Preview Host, Preview Player, Preview Tester); decisions in [DECISIONS.md](DECISIONS.md); open
  items in [BACKLOG.md](BACKLOG.md); the last pictures in `~/SeasonalPlay/cases/n93/`.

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

- Older forks, each to be confirmed or changed: unticking "Auto" drops the waiting step at once; an opened case's symbol
  turns grey with its case; a revealed owner's plate takes at most two case places of width; a prize plaque's name stands
  on one line with an ellipsis; the screen reader hears the artifact at "Open" (D52), before it has risen.
- Needs the owner's hand: the Renovate app for the repository; the GitHub settings (BACKLOG 59).
