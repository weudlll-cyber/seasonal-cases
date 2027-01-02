# How to check

Commands only (D181). Run from the repository root in Git Bash. Output of a long run goes to a file under the
git-ignored `.local/logs/`; read only the failing part. What to run when: the kit HANDBOOK "How we check" and
[CLAUDE.md](../CLAUDE.md). Whatever had to be searched for, guessed or retried goes in here, in the same commit.

## Ports and folders

| What                         | Where                                                                          |
| ---------------------------- | ------------------------------------------------------------------------------ |
| Development                  | client 5470, server 3970, stand-in website 5380                                |
| Website-mode preview         | game server 3991, client 5486, preview 4420                                    |
| Browser tests                | 3980, 5480, 3990, 5485 (own servers, in memory, `.local/e2e/`)                 |
| Played matches, comparisons  | `~/SeasonalPlay/cases/match` and `/website`, `~/SeasonalCompare/cases`         |
| Build badge before measuring | `curl -s http://127.0.0.1:3970/healthz` (preview: `:3991/games/cases/healthz`) |

`game` must be `cases` and `commit` the head under test (`git rev-parse HEAD`); else nothing is measured.
`pnpm play` checks it itself. A stopped task can leave Node processes: `netstat -ano -p tcp`, end only those of this
repository by pid (`taskkill //PID <n> //T //F`).

## After a change

```sh
pnpm exec vitest run <files or folder> --reporter=dot
```

```sh
pnpm --filter @sc/web exec vitest run src/stage/rowsPlan.test.ts --reporter=dot
```

```sh
pnpm --filter @sc/web exec tsc --noEmit -p .
```

```sh
pnpm exec tsc --noEmit -p e2e
```

```sh
pnpm exec eslint <files or folders>
```

```sh
pnpm exec prettier --check <files>
```

- The web app's whole suite: `pnpm --filter @sc/web exec vitest run --reporter=dot --maxWorkers=4`. Many timeouts at
  5 s across unrelated files mean a loaded PC; run alone.
- Lint: `max-lines` (300, tests 400) and `complexity` (12) mean split by responsibility.
- `pnpm audit --audit-level high` before a task's first push; `pnpm kit:check` ends a chain (its line goes into
  HANDOVER); `pnpm exec knip` is report only.
- A kit round or a kit tag needs only the re-pin, CI, and the checks of what that round touched, as its adoption list
  names them. No Sweep, Played match or Browsers unless the round changes what they check.

## What proves a change (standing rule, SC-N121)

1. A change to how a screen looks is proven with the screen bench: the screen drawn from its recording at 1280x630@1.5,
   1279x663@1.5 and 412x915@2.625, compared with the baseline artifact (Baseline workflow, "The baseline"). Every picture
   that differs is opened at full size. No Played match and no Sweep for that.
2. Played match (both modes), Sweep and Browsers run once at the end of a whole rebuild, or when a change touches the show's
   flow, the server, or what a recording contains. Never per piece, never per fix.
3. A screen that has no recording yet gets its recording and mount first, in the same task, if the task changes that screen.
4. After a merged visible change the Baseline workflow runs again on master, and this file names that run (now: Baseline run
   53161663490), so the next comparison starts from today's state.

## Browser tests

Always through the scripts (they pass `-c e2e/playwright.config.ts`):

```sh
pnpm e2e --project=chromium e2e/journey1.spec.ts --reporter=dot
```

- Projects: `chromium`, `firefox`, `webkit`, `chromium-mobile`, `firefox-mobile`, `webkit-mobile` (the journeys),
  `screens` (sweep and its siblings), `play`.
- A CI failure: `gh run view <run-id> --log-failed > .local/logs/<task>-ci-failed.txt`, search for `✘`, run that spec
  with the project the log names. One job's log: `gh api repos/weudlll-cyber/seasonal-cases/actions/jobs/<job-id>/logs`.
