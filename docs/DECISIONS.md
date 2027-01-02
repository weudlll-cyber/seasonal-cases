# Decisions

The decisions that govern Seasonal Cases, as dated facts. Only the owner makes them; a change to
one is a new dated entry here, in the same commit as the work it governs ([CLAUDE.md](../CLAUDE.md)).
Proposals are listed in [CONCEPT.md](CONCEPT.md) §14 and in [HANDOVER.md](HANDOVER.md) until the
owner confirms them. Decisions D1 to D159 are in [DECISIONS-D1-D159.md](DECISIONS-D1-D159.md), D160 to D180 in
[DECISIONS-D160-D180.md](DECISIONS-D160-D180.md); all three files govern.

## What holds today

Where a later decision replaced an earlier one, the newest rule, word for word, with its number. The old entries stay
as they are; this list is a finding aid, not a decision.

- Highest number of cases: "The most cases is 36" (D126; replaces D3, D114, D118 to D120, D122).
- Stage: "No tables on any size. One composition for every PC size, scaled to the arena's box." (D126; replaces D122).
- Sign-in brake: "20 per 15 minutes brake that pair only. Per account across all addresses the brake starts at 100
  failures per 15 minutes. Per address across all accounts it stays at 20 failures per 15 minutes." (D55; replaces D51).
- Name on a registration card: "It ends with "…" after at least its first 10 characters; no whole-word cut." (D203;
  replaces D199).
- Development sign-in: "returns the same account for the same name and role" (D112; replaces D24).
- Dev stack: "shows everything production shows" (D121; replaces D105).
- Test rule: "After a change only a small test of exactly what changed: the unit tests of the touched files and the changed
  part on one screen in one window." (D174; replaces the sweep started by hand of D123).
- Merges: "The owner's word is needed for releases and tags only; an ordinary merge follows green CI and the planner's
  review of the diff (D183)." (D207).
- Coverage: "The coverage thresholds in vitest.config.ts are binding" (D207; replaces D64).
- Decision files: "DECISIONS-D1-D159.md and DECISIONS-D160-D180.md moved from docs/archive/ to docs/" (D206).
- Event log: "A failed write of the event log stops the server from taking changes instead of leaving a gap" (D209;
  replaces the earlier behaviour that reported the error and went on).
- Mail relay: "Mail to a relay that is not loopback goes only encrypted, or not at all" (D209).
- Production keys: "A production start refuses the committed development keys of apps/server/dev.env" (D209).
- Release tag: "Version 1.3.0 is tagged only after the owner's test" (D209).
- Repository docs: "Repository docs describe the current state and history stays in git" (D210).
- Failing admin section: "A failing admin section shows an error text instead of an empty panel" (D210).
- Old event logs: "No event logs older than 2026-11-22 exist outside the development machine; the shims for old logs go"
  (D210).
- Lists: "A list scrolls in its box, a half row at the edge is normal, three rows plus the own row are kept" (D211;
  replaces D141, D188 and D189).
- Tap targets: dense-list targets stay at the kit's 24 px, single buttons outside lists keep 44 px, no pixel rule of the
  game's own (D212).
- Cosmetic faults outside the game screen: "Cosmetic faults outside the game screen no longer hold a release; they are
  fixed together in the next version." (D213).
- Pages outside the game screen (step B, branch `proto/step-b`): every other page is a normal page that scrolls only
  where its content needs it, with flat panels and the first three before the full list (D214).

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
  `docs/archive/` (D1 to D180 now). `CLAUDE.md` says where. `docs/OPEN.md` is gone: `docs/BACKLOG.md` is the list
  and `docs/HANDOVER.md` the state.
- **D187 — Cases stays installable standalone with its own accounts (owner, 2026-12-22).** A standalone server keeps
  its accounts (password, 2FA, recovery). They are locked only where Cases runs embedded in the website, where only
  the website's login is reachable (`apps/server/src/websiteRoutes.test.ts`). The development sign-in exists only in
  a development build (D63).
