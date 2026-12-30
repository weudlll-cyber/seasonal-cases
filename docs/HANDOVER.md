# Handover

The state of Seasonal Cases for a new planning chat or a fresh CC session. Only what holds today; the history is in git
and [CHANGELOG.md](../CHANGELOG.md), older handovers in [archive/](archive/).

## What the project is

A moderated community live show for the Seasonal Entertainment community: players claim numbered cases, the server
seals an artifact into each case with a public commitment, and a moderator opens the cases (D19).
[CONCEPT.md](CONCEPT.md) governs it; the owner's decisions are in [DECISIONS.md](DECISIONS.md) (it names its files and
lists "What holds today").

## Where things stand

- `master` is version 1.3.0 on kit v0.68.0 (PRs #61, #62 and #63 are merged; master's head was 245a3ca, the merge of #63, on 2026-12-30; #61's merge commit is b480820; the kit's **tag v0.68.0**, commit 994688d; package.json x4 and the workflow pins say `v0.68.0`, the lockfile's tarball integrity is the tag's own bytes, `pnpm install --frozen-lockfile` proves it). The server changes only when the owner runs his update. The version 1.3.0 is tagged only after the owner's test (D209).
- **Taken with the adoption:** the kit's musts are taken (`recoveryHash`, `rateLimitKey` null, 10 s default timeout, `useLeastRows(3)` on the start page, D211, `--sk-list-ground` on the lobby panel); round 2 and 3 items taken: `{ heldClock: true }` for the ceremony (KF-13), the focus ring that leaves the kit's scroll boxes (KF-17); the workarounds for signs, fades and pinned copies are gone; tap targets in dense lists stay at 24 px (D212); the start card's three layout rules stay in `shell.css` until the kit's fit takes the card's floor (BACKLOG 168; not re-tried on round 3). Round 3 fixed on the kit side what Cases had found: the start card is 0 px over after joins and `sk-refit` at 1280x630@1.5, 1279x663@1.5, 1024x600@1.5 and 390x844 (K293, KF-19); the start page's two fitted roots no longer flip the fit mark (0 writes in 6 s at 1024x600 16 px and 1920x950 32 px, before 80 to 102 a second; KF-22); the foot shadow is clipped and no longer lies over the docked chat (K294, KF-20). Cases has no own-row or list-shadow rule, so KF-18 and KF-21 need nothing. The three full runs on 6a56dd4 are green (Played match 52381902874, Sweep 52381912975, Browsers 52381922698); against master's last scheduled runs the played match has 54 findings stayed, 12 gone, 10 new (all owner tag or front case over dimmed rows' cases and plates, which D131 allows), the Sweep has none left (master 27), Browsers is green where master's firefox-webkit job failed.
- **SC-N104 (PR #62):** the nightly played match runs in website mode too (`play-website.yml`, `pnpm play:website`; the new workflow file can be started by hand only once it is on master); journey 3 waits for the row's glide (BACKLOG 167 closed); the kit's quality-gate runner is not in the kit package (BACKLOG 174); Renovate does not see the kit's commit pins (175, owner's word). Runs on the branch: Played match 52443867882 green (against #61's 52381902874, same kit and app: 392 findings stayed, 116 gone, 87 new: 74 covered parts while moving, 12 at rest, 1 scrollbar (the plaque row's text differs); the seed is per run, so plates and lids move between windows; 12 new and 13 gone families, each a plate, lower third, lid or icon over a row, D131; no scrollbar family is new), Browsers 52443876824 green (master's last scheduled run fails in firefox-webkit). `play-website.yml` was started once by hand on master (run 52737146727, 2026-12-30) and ended without a report: the stand-in website cannot listen on 127.0.0.1:5480 while the game-mode client holds 0.0.0.0:5480 on Linux. SC-N111 fixes it at the cause (`e2e/playwright.config.ts` starts only the website-mode servers for `play-website`; BACKLOG 178 closed): on the fix branch the nightly has its report (run 52746026598), and the game-mode match is the same in kind (52747264522); the nightly on master has a result once that branch is merged. The account screens keep their own blocks until the next block round (BACKLOG 164, the owner); the kit pins are on the tag v0.68.0, so Renovate sees them again (BACKLOG 175 closed). The open front case and the plate over the dimmed rows are D131; the one website-mode family is BACKLOG 176.
- **SC-N109 chain (PR #63, on top of #61 and #62):** the played match writes into its own subfolder (`e2e/playFolder.ts`, C1); on a PC the ceremony's end links stand in the studio's wall above the first row, so "See the result" no longer lies over a name (`moments.css`, BACKLOG 176 closed, C2); the phone ceremony of a show nobody claimed shows no cut plate or number at 390x844 and 320x568 (BACKLOG 153 closed; the 480x844 and 640x844 walk of the sweep was not repeated, a red nightly sweep reopens it, C3); no dependency or security update was due (C4). Runs on fc68c0a: CI, CodeQL, Played match 52651978018 and Browsers 52651989278 green. Against #61's played match (52636402307): 514 to 398 findings, 42 families stayed, 29 gone, 12 new, all covered parts (ceremony chips over names at rest, D162; plate, art or lid over a number or case while moving, D131), none of a new kind. The artifacts of run 52381902874 have expired.
- **Kit v0.68.0 (tag, SC-N109):** the tag's tree equals round 6 (d1d590c) but for two kit docs; rounds 4 to 6 asked nothing of Cases (KF-24 measures a folded header again once the page's fit settles; KF-27 and KF-29 rebuild the held own row's plate, which Cases does not have). A kit round or tag needs only the re-pin, CI and what it touched (HOW-TO-CHECK "After a change"). D213: cosmetic faults outside the game screen no longer hold a release (BACKLOG 177).
- **Kit findings still open:** on the tag the kit's quality-gate runner is not in the package (BACKLOG 174) and the old list in BACKLOG 116 (ResizeObserver loop notice, `.sk-result` least width, `.sk-result-more` padding, header and docked chat at 320x568 and 32 px). The pictures and recordings of the faults the kit has fixed (`SeasonalPlay/cases/n103/kit-finding/`) are gone: a local played match emptied `SeasonalPlay/cases` itself; since SC-N109 each mode has its own subfolder (`match`, `website`; `e2e/playFolder.ts`); the n103 screen pictures survive in `.local/screens/n103/`.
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
- From the adoption (BACKLOG): 170 (registration page: the lobby panel starts below the fold at 1280x630@1.5; decided again once the kit fixes 168 and 169). On master the lobbyRoom spec's older two-row check fails 5 of 5 at 1920x950 (not a flake, not caused by the branch).
- Needs the owner's hand: the Renovate app for the repository; the GitHub settings (BACKLOG 59).
