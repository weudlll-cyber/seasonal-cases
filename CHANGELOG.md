# Changelog

What changed, by release. Older releases: [docs/archive/CHANGELOG-1.3.md](docs/archive/CHANGELOG-1.3.md) (1.3.0, SC-N67),
[docs/archive/CHANGELOG-1.2.md](docs/archive/CHANGELOG-1.2.md).

## Unreleased on `master` (SC-N97, SC-N92 and SC-N93, D201 to D210; SC-N98 and SC-N99 merged in SC-N100)

- **Step B preview (SC-N123, branch `proto/step-b`, draft PR #73, never merged without the owner):** the kit is pinned to
  the commit `28e1457` of its branch `proto/step-b`; every page but the show stage is a normal scrolling page
  (`DockedScreen otherPage`, `Shell.tsx`); the start page is one column; the result page shows the first three under the
  headline, then the proof, the reveal and the full list; the fit, grid and box code only those pages used, and the specs
  that tested it (`startFits`, `lobbyRoom`), are deleted; `startScrolls.spec.ts` proves the last line reachable; the
  `Baseline` also draws each scrolling page scrolled to its end (`<state>-end`) and writes `heights.json` per state (fits or
  scrolls, per window and root font); the panels of every page are flat (`Panel look="plain"`, `sk-panel--bare`, D214);
  `stripClear.spec.ts` proves every control of every scrolling page can be scrolled clear of the held chat strip; the list
  of shows is one column no wider than the page (a live row no longer pushes the start page past the window at 32 px).
- **Kit v0.70.0 (SC-N123, branch `chore/kit-0.70.0-step-a`, draft PR):** the pins say `v0.70.0` (`package.json` x4, `ci.yml`,
  `play.yml`, `play-website.yml`); the `Baseline` draws every state at the root font of 16 px and 32 px, and the `Baseline`
  and the `Bench` take 390x844 (scale 1) as a fourth window (Baseline run 53212549378: the eight stage pictures at 390x844
  opened, the stage at 32 px shows its arena cut by the chat strip as at 412x915, as before step A). End runs on the branch:
  Played match 53181280074, Played match website mode 53184414733, Sweep 53179211180, Browsers 53187162998, all green; their
  families against master's last scheduled runs (53070789976, 53071758099) differ in the board's scroll box (`sk-ranking`
  for `board-scroll`) and in which stage plates lie over a number in a run, none of a new kind.
- **Step A swaps (SC-N123):** the result page's placings are the kit's `Podium` prize plaques and its list of every case is
  the kit's `Ranking` (`screens/Result.tsx`, `result.css`; the page's two-line layout stays as CSS on the kit's classes).
  The chronicle's show card is the kit's `Panel` (title, winners, proof as its foot) and shares the result page's winner
  plaques (`screens/WinnerPlaques.tsx`, `winnerPlaques.css`): the chronicle no longer borrows `result-slot` and
  `result-owner` (BACKLOG 166 closed), its own `.chronicle-winners` rules are deleted. The start page's "All shows" is a
  `Panel` (`leastRows` 3, the kit's scroll body), the board's claim cards the rows of a `Ranking` with no place (the
  screen keeps the least-rows floor, the ranking's own is none), and the
  shell is the page of `DockedScreen` by `markPage=".shell"` (the fixed class `sk-docked-page` is gone). The prize legend stays Cases' own: the kit's `Panel` keeps its body at
  least three text lines, which makes the two-line legend taller and is a finding of the kit's own probe. On the stage, the least chat strip is the kit's `DOCK_STRIP.least`
  (`CHAT_LEAST` is gone from `stage/chatRoom.ts` and `e2e/stageTemplate.ts`), the players' sheet under the show's row is a
  `Panel` and its roster a `Ranking` whose place cell is the case number (`placeText`, shown from the case's Owner step). A winner plaque narrower than 17 rem (a 32 px root font on a phone) gives
  the artifact a line of its own, so no word breaks ("Pri/ze"; `winnerPlaques.css`).
- **CLAUDE.md (SC-N122):** its played-match sentence points to "What proves a change" in `docs/HOW-TO-CHECK.md`.
- **Bench proofs (SC-N120 to SC-N123):** on kit v0.70.0 (`watchBar` follows a header that moves, K363) every bench picture is
  proved but three pairs (BACKLOG 180, `ProofAt.leftOut`, named in the run's annotations): the start page live at 1280x630@1.5 and the result at 1280x630@1.5 and 412x915@2.625 (the hash's anti-aliasing);
  the stage as owner at 412x915@2.625 is proved again. The temporary push
  triggers of `Bench` and `Baseline` are removed (`workflow_dispatch` only).
- **Step A prepared (SC-N119, branch `chore/sc-n119-night`, draft PR):** the screen bench draws every screen (start page,
  stage, result, admin, my matches, my account, privacy, chronicle, the two mail-link pages) from a recording that holds the
  reads the page made (`recordedApi.ts`); the workflows `Bench` (proof, live against bench) and `Baseline` (the pictures of
  twelve recorded states at the owner's three windows, light and dark; `e2e/recordings/`); the stage re-plans when the web
  fonts are loaded (`useFontsLoaded`): BACKLOG 179 closed; BACKLOG 127's server-start cause is known and fixed (the start
  limit is 120 s, `e2e/playwright.config.ts`, table "Time limits and restarts" in `docs/HOW-TO-CHECK.md`); `docs/archive/STEP-A.md`
  is the inventory of the kit's step-A parts against this tree.

- **Kit v0.69.0 adoption (SC-N113, SC-N117 and SC-N118, branch `chore/kit-0.69.0`, PR #67; kit tag v0.69.0, commit 527299a, whose tree is the adoption's round 3, a3aa3ef, but for three kit docs):** the pins go to the tag in `package.json` (x4), `ci.yml`, `play.yml`, `play-website.yml` and the lockfile (tarball integrity from the tag commit's own bytes); the played match uses the kit's `playOutFolder` (`e2e/playFolder.ts` is gone) and fails without a report (K315, K317); one `CrashBoundary` at the client's root (K299); the five code-quality gates run as the kit's `sk-gate` (K300: pull-request jobs in `ci.yml`, the nightly stock in `quality-stock.yml`; `knip.yml` and the jscpd and dependency-cruiser jobs of `static.yml` are gone, BACKLOG 174 closed); the base blocks are the kit's: `useAction`/`ActionButton` (`lib/useAction.ts` is gone), `ConfirmButton` for "End show" and "Take over the direction" (`keepLabel` keeps the screens' own words, "Keep playing" and "No", K333), `ActionMessage` for every error and done line, `LoadState`/`useLoad` for the lists and pages that read once (`useApi` stays where `useLoad` cannot hold the last answer, an edited answer or a 404); the screen bench: the page offers the stage and the result page to the recorder (`window.__game`), the played match records them in both modes and `/dev/bench` (development build) draws a recording in the live frame, byte for byte as the live page (`e2e/bench.spec.ts`); two unused exports of the first gate stock are no exports; the bench draws the phone and the result page byte for byte, the stage at 1280x630@1.5 differs a little (BACKLOG 179). The gate jobs time out at 10 minutes (about twice sonarjs's 1 min 51 s). Runs on the branch at the earlier pin 5771d83: Played match 52847815167, Played match website mode 52849289631, Browsers 52851071678 and Sweep 52852648223 green. What players see: the end-show and take-over questions, the error and done lines and the loading and empty lines are the kit's look (same words, one line on a PC).

- **The website-mode played match starts on Linux (SC-N111, branch `fix/play-website-port`, BACKLOG 178 closed):** `e2e/playwright.config.ts` builds its `webServer` list from the requested project, so `play-website` starts only the website-mode servers and the stand-in website can take the game's port 5480, which the game-mode client held on every address. Before, the nightly's first run on master (52737146727) ended without a report; on the branch it has one (52746026598, four parts, pictures kept), and the game-mode match is unchanged in kind (52747264522). The minimatch security update (11.0.25, PR #64) is taken. Nothing is visible to players.

- **Night chain SC-N109 (branch `chore/sc-n109-night`, PR #63, on top of PR #61 and PR #62):** the played match writes into its own subfolder (`SeasonalPlay/cases/match`, website mode `.../website`), so the kit's emptying of the run folder reaches nothing else; on a PC the ceremony's end links stand in the studio's wall above the first row, so "See the result" no longer lies over a player's name (BACKLOG 176 closed); BACKLOG 153 closed (the phone ceremony of a show nobody claimed shows no cut plate or number). Players see the end links at the top of the stage on a PC, no longer over the rows.

- **The night chain on the adoption (SC-N104, branch `chore/sc-n104-night`, PR #62):** the nightly played match also runs in website mode (`play-website.yml`, project `play-website` behind the kit's stand-in on the game's fixed port; the demo route is shared with the dev routes in `demoRoutes.ts`); journey 3 waits for the row's glide to end before the next token tap (a player's tap is not lost; 10 of 10 on firefox-mobile and on chromium-mobile); BACKLOG 158, 131, 162, 167 closed, 141 and 116 re-checked, 164 and 165 settled (what stays is Cases' own), 174 (the kit's quality-gate runner is not in the kit package) and 175 (Renovate's pattern takes tags, pins were commits) new and closed with the re-pin to the tag v0.68.0, which Renovate's pattern reads again. Nothing is visible to players.

- **Kit v0.68.0 (tag, commit 994688d; SC-N109, branch `chore/kit-0.68.0`, PR #61, merged):** the pins go from round 6 (d1d590c) to the tag `v0.68.0` in `package.json` (x4), `ci.yml`, `play.yml` and the lockfile (tarball integrity from the tag's own bytes); the tag's tree is round 6's but for two kit docs. A kit round or tag needs only the re-pin, CI and what it touched (docs/HOW-TO-CHECK.md). Nothing is visible to players.
- **Kit at d1d590c, round 6, the tag v0.68.0 lands there (SC-N107, branch `chore/kit-0.68.0`, PR #61):** the pin moves from f71f832 to the kit's round-6 final head in `package.json` (x4), `ci.yml`, `play.yml` and the lockfile (tarball integrity from the commit's own bytes); round 6 asks nothing of the game (KF-29 rebuilds the plate of a held own row in CSS). D213 records the owner's rule that cosmetic faults outside the game screen no longer hold a release; BACKLOG 177 (website-mode header title wraps at 390x844) waits for the next version. Nothing is visible to players.
- **Kit at f71f832, round 5, the tag v0.68.0 lands there (SC-N106, branch `chore/kit-0.68.0`, PR #61):** the pin moves from ecaf574 to the kit's round-5 final head in `package.json` (x4), `ci.yml`, `play.yml` and the lockfile (tarball integrity from the commit's own bytes); round 5 asks nothing of the game (KF-27: the plate of a held own row covers a rounded row's corners). Task pictures now go to `SeasonalPlay/cases-tasks/<task>/` (docs/HOW-TO-CHECK.md). Nothing is visible to players.
- **Kit at ecaf574, round 4, tag pending (SC-N105, branch `chore/kit-0.68.0`, PR #61):** the pin moves from 23b3ec6 to the kit's round-4 final head in `package.json` (x4), `ci.yml`, `play.yml` and the lockfile (tarball integrity from the commit's own bytes); round 4 asks nothing of the game (KF-24 measures a folded header again when the page's fit settles); the start and registration pages look the same, header and fold included. Nothing is visible to players.

- **Kit 0.68.0 adoption (SC-N103, branch `chore/kit-0.68.0`, draft PR #61, kit first at 23b3ec6 (round 3), not yet tagged; D211, D212):** pins to the kit's commit; the lockfile's tarball integrity is the commit's own; `e2e/screens.spec.ts` gives `setTheme` the kit's `{ heldClock: true }` for the ceremony (KF-13) and the game's focus ring leaves the kit's scroll boxes, which draw their own (KF-17); round 3 needs nothing from the game (the start card stays inside its box after joins, the two fitted roots of the start page settle, the foot shadow no longer lies over the docked chat; Cases has no own-row or list-shadow rule); `e2e/windows.ts` takes the kit's `ROOT_FONT_EVENT` (KF-6); the recovery code is stored and looked up by `recoveryHash`; the address limit takes `rateLimitKey`'s null; the API client's 10 s default timeout is taken; the start page and the registration board keep at least three rows (`useLeastRows(3)`); the lobby panel sets `--sk-list-ground`. The game's own workarounds for signs, fades, pinned copies and scrolling boxes are removed; the start card's three layout rules stay (BACKLOG 168). The review helper counts the game bar's rows from its items' positions (no pixel allowance); the browser tests end a show a test left live; the trivy job joins the static analysis. The show list is the kit's dense list (every row as high as its words) and the result page gives every placing and every case cell one shape (a long name no longer pushes a number or the case to a line of its own; a long owner name in "All cases" ends with an ellipsis). Tap targets in dense lists stay at the kit's 24 px (D212). Nothing else is visible to players.

- **Docs to today's state, duplicate code, small updates (SC-N102, D210):** a failing admin section shows an error text instead of an empty panel (one `useApi` hook for the admin and account screens). CONCEPT.md describes today's game; the repository docs tell the current state and history stays in git; the list of decision files is in DECISIONS.md only. The shims for event logs older than 2026-11-22 are gone. The browser tests share one set of helpers (windows, lid waits, ports, mail, sign-in, reveal, seal seam, the planner's own names); the server tests share one harness (secrets, cookies, post and get, local sign-in); the three type-only import cycles are gone (types moved to `arenaTypes.ts`, `rowsTypes.ts`, `localAccounts.ts`). Minor and patch updates: nodemailer 10.6.11, vite 8.4.5, @vitejs/plugin-react 6.4.0, knip 6.58.0, typescript-eslint 8.77.0, minimatch 11.0.22. Nothing else is visible.

- **The owner's answers to the audit questions (SC-N100, D209):** a failed write of the event log breaks the store: the
  rows queued behind it are dropped, later changes are refused with a 503, `/readyz` is not ready; mail to a relay that
  is not loopback requires TLS; a production start refuses the committed development recovery key and cookie secret
  (by digest). A direction command that throws (such as the broken log) is answered with an ack and logged, not left as
  an unhandled rejection (SC-N101). Normal use is unchanged; each only acts when the database fails or a setting is wrong.

- **Audit patch-on-patch theme, second chain (SC-N100):** website mode no longer builds local mode's stores and
  limit (`localDeps`), one owner lookup per case in the projection, the app derives the signed-in user once, the
  settings form is driven by the catalogue's entries (no fallbacks, a missing entry or limit throws). No change in
  behaviour.

- **Audit other theme, second chain (SC-N100):** the show service no longer has a private `Step` that meant something
  else than the contract's `Step`; a socket leaves its show in one step (no scan of every show) and an unwatched show
  keeps no entry; socket data is typed instead of cast; `roleText` moved from the header to `lib/`. No change in
  behaviour.

- **Audit config-ci-ops theme, second chain (SC-N100):** the pnpm override comments say what they mean, the shared
  docs name no machine-specific path, the Playwright header lists every spec group. Comments and docs only.

- **Tests only (SC-N100, test complexity):** seeded registration fuzz; the sign-in brake, account-feed, start-card and
  take-over tests sit with their code and share fixtures; one sign-in/cookie/admin helper in accountDataRoutes.test.ts.
  No visible change.

- **Cleanups from the audit's remaining findings (SC-N100):** one helper for the direction's socket messages, one limits
  table in localRoutes.ts, one `DEFAULT_SETTINGS`, named limits in the settings catalogue, comments that give the reason
  and not the audit pass. No visible change.

- **Two-factor code tries per account (SC-N98, D208):** besides 10 per 15 minutes per account and address, 30 per 15
  minutes for one account across all addresses, then 429 until the window passes. D207 and a "What holds today" list
  in DECISIONS.md; RELEASING asks the owner's word for releases and tags only.

- **Audit security theme (SC-N99):** the development/test event log writes a redacted log to a temp file and renames it
  over the old one; `.gitignore` also covers any `*.env` but `dev.env`; comments state the loopback-mail, the
  timing-floor and the LAN-reachable development sign-in assumptions.

- **Audit two-mechanisms theme (SC-N99):** removing a two-factor secret deletes its recovery codes and the secret in
  one transaction; the settings' season preview for "the show's season" is a named constant.

- **Audit duplicate-code theme (SC-N99):** one case-number check for claim and select (`caseProblem`), the three
  identical actor branches of `redactPlayer` joined, one recovery-code writer in the two-factor store, the account
  feed's kinds written once, the sign-in's "@" test made once. No change in behaviour.

- **Audit dead-code theme (SC-N99):** unused exports of the domain package removed, a failed rollback no longer hides
  the real error and drops its connection, dead `.lobby-state` CSS rule, dead `.gitattributes` and `.dockerignore` lines,
  a dead branch in a browser-test spec. No change in behaviour.

- **Audit stale-comment-doc theme (SC-N99):** README status, comments that cited sections or versions that no longer
  exist (CLAUDE.md "Architecture rules" and "Tests and checks", kit v0.11.0, D37, "badges", D105), the image tag
  example, a garbled journey header. Comments and docs only.

- **Audit magic-numbers theme (SC-N99):** `MINUTE` and `HOUR` are defined once (`apps/server/src/timeUnits.ts`) instead
  of in four route files and inline; the artifact images are two named lists instead of a slice at 8. No change in
  behaviour.

- **Security fixes of the audit of 2026-12-25 (SC-N97):** a production start refuses an `SC_DATA_KEY` of one repeated
  byte (the committed development key); an installer or `scases` version may not start with "-"; the two-factor code
  tries (10 per 15 minutes) count per account and address; the admin accounts block shows a failed two-factor status
  call instead of taking it for "not asked" (only a 404 does). Stale repository facts in the decision files corrected;
  BACKLOG 163 to 165 added.

- **Registration names (D203):** a holder's name on a card stands on one line and ends with "…" after at least its first
  10 characters where it does not fit (`PlayerName`, the plaques' rule); it replaces the break onto a next line (D199).
- **Kit v0.67.6** (K247 to K249, pins only): the "More below" fade is a pixel mask; no blank band on the registration and
  result screens (BACKLOG 161 closed). The Browsers failure of 2026-12-24 is a kit finding (BACKLOG 160, D204).
- **Kit v0.67.2 to v0.67.5** (K227 to K246, pins only): no cause named in Cases.

## SC-N90 (D196 to D200)

- **pnpm** refuses releases younger than 3 days (`minimumReleaseAge`) and exotic sub-dependencies (`blockExoticSubdeps`) (D198).
- **Kit v0.67.1** (K219 to K222, pins only): "More below" on the result screens is correct; the `SK_BOXES` print now also gives scroll and client width.
- **Registration names:** measured, the card clips nothing; the cut look is the demo data (names sliced at 32 letters).

## SC-N88 (D189 to D195)

- **Registration board** gives up room to the prize legend: floor of one whole row, the legend does not shrink. At
  1280x630 the player's page no longer scrolls, the legend stands whole and one "More below" shows (D189).
- **Smaller:** one `Rect`/`meets` for the stage plans; one `quickTestShow` helper replaces 13 copies in the e2e specs.
  The `sc` admin command line stays (D195).

## SC-N87 (D181 to D188)

- **Smaller:** the working rules are the kit's HANDBOOK with a short CLAUDE.md; settled documents moved to
  `docs/archive/`; knip findings cleared; `screens.css` split; `pnpm sheets` (contact sheets) removed.
- **Start page** says "Loading…" while the current show is asked; the account delete form opens with its final fields.
- **Command guard:** read-only chains, pipes and second lines pass (D185).
- **Kit v0.67.0** (K218): "More below" is an overlay and a list shows whole rows with a half row under the sign (D188);
  the game's calls lose `game`, `afterFonts` and `wholeRows`; the registration board declared `useLeastRows(2)`
  (SC-N88 changed it to 1, D189).
- **Kit v0.66.11** (pins only).

## Nightly runs and the kit pins (D171)

- **Nightly runs check the current state:** the kit pins of `ci.yml` and `play.yml` equal the package pin and a test holds every
  workflow pin equal to the package pin; Renovate moves them together in one "seasonal kit" PR. New nightly runs: the
  layout sweep, every CI job (with the dependency audit and the secret scan) and the kit's static analysis.
- **No image pulls from Docker Hub** (D175): same tags and digests from `mirror.gcr.io` (Postgres, Node, ShellCheck,
  lychee) and `ghcr.io` (Mailpit), in the workflows and the dev compose file. The server keeps Docker Hub by default:
  the Dockerfile and `ops/compose.yml` take the registry from a variable, and CI's image job passes the mirror.
- **Journey 1 waits for its states:** the case's flight and the ceremony's last winner are waited for, not timed (the
  two failed on a slow WebKit runner).