- **D188 — Lists show whole rows (owner, 2026-12-22, with kit v0.67.0).** A list's minimum rows show whole; a half
  row under "More below" is allowed; headings are never cut.
- **D189 — The registration page stands without scrolling (owner, 2026-12-23).** For a player at 1280x630 the prize
  legend stands whole under the cases board and the screen shows one "More below" at most. The board gives up room
  (one whole row at least, the rest under its own "More below"); the legend does not
  (`apps/web/src/board/RegistrationBoard.tsx`, `board.css`).
- **D190 — The art palette stays Cases' own file (owner, 2026-12-23).** `apps/web/src/stage/palette.css`; the kit has
  no art palette.
- **D191 — The development sign-in stays in development builds only (owner, 2026-12-23).**
- **D192 — Code reduction happens before the owner's test (owner, 2026-12-23).** The owner tests after the complete
  audit (D182 stands).
- **D193 — Half rows apply to lists only (owner, 2026-12-23).** The stage with its cases is always shown whole.
- **D194 — Pictures per removal batch (owner, 2026-12-23).** One baseline of the review pictures at 1280x630@1.5 and
  1279x663@1.5 before the first batch. After a batch only the screens whose code it touched are taken again, at the
  same two windows, and compared with the baseline; a batch that touches no screen code gets none. A batch that made
  a picture worse is reverted. The final check at the three windows stays once at the end.
- **D195 — The `sc` admin command line stays (owner, 2026-12-23).** `pnpm sc admin promote` and `reset-2fa` are the
  only way to make the first admin and to reset a locked-out account in a standalone install (D187).
  Code reduction goes on elsewhere.
- **D196 — The four code-scanning alerts are dismissed as false positives (owner, 2026-12-23).** BACKLOG 154; each with
  file:line and reason in `docs/archive/MORNING-SC-N90.md`.
- **D197 — Dependabot alerts are on (owner, 2026-12-23).**
- **D198 — pnpm `minimumReleaseAge` and `blockExoticSubdeps` are on (owner, 2026-12-23).** `pnpm-workspace.yaml`
  (BACKLOG 156): a release is installed only when 3 days old, and no dependency of a dependency comes from a git URL or
  a tarball link.
- **D199 — A name on a registration card is never cut mid-letter (owner, 2026-12-23).** At the card's edge a long name
  breaks onto the next line, or ends with "…" when the card has no room for another line; the card's height stays and the
  first 10 characters always show.
- **D200 — Two-factor accounts stay; no website-mode review pictures for now (owner, 2026-12-23).** Standalone
  installation, D195.
- **D201 — A code-scanning alert that reads as a false positive is dismissed by CC after the owner's yes (owner, 2026-12-23).** A new alert goes into the morning sheet with file:line and reason; after the owner's yes CC dismisses it as a false positive with that reason as the comment. CodeQL's queries stay as they are. The command is in HOW-TO-CHECK; `.claude/settings.json` allows `gh api` on `code-scanning/alerts` only.
- **D202 — Read-only allow rules for Dependabot and secret-scanning alerts (owner, 2026-12-23).** `.claude/settings.json` allows `gh api` on `dependabot/alerts` and `secret-scanning/alerts`, path first; both are read only, never PATCHed. The nightly static-analysis run stays as it is; no new workflow.
- **D203 — A name on a registration card that does not fit ends with "…" (owner, 2026-12-24).** It ends with "…" after at least its first 10 characters; no whole-word cut. Real names may have up to 32 characters. It replaces D199's break onto a next line.
- **D204 — The Browsers failure is fixed only at its cause (owner, 2026-12-24).** The cause is found in the trace; a kit cause becomes a finding for the kit.
- **D205 — The nightly run covers both modes (owner, 2026-12-24).** The nightly run covers game mode and website mode; other tests and checks do not have to run in both modes. Cases' nightly run takes website mode when the nightly workflow is next touched, at the latest with the kit's test-tool step (BACKLOG 162). SC-N94 is cancelled; its work is replaced by the kit's list and fit rebuild.