- Dismissing a code-scanning alert (after the owner's yes, D201; path first, so the deny rule `Bash(gh api -*)` does not
  match): `gh api repos/weudlll-cyber/seasonal-cases/code-scanning/alerts/<n> -X PATCH -f state=dismissed -f dismissed_reason="false positive" -f dismissed_comment="<reason>"`.
  Needs the token scope `security_events` (`gh auth refresh -h github.com -s security_events`).
- Stop the development server and the preview's client first (Vite refuses a second dev client of one mode).

## One screen, one window; the owner's three windows

```sh
env SK_SHOTS=.local/screens/<topic> SK_SCREENS=result,stage-player SK_WINDOW=390x844 pnpm e2e --project=screens e2e/ownerScreens.spec.ts --reporter=dot
```

- Windows: `1280x630@1.5`, `1279x663@1.5`, `390x844`; leave `SK_WINDOW` out for all three. `SK_COUNT=24` for 24 cases.
  Screens: `registration-guest`, `registration-organiser`, `registration-player`, `start-loading`, `start-live`,
  `start-ended`, `stage-player`, `stage-viewer`, `stage-organiser`, `stage-loading`, `opened-player`, `owner-player`,
  `owner-organiser`, `owner-viewer`, `ceremony-end`, `result`, `result-organiser`, `result-viewer`.
- `SK_BOXES=".start-top,.lobby"` prints each selector's top, height, scroll height and client height.
- Pictures stay under `.local/screens/<topic>/` (git-ignored); the run does not empty it.

## Review pictures (for the kit, and the final test)

```sh
pnpm review:pictures --screens all --out .local/screens/<topic> --count 30 --seed sc-n32-30 --port 5480
```

- Fixed hard data (D178): `--count 30 --seed sc-n32-30`, `--count 24 --seed sc-n40-24`, `--count 12 --seed sc-n1-01`.
- The kit's review: in a fresh clone of `master`, `--kit <tarball|built folder> --scratch`; `--windows` narrows to some
  of the three. The run needs `--port` and three more (minus 1500, minus 1490, plus 5), all free. It writes
  `<screen>-<window>.png` and `badge.json`. Pack a kit build: `npm pack <kit clone> --pack-destination <folder>`.

## The played match

```sh
pnpm play
```

- When it runs: see "What proves a change" (replaces "Only where a change can have altered what the match shows (D184)").
  Alone on the PC; stop the dev server first.
- It ends red whenever it lists a finding; read `~/SeasonalPlay/cases/match/compare.md` (website mode: `.../website/compare.md`) (NEW, GONE, STAYED). Its pictures
  are embedded in `index.html` (`<article><h3>…</h3><p><b>kind</b> finding</p><img src="data:image/jpeg;base64,…">`);
  a scratch regex writes them out. One window: `env SK_PLAY_PART=1/3 SK_PLAY_OUT=<folder> pnpm play`.
- A night's seed: `env SC_PLAY_SEED=night-<run id> pnpm play`. Every run on CI has its own seed (`e2e/playSeed.ts:15`),
  so two runs seal other cases and open them in another order: a plate, lid or lower third lies over another row in
  another window. Compare runs by family (window, kind, the two parts without their texts and rows), not by the full
  line; the kit's own comparison is with the previous run of the same branch.
- Website mode (D205): `pnpm play:website`, the same match behind the kit's stand-in website with the roles signed in as
  members (Olga hosts, Ana plays, member 9 has no case, the viewer is a guest); the demo show starts on the harness's
  test route (`e2e/websiteServer.ts`, `apps/server/src/demoRoutes.ts`). The nightly run is `play-website.yml`, a workflow of
  its own, on a schedule of its own. Both nightly matches fail for a run without a result (no `compare.md` or no
  `summary.md`; kit K317): a green run has its report, a run page says which of the three it was.
- The match also records the screens the kit's bench can draw (K319): the start page, the stage as a viewer sees it, the
  result page, the admin page, my matches, my account, the privacy page, the chronicle and the two mail-link pages (the names
  in `SCREEN_NAMES`, `e2e/screenRecorder.ts`), for every window at each change of phase where the match shows them, as
  `recordings/<screen>@<window>-<hash>.json` next to the pictures (made-up names become "Player 1", "Player 2"). The page
  offers them as `window.__game` (`apps/web/src/lib/gameRead.ts`); a screen that reads the server hands what it read to the
  recorder as `answers` (by path, `apps/web/src/lib/recordedApi.ts`), so the recording holds everything the screen drew. The
  bench page `/dev/bench` (`apps/web/src/screens/BenchPage.tsx`, development build only) draws a recording in the live frame
  with the live screen's own code, and answers its reads from `answers`: it asks the server nothing and sends nothing.
- **The screen bench's proof** (live screen and bench picture byte for byte at 1280x630@1.5, 412x915@2.625 and 390x844; 390x844 has no reference run before Bench on the commit that added it) runs in the
  GitHub workflow `Bench` (`.github/workflows/bench.yml`, `gh workflow run bench.yml --ref <branch>`; it runs on no push), never on this PC. Three pairs are left out
  (`ProofAt.leftOut`, in the run's annotations; BACKLOG 180): start page live at 1280x630@1.5, result at 1280x630@1.5 and
  result at 412x915@2.625; every other picture is proved (Bench run 53162965600 on kit v0.70.0, the result at 412 as of Bench runs 53168770352 and 53169079056). Two jobs, so that a restart repeats only its part: `stage` (`e2e/bench.spec.ts`: the stage idle and
  owner, the result) and `pages` (`e2e/benchPages.spec.ts`: the start page with the registration open and with the show live,
  admin, matches, account, chronicle, privacy, reset, confirm). The artifacts `bench-stage` and `bench-pages` (14 days) hold,
  per state, `<state>/live`, `<state>/bench` (the pictures) and `<state>/recording.json`. The shared code is
  `e2e/benchProof.ts`. What the proof finds today (Bench run 53077402023, the same in runs 53073378405 to 53076588852): admin,
  matches, account, chronicle, privacy, reset, confirm, the start page with the registration open and the stage idle are byte
  for byte at both windows; the start page with the show live at 1280x630 does not come to rest on GitHub (the kit reports it
  not comparable; `unrest-*.json` in the artifact holds the boxes that move, only the kit's start card re-fitting); the stage as
  owner at 412x915 differs by 18 pixels (level 11 at most, the stage card's top corners) in some runs and the result page at
  1280x630 by 857 pixels (the commitment text, a sub-pixel shift) in some runs; a mount after the web fonts did not change this
  (run 53076588852) and was taken back. Not reproducible on this PC. One state on this PC, to check a fix: `pnpm e2e --project=screens e2e/benchPages.spec.ts -g "chronicle"`.
- **The baseline** (every screen's pictures from recordings, for the step-A adoptions): the GitHub workflow `Baseline`
  (`.github/workflows/baseline.yml`, started like `Bench`), never on this PC. It draws each recording in `e2e/recordings/`
  (`<state>.json`: screens as the recorder wrote them, made-up names, no secret; taken from the artifacts of a `Bench` run,
  `<state>/recording.json`) on the bench at 1280x630@1.5, 1279x663@1.5, 412x915@2.625 and 390x844, light and dark, root font 16 px
  and 32 px (`rootFontPx`, kit K362; `e2e/baseline.spec.ts`), and keeps them as the artifact `baseline` (14 days), one folder
  per state with `font-16` and `font-32`. The run of record is
  Baseline run 53161663490 (branch `chore/kit-0.70.0-step-a`, kit v0.70.0, artifact `baseline`): twelve states, 138 pictures
  (three windows, two schemes, two root fonts; the start page with the show live has none at 1280x630 light and at 1279x663,
  both schemes: the kit reports them not comparable, it does not come to rest, BACKLOG 180). Against Baseline run
  53077708484 (kit v0.69.0) the 16 px pictures differ in 14 of 68: the start page's registration board at 1280x630 and 1279x663 (the list's foot shadow, a 12 %
  fade since K365: the kit's look) and the stage (1 to 6 pixels by one level). To change
  what is drawn, replace the recording of that state from a newer `Bench` artifact in the same commit as the change.
- Each mode writes into a subfolder of the game's folder (`SeasonalPlay\cases\match`, `SeasonalPlay\cases\website`;
  `runFolder` in `e2e/play.spec.ts`, built on the kit's `playOutFolder` and given to `playMatch` as `out`): the kit empties the
  folder it is given at the start of a run (`playFolder`, `src/testing/play.ts`, when it carries the marker
  `.sk-play`), so a run can only empty what an earlier run of its mode wrote. `SK_PLAY_OUT` still names the folder
  (the kit's workflow, a one-window run). Files an older run left directly in `SeasonalPlay\cases` are stale.
- **Task pictures and evidence never go into `C:\Users\weudl\SeasonalPlay\cases`** (not into `match` or `website`
  either): the kit empties a run folder at the start of every local run, so only the last run's pictures stay. Task pictures, kit evidence and
  recordings go to `C:\Users\weudl\SeasonalPlay\cases-tasks\<task>\` (for example `cases-tasks\n106\`). Lost that way:
  `cases\n103\` (SC-N103) and `cases\n103\kit-finding\` (with `repro\`); not recoverable. The n103 screen pictures
  survive as copies in `.local/screens/n103/` (`before`, `after-b`, `after-c`, 27 Dec 2026).

## The step-A review (SC-N124, today's state)

Step A (PR #72, kit v0.70.0, head `6cd398f`) against two references: Baseline run 53077708484 (master, kit v0.69.0, 16 px
only, three windows) and run 53161663490 (the pin alone, kit v0.70.0, 16 and 32 px, three windows). Compared: Baseline run
53214050603 (head `e385368`, four windows), then 53286974557 and 53287843233 after the faults below. Every picture listed was
opened at full size: **99 of 99** (51 differing, 8 stage at 390x844, 40 others at 390x844); what the fix runs changed was opened too.
Verdicts of the 51: 18 "intended by the swap", 33 "the kit's look", 0 faults. Of the 48 at 390x844: 46 fine, 2 faults (fixed).

Differing pictures (light and dark each, unless named):

- chronicle, 16 and 32 px, 1280x630@1.5, 1279x663@1.5, 412x915@2.625 (12): the show card is the kit's `Panel` with a caption-style date
  and flat two-line plaques, the case at the line end — intended by the swap (c0211f8). At 412x915 and 32 px the plaque now
  takes four lines (slot, artifact, owner, case); before 6cd398f three, fine there, taller by one line now.
- result, 16 px, three windows (6): prizes are the kit's `Podium` plaques, the list the kit's `Ranking`; layout as before, 2–3
  levels at the desktop windows, boxes shift at 412 — the kit's look (`Podium`, `Ranking`; b727f84).
- result, 32 px, three windows (6): `ResultFrame` stacks head, reveal, places (`css/frames-base.css:59`), so where the window is
  narrow the case grid stands above the prize plaques; before, the prizes came first — the kit's look (`ResultFrame`). A layout
  change for the planner to know; the reference also broke "Halving Stone" into letters at 412 (fixed by e385368).
- start-live, 16 px, 412x915 (2): the "All shows" lobby is the kit's `Panel`, caption-style title, slimmer padding — intended
  by the swap (b05f08b). start-live, 32 px, 1279x663 dark and 412x915 dark (2): the brand logo's edge, no layout change —
  the kit's look (`BrandLogo` raster).
- start-registration, 16 px, 1280x630 and 1279x663 (4): "All shows" as a `Panel`, board rows the kit's `Ranking`, legend
  slimmer, a few px — intended by the swap (b05f08b).
- start-registration, 32 px, three windows (6): header and page shell 1–2 px apart (`DockedScreen`), content the same —
  the kit's look.
- stage-owner, 32 px, 1279x663, 1280x630, 412x915, light (3): 18 px, level 8–11, the commitment row only (hash
  anti-aliasing, BACKLOG 180) — the kit's look.
- stage-idle (6) and stage-owner (4) at 16 px against master only: 1–6 px, level 1, kit v0.70.0's raster (K361), not visible —
  the kit's look. Not drawn by the head run: start-live 16 px 1280x630 dark, 32 px 1279x663 light, 1280x630 dark and light,
  412x915 light (the state does not settle, a kit finding in `fitSettle`); the later runs drew some others, same cause.

390x844 (no reference): stage-idle and stage-owner, 16 and 32 px, light and dark (8): fine. Others (40), 16 and 32 px, light
and dark: account, admin, confirm, matches, privacy, reset, result, start-live, start-registration (36): fine. chronicle at
32 px (2, light and dark): **fault** — "Prize 1" touched "case 7" (the slot column shrank under its nowrap text); fixed at its
cause in `winnerPlaques.css` (697dfcb), which then broke "bot-7"; 6cd398f gives slot, artifact, owner and case a line each. Fine
now, and chronicle 16 px (2): fine.

What the fix runs changed (53286974557, 53287843233, against 53214050603): chronicle 32 px at 390x844 and 412x915, light and
dark (4), opened, fine; stage pictures 1–6 px at level 1 (raster noise, 25); start-registration 16 px 390x844 light, the logo
row (2627 px, level 36, image timing); start-live 32 px drawn or not drawn between runs (the settling finding above).

## Nightly runs (every task starts with them)

```sh
gh run list --workflow sweep.yml --limit 3 --event schedule --json databaseId,conclusion,createdAt,headBranch
```

- Once per workflow: `ci.yml`, `play.yml`, `play-website.yml`, `browsers.yml`, `sweep.yml`, `quality-stock.yml`, `static.yml`, `codeql.yml`.
- A red run: `gh run view <run-id> --log-failed > .local/logs/<task>-nightly.txt`, search `✘`, `failed`, `Error:`.
- A narrowed sweep on the PC (never the full one): `env SK_SWEEP_CHECKS=probe SK_SWEEP_ONLY=<screens> pnpm sweep > .local/logs/<task>-sweep-local.txt 2>&1`,
  search the log for `sweep found`.
- Kit pins: `pnpm exec vitest run tools/kitPins.test.ts --reporter=dot`.
- The five code-quality gates (kit K300; knip, jscpd, depcruise, sonarjs, stylelint): a pull request runs the job `gate` of `ci.yml`
  (new findings against its base only); the whole stock is counted by `quality-stock.yml` (summary and artifact `gate-stock`).
  By hand: `pnpm exec sk-gate stock --out .local/gate-stock` (several minutes, silent until it ends; settings in `sk-gate.json`).

## CI

```sh
gh run list --branch <branch> --limit 2 --json databaseId,status,workflowName
```

```sh
gh run watch <run-id> --exit-status > .local/logs/<task>-ci.txt 2>&1
```

- Jobs: `changes`, `verify`, `e2e`, `deploy`, `image`, `docs`, `security`; CodeQL is its own workflow.

## Servers on this PC (hidden, in the background)

```sh
pnpm dev > .local/logs/<task>-dev.txt 2>&1
```

- Development: http://localhost:5470 (admin at `/admin`); database `sc-dev-postgres-1` on 5570, mail on 8570. Never
  write test data into it; `pnpm dev:reset-db` only on the owner's word.
- Quick Test (`/admin`, development only): case count, prizes and a seed; the fixed seeds are above.
- Development sign-in: the start page's form or `e2e/helpers.ts` `signIn`; an admin by
  `pnpm dev:sc admin promote <name>` (writes the development database: owner's word).
- Website-mode preview, three processes and a database:

```sh
docker exec sc-dev-postgres-1 createdb -U sc sc_preview
```

```sh
node .local/probe/preview-server.mjs > .local/logs/<task>-preview-server.txt 2>&1
```

```sh
env SC_MODE=website SC_WEB_PORT=5486 SC_SERVER=http://127.0.0.1:3991 pnpm --filter @sc/web dev > .local/logs/<task>-preview-client.txt 2>&1
```

```sh
pnpm exec sk-preview --slug cases --app http://127.0.0.1:5486 --secret-header X-Sc-Proxy-Secret --secret-env SC_PROXY_SECRET --port 4420 > .local/logs/<task>-preview.txt 2>&1
```

- `SC_PROXY_SECRET` is the secret of `.local/probe/preview-server.mjs` (never printed or committed). The preview:
  http://127.0.0.1:4420/preview/ (members "Preview Host", "Preview Player", "Preview Tester"; the bar switches them).
  Throw the database away only when the task allows: `docker exec sc-dev-postgres-1 dropdb -U sc sc_preview`.

## Time limits and restarts

Nothing heavy runs on this PC. A run of more than 5 minutes goes to a GitHub workflow (CI, Sweep, Browsers, the played
matches, the quality stock, the bench proof and the baseline); locally only the tests of what changed and one screen in
one window to check a fix. Never two heavy commands at once.

Every time limit hit and every run started again after a stop, 2026-12-25 to 2027-01-01 (GitHub: the failed and
cancelled runs and their logs; this PC: the session log, counted once per tool result, in UTC days, including limit text
read from GitHub's logs). "Normal" is the median of the green runs (GitHub, 2026-12-18 on) or of the measured starts (this PC).

| What ran                                                       | Limit                        | Normal                          | Times in 7 days                                      | Cause and state                                                                                                                                                                                                                                                                                                     |
| -------------------------------------------------------------- | ---------------------------- | ------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Browsers, journey 7 on `chromium-mobile` ("Begin" click)       | test 90 s                    | 6.5 s                           | 16 of the 24 failed Browsers runs, 25 to 30 Dec      | The click found `.stage` and `.opening-facts` over "Begin" and retried to the limit (run 52663603306). All on kit v0.68.0 or older. The Browsers run on the pin v0.69.0 (52851071678) is green. Not reproduced on v0.69.0, so no cause to fix yet; the next Browsers run (SC-N119 piece 5) says whether it is gone. |
| Browsers, journey 3 on `firefox-mobile`                        | test 90 s                    | 13.8 s                          | 3 (27 Dec, branch `chore/sc-n102`)                   | A hang, not slowness (90 s is six times normal). Not seen since 27 Dec.                                                                                                                                                                                                                                             |
| Browsers, journey 6 on `webkit`                                | test 240 s                   | 13.7 s                          | 1 (27 Dec)                                           | As above.                                                                                                                                                                                                                                                                                                           |
| CI e2e and Browsers `screens`, `startFits.spec.ts` at 1920x950 | `expect.poll` 10 s           | 10.3 s for the test             | 2 (27 Dec, kit v0.68.0)                              | The page's fit mark still read `fit` when the poll ended (a page that did not come to rest). Not seen in the last 12 green CI runs.                                                                                                                                                                                 |
| CI `verify` (vitest)                                           | vitest's close wait 10 s     | none (only after a failing run) | 6 (5 on `proto/simple-fit`, 1 on `chore/kit-0.69.0`) | "close timed out after 10000ms" is printed after a run with a failing test; it is not the cause of the failure (30 Dec: two assertion failures in `useApi.test.tsx`, fixed in the branch). No limit to change.                                                                                                      |
| The e2e server's start on this PC (`e2e/playwright.config.ts`) | health check 60 s            | 20 s warm, 46 to 73 s cold      | 23 (log count; 4 in the night of 1 Jan)              | The server's module graph is compiled by `tsx` at every start and the PC's file cache was cold. Limit set to 120 s (`SERVER_START_MS`), two to three times the cold time. GitHub's runners did not hit it.                                                                                                          |
| A command of a session on this PC past its tool limit          | 2 or 10 minutes (the tool's) | 5 to 30 minutes                 | 72 (moved to the background)                         | Heavy runs on the PC (browser tests, picture sets, installs). They go to GitHub workflows now (the rule above); a long run is split so that a restart repeats only its part: Sweep (3 parts), the played matches (4 parts), Browsers (2 jobs), and from SC-N119 the bench proof per screen.                         |
| Workflow jobs past `timeout-minutes`                           | 10 to 60 min per job         | 0.4 to 12 min                   | 0                                                    | No job reached its limit. The 12 failed Sweep runs carry no time-limit message in their logs (their causes are not part of this count); the 4 failed Played match runs of 30 Dec failed on refused recordings (`props.show.result`), fixed since.                                                                   |
| Runs cancelled                                                 | concurrency (ci.yml:43)      | 7.5 min (CI)                    | 6 (CI 5, Browsers 1)                                 | A new commit of the same pull request cancels the run before it (ci.yml:43 to 45); the run of the newer head is the one that counts. The Browsers run's group does not cancel (browsers.yml:27 to 29), so that one was stopped from outside.                                                                        |

## Comparing

```sh
pnpm exec sk-compare --game cases --base <base-ref> --root ~/SeasonalCompare --run "pnpm e2e --project=screens e2e/compare.spec.ts" > .local/logs/<task>-compare.log 2>&1
```

- Name a helper the base lacks with `--capture e2e/compare.spec.ts,<helper>,e2e/playwright.config.ts`. After a merge:
  `pnpm exec sk-compare --clean cases --root ~/SeasonalCompare`. Nothing under `SeasonalCompare` is
  deleted or moved by hand.

## Server, website, installer

```sh
pnpm exec vitest run apps/server/src/websiteRoutes.test.ts --reporter=dot
```

- The installer harness runs on CI (`deploy`); on this PC only in an Ubuntu container:
  `docker run --rm -v "$PWD:/src" -w /src mirror.gcr.io/library/ubuntu:24.04 bash ops/test/installer.test.sh`.
  In Git Bash put `env MSYS_NO_PATHCONV=1` before `docker`, and where `node_modules/@seasonal/kit` is a Windows link
  pass the kit's real folder: `-e KIT_OPS=/src/node_modules/.pnpm/<the @seasonal+kit@… folder>/node_modules/@seasonal/kit/ops`.

## Where a part stops shrinking or growing

| Part                          | Shrinks or grows       | Stops at                                                         |
| ----------------------------- | ---------------------- | ---------------------------------------------------------------- |
| Stage's fit (`Stage.tsx`)     | down only (D145)       | 0.6; still over, the stage scrolls                               |
| Every other screen's fit      | down and up (kit)      | 0.6 and 1.5                                                      |
| Docked chat strip on stage    | down (D143)            | 100 px, the kit's least (`chatRoom.ts`); 120 px where room       |
| Studio screen                 | down, then gone (D143) | half its full height, or not shown                               |
| Row cases on a PC             | down, after the screen | 20 px wide (`caseBox.ts` `TOKEN_LEAST`)                          |
| Cases on a phone              | with the shelves       | a 44 px button (`phonePlan.ts`)                                  |
| Front case on a phone         | with the window        | 96 px wide (`frontBox.ts` `FRONT_LEAST`)                         |
| Owner plates                  | width, up to 3 levels  | ten characters (D133)                                            |
| Case number                   | with the case          | the kit's text floor, at most the display size (`case.css`)      |
| "All shows" on the start page | gives way to the card  | three rows, the rest scrolls in its box (D211)                   |
| Owner tag's medal             | with its name plate    | the plate's two lines, above the case number's title size (D156) |
| Prize plaques                 | share the row          | at most 24 rem each; number and artifact name whole (D155)       |
| Board and "All shows" lists   | to whole rows (D147)   | where not one row fits, nothing is cut (kit)                     |
| Result page's first part      | not at all (D148)      | as tall as its content; taller than the screen, it scrolls       |
| A player's name, anywhere     | to its holder's room   | its first ten characters, whole if up to eleven (D155)           |
| Guest's sign-in box           | its content's height   | what the lobby's least (three hit targets) leaves it (D165)      |