## 2026-12-25

- **D206 — Governing decision files sit next to DECISIONS.md (owner, 2026-12-25).** DECISIONS-D1-D159.md and DECISIONS-D160-D180.md moved from docs/archive/ to docs/; together with DECISIONS.md they are the current decisions. docs/archive/ holds only history. This replaces the archive sentence in D182 and D186.
- **D207 — Coverage thresholds, living documents, merges (owner, 2026-12-25).** The coverage thresholds in vitest.config.ts are binding; this replaces D64's 'no coverage target'. The living documents named in D182 include docs/DECISIONS-D1-D159.md and docs/DECISIONS-D160-D180.md (D206). The owner's word is needed for releases and tags only; an ordinary merge follows green CI and the planner's review of the diff (D183).
- **D208 — Two-factor code tries are also limited per account across all addresses (owner, 2026-12-25).** 30 code tries per 15 minutes for one account, then 429 until the window passes; the limit of 10 per 15 minutes per account and address stays.

## 2026-12-26

- **D209 — Answers to the audit questions of 2026-12-25 (owner, 2026-12-26).** A failed write of the event log stops the server from taking changes instead of leaving a gap (server1-07). Mail to a relay that is not loopback goes only encrypted, or not at all (server2-12). A production start refuses the committed development keys of apps/server/dev.env (server1-12, docsroot-12). Not built: a cache for the chronicle and the open rounds (server2-14, server3-05); keeping expired registrations past a start (server2-01). Waiting: the legacy recovery-code hash goes with the kit's version that drops it (server1-15); the two second mechanisms go with the block plan (e2e2-01, packages-22). Version 1.3.0 is tagged only after the owner's test (docsroot-02).

## 2026-12-27

- **D210 — Owner's answers of 2026-12-27.** A failing admin section shows an error text instead of an empty panel (webscreens-10). CONCEPT.md is brought in line with today's game, facts only; repository docs describe the current state and history stays in git (docsroot-03). Cases has never run on a real server, so no event logs older than 2026-11-22 exist outside the development machine; the shims for old logs go (packages-10). The chronicle takes the result page's styling with the kit rebuild, one style everywhere (webscreens-06).
- **D211 — The kit's list rules replace Cases' own (owner, 2026-12-24; kit K262).** A list scrolls in its box, a half row at the edge is normal, three rows plus the own row are kept; D141, D188 and D189 no longer apply.

## 2026-12-28

- **D212 — Tap targets in dense lists stay at the kit's 24 px (owner, 2026-12-28, all games).** Tap targets inside dense lists (names; links such as the show list's "Result") stay at the kit dense list's 24 px. Single buttons outside lists keep the kit's `--sk-hit-target` (44 px). No game adds its own pixel rule for it.

## 2026-12-29

- **D213 — Cosmetic faults outside the game screen no longer hold a release (owner, 2026-12-29).** Cosmetic faults outside the game screen no longer hold a release; they are fixed together in the next version. For Cases the game screen is the show's stage while it runs; the start page, registration board, lobby and result page are other pages.

## 2027-01-01

- **D214 — Every page but the game screen is a normal page (owner, 2027-01-01, step B, all games).** The game screen (the show's stage while it runs) works without scrolling and is not touched. Every other page scrolls when its content needs it and does not scroll where the content fits the window; pages are laid out compactly and no shrinking fit serves them. Panels on those pages are flat, without a card frame (the kit's `Panel` look `plain`, the class `sk-panel--bare` on Cases' own boxes). A result page shows the first three before the full list. Where a page has settings and a list of players, the settings stand first (Cases has no such page). Built on the branch `proto/step-b` (draft PR #73) on the kit branch `proto/step-b`; it is not merged.
