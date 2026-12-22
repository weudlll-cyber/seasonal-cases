# How to check

The exact, copyable way to run every check and helper of this repository (D132). Read it before the
first check of a task. A check that had to be searched for, guessed or retried is written in here, in
the same commit as the work. Which checks a change needs, and where they run, is CLAUDE.md "How we
check"; this sheet only says how.

Every command is one command: no `&&`, `;`, `|` or second line (the command guard blocks them,
CLAUDE.md "Git"). Run them from the repository root in Git Bash unless the entry says otherwise.
"Verified" names the date a run of this exact command answered as written here; "not yet verified"
means it is taken from earlier sheets, the README or the code, and was not run for this sheet.

Long output goes to a file under the git-ignored `.local/logs/`; read only the failing part (search
or tail), never a passing run's whole output.

## Before any measurement

### 0. Own ports, own folders, the build badge

```sh
curl -s http://127.0.0.1:3970/healthz
```

```sh
git rev-parse HEAD
```

- When: before every measurement or played run (CLAUDE.md "Sessions on the owner's machine"). The
  preview's server: `http://127.0.0.1:3991/games/cases/healthz`.
- The first answers `{"status":"ok","game":"cases","version":"<version>","commit":"<sha>"}`; `game` must
  be `cases` and `commit` the second command's line. The commit is the one the server was started at:
  restart a server after a commit. If they differ, do not measure and say so in the report.
- Cases's ports: 5470/3970 (development), 4420/3991/5486 (preview), 3980/5480/3990/5485 (browser
  tests). Its folders: `SeasonalPlay\cases\` and `SeasonalCompare\cases\` in the home folder.
- `pnpm play` reads the badge of its own server and fails on any other.
- Verified 2026-12-14 (the server test of the answer).

## Fast checks of a change (tier 1)

### 1. Unit tests of one package

```sh
pnpm exec vitest run packages/domain --reporter=dot
```

- When: after every change to a package; name its folder (`packages/domain`, `packages/application`,
  `packages/contracts`, `packages/ui`, `apps/server`, `apps/web`).
- Touches: nothing outside the process (the store tests use a schema of their own and drop it).
- Time: about 10 s for `packages/domain`; `apps/web` about 2 min.
- Output: dots; failures with file and line.
- A failure: the `FAIL` block names the test and the assertion; fix the cause, do not re-run.
- `Failed to start forks worker` or 5 s timeouts across unrelated files mean a loaded PC (Windows Defender
  scanning, or another project's run), not the change: start it alone (no typecheck or lint beside it) with `--maxWorkers=4`.
- The whole web app: `pnpm --filter @sc/web exec vitest run --reporter=dot --maxWorkers=4` (about 7 minutes on a
  busy PC). With the default of 14 workers on a busy PC (another game's run beside it) 14 first renders of the stage
  tests timed out at 5 s (SC-N71) and every one passed alone: a timeout across the stage files is the load, not the code.
- A run of a few files from the root can end with "close timed out after 10000ms … 7 Vite servers from exiting"
  after "passed": the runner's own teardown, the result stands (seen 2026-12-17).
- Verified 2026-12-13.

### 2. Unit tests of a few files in the web app

```sh
pnpm --filter @sc/web exec vitest run src/stage/rowsPlan.test.ts --reporter=dot
```

- When: after a change in `apps/web`; paths are relative to `apps/web`. `src/stage` runs the whole
  stage folder (about 2 min, 471 tests).
- Touches: nothing (jsdom).
- Time: 5 s to 1 min per file.
- A failure: as in 1. The run ends with `ERR_PNPM_RECURSIVE_EXEC_FIRST_FAIL`; the cause is above it.
- Verified 2026-12-09.

### 3. Typecheck

```sh
pnpm --filter @sc/web exec tsc --noEmit -p .
```

```sh
pnpm exec tsc --noEmit -p e2e
```

- When: after any TypeScript change; the first for the web app (any package: `pnpm --filter <name>
exec tsc --noEmit -p .`), the second for the browser tests.
- Touches: nothing. Time: 20 to 60 s each. No output means clean.
- The whole repository's typecheck is `pnpm typecheck` (CI's `verify`; not run locally, tier 1).
- Verified 2026-12-09 (both).

### 4. Lint of the touched files

```sh
pnpm exec eslint apps/web/src/stage e2e/stageGeometry.ts
```

- When: before every commit, with the touched files or folders.
- Touches: nothing. Time: 20 to 60 s. No output means clean.
- A failure: `file:line rule`. `max-lines` (300, tests 400) and `complexity` (12) mean split by
  responsibility; `restrict-template-expressions` wants `String(n)` around a number in a template.
- Verified 2026-12-09.

### 5. Format check of the touched files

```sh
pnpm exec prettier --check CHANGELOG.md docs/HANDOVER.md apps/web/src/stage/ownerBadge.css
```

- When: before every commit; a docs-only change gets only this. `--write` in place of `--check` fixes.
- Touches: nothing (`--write`: the named files). Time: a few s.
- The pre-commit hook (lefthook) formats the staged files and runs gitleaks anyway.
- Verified 2026-12-09.

### 6. Dependency audit

```sh
pnpm audit --audit-level high
```

- When: before a task's first push and after a red security job (K132).
- Touches: the network (the registry). Time: about 10 s.
- Output: `No known vulnerabilities found`, or the advisories; fix them in the same push (D97).
- Verified 2026-12-09.

### 7. The kit's version

```sh
pnpm kit:check
```

- When: at the end of every chain; its line goes into HANDOVER's "Kit" line.
- Touches: the network (the kit's tags). Time: a few s.
- Output: `kit: pinned vX, newest vY, current`.
- Verified 2026-12-09.

## Browser tests

All browser tests start their own servers from `e2e/playwright.config.ts`: the game on 3980/5480,
the website-mode game on 3990/5485, data in memory and under `.local/e2e/` (`DATABASE_URL` empty),
never the development database. Always pass `-c e2e/playwright.config.ts` (the `pnpm e2e` script
does); without it Playwright finds no project and reaches no server (seen 2026-12-08).

### 8. One browser spec in one browser

```sh
pnpm e2e --project=chromium e2e/journey1.spec.ts --reporter=dot
```

- When: a change touches what that spec checks (a UI text, test id, route, event wording).
- Projects: `chromium` (the journeys, `access`, `stageSizes`), `firefox`, `chromium-mobile`,
  `firefox-mobile`, `webkit`, `webkit-mobile` (the journeys), `screens` (the sweep and its siblings:
  `screens`, `openingFrames`, `headerSteps`, `compare`, `stageOverlap`, `ownerView`, `noScroll`).
- Touches: ports 3980, 5480, 3990, 5485; `.local/e2e/`. Time: 1 to 3 min with the servers' start.
- Output: dots; a failure prints its error and a trace under `test-results/`
  (`pnpm exec playwright show-trace <trace.zip>`).
- Not yet verified (the same form ran as 9 and 10).

### 9. Reproduce a CI journey failure

```sh
gh run view <run-id> --log-failed > .local/logs/<task>-ci-failed.txt
```

Then search the file for `✘` and `failed` (the Grep tool, or `grep -n "✘" <file>`), read only the lines
around the first `✘`, and run that one spec as in 8 with the project the log names.

- Touches: GitHub (read only). Time: seconds.
- Verified 2026-12-09 (the log part).

### 10. The all-sizes stage test

```sh
SK_STAGE_SHOTS=C:/Users/weudl/SeasonalCompare/cases/<task>-pictures pnpm e2e:sizes --reporter=dot
```

- The only way to start `e2e/stageSizes.spec.ts`: the script fixes the config, the `chromium` project
  and the spec. Without `SK_STAGE_SHOTS` it takes no pictures.
- The windows are one list, `e2e/windows.ts` `WINDOWS` (D137): the kit's check sizes (`SWEEP_SIZES`: 1920x950,
  1280x720, 1024x600, 390x844, 320x568) and 1920x1200. The owner's two 150 % windows (1280x630 and 1279x663 at
  devicePixelRatio 1.5, the names carry `@1.5`) are in the list only with `SK_WINDOWS_150=1` (D137, 2026-12-10):
  no push and no pull request runs them. They run in the nightly job `windows-150` of
  `.github/workflows/browsers.yml` (on demand: `gh workflow run browsers.yml --ref <branch>`) and by hand:
  `SK_WINDOWS_150=1 SK_STAGE_ONLY=1280x630@1.5,1279x663@1.5 pnpm e2e:sizes --reporter=dot`; the same variable
  adds them to the look-through (11) and to the size specs of the `screens` project. The layout (phone or desktop) is read from the kit's `data-sk-view`, and on a desktop window
  from 1024x600 up the test asks for `data-sk-fit="fit"` on the stage and no scroll of the docked screen. The
  32 px root font part of the kit's check runs once in the sweep workflow (`sweep.yml`), not here.
- Narrow it while working: `SK_STAGE_ONLY=1280x720,1280x630@1.5` (windows by name), `SK_STAGE_COUNTS=24,30`,
  `SK_STAGE_THEMES=light`, each a comma list, put before `pnpm`. CI runs every view.
- Pictures: `<window>-<theme>-<count>-<state>.png` (72 with no filter: 6 windows; 96 with the 150 % windows) and `findings.json` (per view:
  the plan, `fits`, `limit` (the planner's step: `rule`, `screen-lower`, `screen-out`, or `plates` where the
  cases are below the rule after the screen has left, D133, D135), the screen's height (null: left out),
  the row case's width, the findings by kind, and `allowed`, what the front case and the owner tag lie
  over, D131) in the `SK_STAGE_SHOTS` folder. The run does not empty the folder. While working, point it
  at `.local/screens/<topic>` (git-ignored); `C:/Users/weudl/SeasonalCompare/...` is for the owner's final
  pictures only, and nothing in it is deleted.
- Read the findings with one `node -e` over `findings.json` (as in the SC-N44 report); a view
  fails where any list under `findings` is not empty.
- Touches: ports 3980/5480, 3990/5485. Time: about 20 min for all 96 views; four windows with 24 cases and one
  theme about 6 min. Start it as a background run: the spec sets its own timeout (2,400,000 ms), a
  `--timeout` flag changes nothing.
- A stale `scroll` mark (the stage says `data-sk-fit="scroll"` while nothing is cut) comes from a layout that
  changed after the kit's fit without the box resizing (an async re-plan, a row that grew): read the part
  that is `hidden` in the kit's `measure` (`src/fit.ts`) before touching sizes.
- Verified 2026-12-08 (all views); 2026-12-09 (narrowed, with `SK_STAGE_SHOTS` under `.local/screens`);
  2026-12-10 (all 96 views at head 310a5f5, no faults).

### 11. The look-through of every screen

```
SK_REVIEW_OUT=C:/Users/weudl/SeasonalCompare/cases/<task>-review pnpm e2e --project=screens e2e/review.spec.ts --reporter=dot
```

- Plays a show on an in-memory server and takes `<screen>/<window>-<theme>-<role>-<state>.png` at every window of
  `e2e/windows.ts` (see 10, the 150 % windows only with `SK_WINDOWS_150=1`), light, and dark at 1920x950, 1280x720,
  1280x630@1.5 and 390x844 (`SK_REVIEW_ONLY=1280x720,390x844` narrows it by window name); a step that fails is written to `errors.txt` in the folder and the
  run goes on. The spec is in the `screens` project's `testMatch` (`e2e/playwright.config.ts`); its
  `actionTimeout` is 20 s, and the end-show scene resizes to 1280x720 first (a phone viewport hid the bar).
- Time: about 25 min. Run it in the background and open the pictures after.
- `SK_REVIEW_FONT=32` sets the root font to 32 px after each window is set (the helper `setRootFont` in
  `e2e/windows.ts`); use a folder of its own per font (SC-N53: `<task>-review-16`, `<task>-review-32`).
- The preview bar (56 px) is checked with `.local/probe/scroll-probe.mjs` (git-ignored): the preview's iframe
  is 934 px high at a 990 px window.
- Verified 2026-12-09.

### 11b. Contact sheets of the pictures

```sh
pnpm sheets C:/Users/weudl/SeasonalCompare/cases/<task>-review C:/Users/weudl/SeasonalCompare/cases/<task>-pictures C:/Users/weudl/SeasonalCompare/cases/<task>-sheets > .local/logs/<task>-sheets.txt 2>&1
```

- `tools/contactSheets.ts` (D138): one sheet per 24 pictures of each folder `<screen>` of the look-through (11) and
  of the all-sizes folder per case count (10): thumbnails 480 px wide (portrait pictures 480 px high), each labelled
  with its file name, written as `<screen>-<nn>.png` and `pictures-<count>-<nn>.png`. Chromium draws them. The
  last line says `sheets made: N`. About 1 min for 300 pictures. It overwrites a sheet of the same name and deletes nothing.
  The pictures folder (second argument) must exist; for a look-through alone point it at the empty
  `.local/empty-pictures` (SC-N53). Count the thumbnails from the files (the pictures of the look-through
  folder), not from the layout.
- Open every sheet (the Read tool shows a picture); open a single picture where a thumbnail looks off. The sheets
  are for the whole look; read details from the single pictures.
- Verified 2026-12-10.

### 11c. The start screen's fit (30 players)

```sh
pnpm e2e --project=screens e2e/startFits.spec.ts --reporter=dot
```

- Plays a full registration board of 30 cases at every desktop window of `e2e/windows.ts` from 1024x600 up (and
  1920x934), asserts the window is the one asked for, the board's `data-sk-fit="fit"` and no scroll of the docked
  screen. It runs in CI's `e2e` job after the Chromium journeys (its own run, so the show is the current one) and
  in the nightly `windows-150` job. About 30 s.
- Verified 2026-12-10.

### 24. The played match

```sh
pnpm play
```

- When: only when a task asks for it (D160 suspends it per change; nightly on GitHub). The test starts the
  e2e servers (3980/5480, the stand-in on 5380), signs in the roles, presses "Start demo show" (Admin, also
  there in `pnpm dev` for the owner to watch) and follows it from registration to the result.
- Touches: nothing outside the process; the pictures and `index.html`, `report.css` (copied with it), `summary.md`, `findings.json` go to
  `SeasonalPlay/cases` in the home folder (`SK_PLAY_OUT` else). A new run deletes the previous one.
- The port (5480) and the folder are the `"seasonalKit"` entry of the root `package.json` (kit K178); before
  measuring, sk-play and sk-compare read the client's build badge (`buildStamp('cases')`) and stop where it
  is not `cases` at the head under test. `sk-preview` keeps its own `--port 4420`.
- One window only, into a folder of its own (the previous run's pictures stay):
  `env SK_PLAY_PART=1/3 SK_PLAY_OUT=<scratch folder> pnpm play > .local/logs/<task>-play-one.txt 2>&1`
  (`1/3` is 1280x630 at 150 %; 10 min). A fault that only the played run shows (SC-N63: a lid painted over the
  front case's artifact) is reproduced and re-checked this way. Verified 2026-12-14.
- The run ends red whenever it lists a finding (as it did every time here); read `compare.md` (NEW, GONE, STAYED).
  Its pictures are inside `index.html` (about 75 MB, embedded), not files: a scratch script writes them out under
  `.local/screens/<topic>/` (SC-N71, SC-N85): `index.html` holds one `<article><h3>time · role · window · part</h3><p><b>kind</b>
finding</p><img src="data:image/jpeg;base64,…"></article>` per finding at rest (about 180 of them; the findings that
  only show while moving use other markup), so a regex over that markup writes `NNN.jpeg` and a `list.txt`.
  A second `pnpm play` deletes the previous report at its start, so never
  start one by mistake (a backtick in a double-quoted shell string runs it as a command).
- Time: 10 to 13 min for the day's windows. Alone on the PC (twelve browser windows); stop a dev server on
  port 5380 first. The demo waits in a part until the run has looked at it (D149).
- Nightly on GitHub: `.github/workflows/play.yml` (`SK_PLAY_SET=night`, the pictures kept one day). Each night's
  demo show is sealed from `night-<run id>`, named in the run's summary and log (D178); a night's case again:
  `env SC_PLAY_SEED=night-<run id> pnpm play`. Other runs seal from `demo-show`.
- Verified 2026-12-13 on the PC: all five parts pictured (registration, stage, play, ceremony, result). Short
  moments are missed, and a part's last picture can show the next one. The nightly run has not run yet.

#### Where a part stops shrinking or growing (Cases)

| Part                          | Shrinks or grows       | Stops at                                                                                  |
| ----------------------------- | ---------------------- | ----------------------------------------------------------------------------------------- |
| Stage's fit (`Stage.tsx`)     | down only (D145)       | 0.6; still over, the stage scrolls                                                        |
| Every other screen's fit      | down and up (kit)      | 0.6 and 1.5                                                                               |
| Docked chat strip on stage    | down (D143)            | 100 px, the kit's least (`chatRoom.ts`); 120 px where room                                |
| Studio screen                 | down, then gone (D143) | half its full height, or not shown                                                        |
| Row cases on a PC             | down, after the screen | 20 px wide (`caseBox.ts` `TOKEN_LEAST`)                                                   |
| Cases on a phone              | with the shelves       | a 44 px button (`phonePlan.ts`)                                                           |
| Front case on a phone         | with the window        | 96 px wide (`frontBox.ts` `FRONT_LEAST`)                                                  |
| Owner plates                  | width, up to 3 levels  | ten characters (D133)                                                                     |
| Case number                   | with the case          | the kit's text floor, at most the display size (`case.css`)                               |
| "All shows" on the start page | gives way to the card  | two rows and the "More below" line (D141)                                                 |
| Owner tag's medal             | with its name plate    | the plate's two lines, above the case number's title size (D156)                          |
| Prize plaques                 | share the row          | at most 24 rem each; number and artifact name whole, a name's ten (D155)                  |
| Board and "All shows" lists   | to whole rows (D147)   | where not one row fits, nothing is cut (kit)                                              |
| Result page's first part      | not at all (D148)      | as tall as its content; taller than the screen, it scrolls                                |
| A player's name, anywhere     | to its holder's room   | its first ten characters, whole if up to eleven (D155, `PlayerName`)                      |
| Guest's sign-in box           | its content's height   | what the lobby's least (three hit targets) leaves it, then it scrolls (D165); phone: page |

## The working routine (D160, test rule D174)

Between changes: the unit tests of the touched files and the changed screen in one window. All three
windows only in the final test, once, at the end. No second runs, no comparisons, no manual re-run of a
nightly workflow.

### 25. One screen, one window (small test) or the owner's three (final test)

```sh
env SK_SHOTS=C:/Users/weudl/seasonal-cases/.local/screens/<topic> SK_SCREENS=result,stage-player pnpm e2e --project=screens e2e/ownerScreens.spec.ts --reporter=dot
```

- Chromium only: it sets its windows through a DevTools session. For Firefox pictures, a scratch config adds a
  `firefox` project and a scratch copy uses `setViewportSize` with `deviceScaleFactor: 1.5` on each context; run
  one browser per run (two projects share one server and the second finds the first's show).
- A show of 30 cases, all owned by the longest names. The small test names one window, beside the unit
  tests of the touched files (2): `SK_WINDOW=390x844` (or `1280x630@1.5`, `1279x663@1.5`; a comma
  list). The final test leaves it out and takes all three.
- Screens: `registration-guest`, `registration-organiser`, `registration-player`, `start-loading`,
  `start-live`, `stage-player`, `stage-organiser`, `opened-player`, `owner-player`, `owner-organiser`,
  `ceremony-end`, `result`, `start-ended`. Without `SK_SCREENS`: all (the larger test at the end).
- `SK_COUNT=24` makes the show 24 cases (the Quick Test's other size); `"SK_BOXES=.start-top,.lobby"` (quote a
  selector with brackets) prints each selector's top, height, scroll height and client height per picture, as
  `BOX <screen> <window> <selector> [top,height,scrollHeight,clientHeight]` in the run's output (SC-N67).
- `SK_SHOTS` is an absolute path; the run does not empty it. About 2 min; the dev server is stopped first
  (11), the badge of the run's own server is the head's as it starts it.
- One game's test at a time on this PC. No played match and no full sweep for a change.

### 26. The cases' glide (frame timing and the machine's load)

```sh
env SK_GLIDE_OUT=C:/Users/weudl/seasonal-cases/.local/logs/<task>-glide.md pnpm e2e --project=screens e2e/glide.spec.ts --headed --reporter=dot > .local/logs/<task>-glide-run.txt 2>&1
```

- Ten cases, each a flight there and back, at 1280x630 at 150 %, seed `sc-n32-30` (BACKLOG 103, D166). The file is
  a table per flight (frames, interval median and 95th percentile, longest, over 33 and 50 ms, long tasks, the
  machine's busy share) with a line on how busy the machine was at rest first. Read that line before the table: a
  run beside another game's work is not a measurement of the game (SC-N67: 31 to 49 % at rest).
- `SK_GLIDE_CASES=14` flies that case alone (a small test). Each case has three rows: `there`, `open`, `back`.
- The phone stage: `SK_GLIDE_WINDOW=2` (390x844; the organiser, whose "Direction" panel the spec opens and closes
  outside the measured windows). For where a long task goes, add `SK_GLIDE_TRACE=<absolute path>.json` and read the
  `RunTask` events over 50 ms on the thread of the `leg …` time stamps with the profile's samples (about 400 MB).
- The production build (React without its development checks; the kit's phone numbers are taken there, SC-N80): build it
  with `pnpm --filter @sc/web build > .local/logs/<task>-build.txt 2>&1`, then run the glide with a scratch config
  (git-ignored, `.local/probe/n80-prod.config.ts`) that keeps the e2e server on 3980 and replaces the dev client on 5480
  with `.local/probe/n80-prod-client.mjs` (`vite preview` on 5480 with the dev server's proxy, and the kit's stand-in website
  on 5380): `env SK_GLIDE_OUT=<file> SK_GLIDE_WINDOW=2 SK_GLIDE_CASES=14 pnpm exec playwright test -c .local/probe/n80-prod.config.ts --project=screens glide.spec.ts --trace off --reporter=dot > .local/logs/<task>-glide-run.txt 2>&1`.
  The table's "longest task ms" is the longest long task in the leg. Stop the dev server and the preview's client first
  (a leftover Vite process makes the e2e client fail to start: check `netstat -ano -p tcp` for 5470, 5480, 5486 and end
  the PIDs of this repository only).
- `SK_GLIDE_WINDOW=1` takes the second owner window (1279x663; 0 is the default). A case that draws no frame for
  seconds shows as 13 to 16 frames in its `there` row; find its cause by logging what sets `--fit` (a fit that
  changes at the selection was the SC-N68 cause) before reading the planner.
- `SK_GLIDE_CASES=14,22` narrows it to those cases; `SK_GLIDE_TRACE=<file>.json` records Chromium's timeline, and a
  scratch script lists its longest events by thread (the main thread's `FunctionCall` args name the function).
- Run it with `--trace off` (instead of `--headed`) for numbers: "Back to stage" is pressed inside the page, and
  Playwright's own trace snapshots would stand 230 to 550 ms inside the window. A back leg with many more frames
  over 50 ms than its `there` leg points at React drawing the pictures anew (SC-N69: an element changing type);
  count `CasePicture` renders in the leg before reading the planner.
- About 3 min. One game's test at a time; the dev server and the preview's client stopped first (11).
- Verified 2026-12-15 (the SC-N67 runs, `docs/notes/glide-2026-12-15.md`; SC-N69 runs d0, d1).

### 27. A flight frame by frame (attitude and lid)

```sh
env SK_FRAMES_OUT=C:/Users/weudl/seasonal-cases/.local/logs/<task>-frames.md SK_FRAMES_CASES=19,22 pnpm e2e --project=screens e2e/flightFrames.spec.ts --trace off --reporter=line > .local/logs/<task>-frames-run.txt 2>&1
```

- Per case, at 1280x630 at 150 %, seed `sc-n32-30`: from every animation frame of the flight to the front and home
  it records where the case stands (front or row), how it reads (up, down, side, mirror), the projected distance
  of the lid's hinge to the body and the lid's transform; the file lists runs of equal state with their times and
  every eighth frame of the way home (SC-N69). A case's flight kind is fixed per show and case, so name the cases.
- About 1.5 min for five cases. One game's test at a time; the dev server and the preview's client stopped first (11).

### 29. Review pictures for the kit (a fresh clone, the kit's own build)

```sh
pnpm review:pictures --kit <tarball|built folder> --scratch --screens <names|all> --out <folder> --port <number>
```

- When: the kit reviews a release in Cases (D180), or a kit finding is reproduced. The working branch, the screen names,
  the windows and the fixed hard states (`--count 30 --seed sc-n32-30`, `--count 24 --seed sc-n40-24`,
  `--count 12 --seed sc-n1-01`) are in CLAUDE.md "Review pictures for the kit"; this entry only says how it behaves.
- It is `tools/reviewPictures.ts` over `e2e/ownerScreens.spec.ts` (25): in a fresh clone it puts the kit build in the four
  `package.json` files (only with `--scratch`), installs, installs Chromium, and runs the spec's own servers (in memory,
  `DATABASE_URL` empty; no `.env`) on `--port`, `--port` minus 1500, minus 1490 and plus 5 (`e2e/ports.ts`; `SK_E2E_PORT` for
  any other browser test). It stops at once when one of the four is taken, and it never uses 3970, 5470, 3991, 4420 or
  5486 unless they are what `--port` names.
- A scratch clone beside a machine's own development servers: pick a `--port` whose four numbers are free (5620 is 5620,
  4120, 4130, 5625). The docked strip comes from the kit's stand-in website on 5380; where a development client holds
  that port, its stand-in answers (read only).
- To pack the kit build to take: `npm pack <installed kit folder or kit clone> --pack-destination <folder>` (the folder
  needs `dist/`).
- Time: the install and the browser, about 3 minutes in a fresh clone, then 1 to 3 minutes for one screen at one
  window, about 2.5 minutes for all screens at three windows. Output: the picture list and `badge.json` in `--out`.
- Verified 2026-12-18 (SC-N82, one screen at one window).

## The servers on this PC

The owner's development servers and the preview run hidden in the background (a tool's background
run), never in a window. A task leaves them as it found them unless it says otherwise.

### 11. The development server

```sh
pnpm dev > .local/logs/<task>-dev.txt 2>&1
```

```sh
curl -s http://127.0.0.1:3970/healthz
```

- Start the first in the background; the second answers the build badge (entry 0). Stop: stop the
  background task.
- Ports: server 127.0.0.1:3970, client 5470 (the game at http://localhost:5470, `/admin`), the
  stand-in website 5380 (D121). Database: the owner's development PostgreSQL (`sc-dev-postgres-1`,
  127.0.0.1:5570, `apps/server/dev.env`). Mails: Mailpit, UI on 8570.
- Stop it, and the preview's client (14), before a browser test, `pnpm play` or `sk-compare`: since Vite
  8.4 a second dev client of the same mode refuses to start ("Found another Vite dev process"), and the
  browser tests start both a local and a website-mode client (seen 2026-12-14). A stopped task can leave
  its Node processes running: check the ports and end those by process id.
- Never write test data into it from a check (CLAUDE.md "Where a check may look and write").
  `pnpm dev:reset-db` empties it: only on the owner's word.
- Verified 2026-12-09.

### 12. Development sign-in and admin rights

- In a development build the start page offers the development sign-in (`apps/server/src/devRoutes.ts`):
  any name, a role (viewer, player, organiser, admin) and a rank; the same name and role is the same
  account. Development mode only (`SC_DEV=1`); website mode and production answer 404. For a guest on a PC
  the form is not drawn while a registration board stands beside it (D165): a browser test signs in with
  `signIn` in `e2e/helpers.ts` (the route, then the start page), the owner by hand with the header's "Dev sign-in".
- A standalone account becomes an admin on the development database with
  `pnpm dev:sc admin promote <name>` (its sessions end; it writes the development database: only on
  the owner's word). An admin sets up 2FA before the accounts and settings open (README).
- Not yet verified for this sheet.

### 13. A test show with N cases (the Quick Test)

- As an organiser or admin, `/admin`: set the case count and prizes, type a Quick Test seed (any
  text; the same seed gives the same bots and sealing), press "Quick Test". It creates the show,
  fills every case with a bot, seals and starts it with you holding the direction.
- The fixed seeds of comparisons (D178): `sc-n32-30` (30 cases, 3 prizes), `sc-n40-24` (24 cases) and `sc-n1-01`
  (12 cases; the default, sk-compare's captures), with the longest names. The case count comes from the form, not the
  seed. Owners show as the cases are opened (Open, then Owner).
- Development mode only (no Quick Test in website mode).
- Not yet verified for this sheet.

### 14. The website-mode preview

Three background processes and a database of its own (README "The local website-mode preview"):

```sh
docker exec sc-dev-postgres-1 createdb -U sc sc_preview
```

```sh
node .local/probe/preview-server.mjs > .local/logs/<task>-preview-server.txt 2>&1
```

```sh
SC_MODE=website SC_WEB_PORT=5486 SC_SERVER=http://127.0.0.1:3991 pnpm --filter @sc/web dev > .local/logs/<task>-preview-client.txt 2>&1
```

```sh
SC_PROXY_SECRET=<the same secret> pnpm exec sk-preview --slug cases --app http://127.0.0.1:5486 --secret-header X-Sc-Proxy-Secret --secret-env SC_PROXY_SECRET --port 4420 > .local/logs/<task>-preview.txt 2>&1
```

```sh
curl -s http://127.0.0.1:3991/games/cases/healthz
```

- `.local/probe/preview-server.mjs` (git-ignored) starts the game's server in website mode on
  127.0.0.1:3991 with the database `sc_preview` (the development address with `/sc_preview`) and a
  secret of 32+ letters; without it, the README's server line does the same. The secret is never
  written into the repository or a report.
- Ports: game server 3991, client 5486, the preview at http://127.0.0.1:4420/preview/ (the game at
  `/games/cases/`). Version: the healthz line.
- Members: "Preview Host" (organiser who may host), "Preview Player", "Preview Tester"; the bar on
  `/preview/` switches them. An admin: start `sk-preview` with
  `--member "Test Admin:admin:host"` (repeat `--member` for each one) (not yet verified).
- Throw its database away when done (only when the task allows; leave its shows otherwise):
  `docker exec sc-dev-postgres-1 dropdb -U sc sc_preview`.
- No Quick Test and no bots in website mode; play a show by hand or make it in development mode on
  the same database (README).
- Verified 2026-12-09 (start, healthz 3991, `/games/cases/` 200); createdb and dropdb not yet verified.

### 15. The admin pages

- http://localhost:5470/admin (development) or `/games/cases/admin` in the preview: shows, Quick
  Test, settings (the version), accounts. An admin needs 2FA set up first (12).
- Not yet verified for this sheet.

## On GitHub

Poll at most once every 5 minutes; wait with one blocking command, output in a file.

### 16. Wait for CI

```sh
gh run list --branch kit/v0.44-adoption --workflow ci.yml --limit 1
```

```sh
gh run watch <run-id> --exit-status --interval 300 > .local/logs/<task>-ci.txt 2>&1
```

```sh
gh run view <run-id> --json jobs --jq ".jobs[] | [.name, .conclusion] | @tsv"
```

- The first finds the run for the pushed head, the second waits (exit 1 when red; run it in the
  background), the third lists the jobs; a red job's log as in 9.
- Jobs: `changes`, `verify`, `e2e` (Chromium journeys), `deploy` (shellcheck and the installer
  harness), `image` (only when a Dockerfile, compose file or the lockfile changed), `docs`,
  `security`; CodeQL runs as its own workflow.
- Verified 2026-12-09.

### 28. The last nightly runs (every task starts with them, D171)

```sh
gh run list --workflow browsers.yml --limit 3 --json databaseId,event,conclusion,createdAt,headBranch
```

- Once per scheduled workflow, before any other work: `ci.yml` (05:29), `play.yml` (01:37), `browsers.yml` (02:30),
  `sweep.yml` (03:13), `knip.yml` (03:52), `static.yml` (04:08), `codeql.yml` (Mondays 04:23). Times are UTC, every run on
  `master` with the kit version `master` pins. Add `--event schedule` to leave out hand-started runs.
- A red run: `gh run view <run-id> --log-failed > .local/logs/<task>-nightly-<workflow>.txt`, then search the file for
  `✘`, `failed` and `Error:` and read only those lines (9). Its fault goes on the task's fault list and is fixed under the
  routine (D160); a run that could not run (install, timeout, runner) is an obstacle and is removed.
- Started by hand: `gh workflow run <file> --ref <branch>`; the report-only runs (`play.yml`, `knip.yml`, `static.yml`) are
  green by design: read their summary (`gh run view <run-id>` and the run's summary page) for findings.
- Every kit version a workflow names equals the package pin: `tools/kitPins.test.ts`
  (`pnpm exec vitest run tools/kitPins.test.ts --reporter=dot`). Renovate covers them through the regex manager in
  `renovate.json`; checked with `pnpm dlx --package=renovate@44.257.9 renovate-config-validator --strict` (about 3 min
  the first time, needs Node 24; the newest Renovate wants Node 24.22) and with
  `env LOG_LEVEL=debug RENOVATE_DRY_RUN=extract pnpm dlx --package=renovate@44.257.9 renovate --platform=local > .local/logs/<task>-renovate.txt 2>&1`,
  where the extracted dependencies list `weudlll-cyber/seasonal-kit` with the `replaceString` of each workflow call.
- Verified 2026-12-16 (the list, the validator and the extraction).

### 17. The full sweep

```sh
# nightly by schedule; by hand only when a task asks for it (D174)
gh workflow run sweep.yml --ref kit/v0.44-adoption
```

```sh
gh run watch <run-id> --exit-status --interval 300 > .local/logs/<task>-sweep.txt 2>&1
```

- Once, at the end of a chain that changes screens (D123): three parts side by side and a summary
  job, about 11 min. The first command prints the run's address (its id at the end).
- Findings: `gh run view <run-id> --log-failed > .local/logs/<task>-sweep-failed.txt`, then search
  for `the sweep found`; each line names screen, size, root font, theme and the fault. The report
  and pictures are the artifacts `sweep-report` and `sweep-screens-0` to `-2`:
  `gh run download <run-id> -n sweep-report -D .local/ci-artifacts/<run-id>` (not yet verified).
- Verified 2026-12-09.

### 18. A narrowed sweep re-check

```sh
gh workflow run sweep.yml --ref kit/v0.44-adoption -f checks=probe
```

- After fixing the sweep's findings: only the kind the fix can have changed (`probe`, `floors`,
  `axe` or `contrast`, comma separated). Cut text is `probe`. Since kit v0.60.3 the probe also names
  "fixed parts over one another" (`fixedOverlaps`) and "content in a collapsed box" (`collapsedFits`), and waits
  until no animation or transition runs (2 s at most, then says what still moved). A finding that the sweep names
  but a by-hand measure does not show is first measured on our tree (SC-N52: `e2e/phonePlaques.spec.ts` for the
  plaques, then `SK_SWEEP_CHECKS=probe SK_SWEEP_ONLY=opening,selected,open,owner,ceremony pnpm sweep`, 19 minutes,
  passed).
- On the PC only narrowed, never the full one:
  `SK_SWEEP_CHECKS=probe SK_SWEEP_ONLY=<screens> pnpm sweep > .local/logs/<task>-sweep-local.txt 2>&1`
  (it reproduces the GitHub finding, a few minutes; search the log for `sweep found`; it stores no
  pictures).
- Verified 2026-12-09 (the GitHub form and the local form).
- One job's log when `gh run view` answers 503 or is too long:
  `gh api repos/weudlll-cyber/seasonal-cases/actions/jobs/<job-id>/logs > .local/logs/<task>-job.txt`
  (job ids: `gh run view <run-id> --json jobs`). Verified 2026-12-10.
- Re-taking only what a change touched: the look-through takes `SK_REVIEW_ONLY=390x844,320x568` (sizes), the
  all-sizes test `SK_STAGE_ONLY=390x844,320x568` and, with `SK_STAGE_COUNTS=30 SK_STAGE_THEMES=dark`, a single
  picture; a narrowed run keeps the other pictures of its folder. The full all-sizes run took 17 minutes and once
  ended on "still moving after 5 s: div.stage" at its last picture (the trace teardown timed out); the narrowed
  re-run of that one picture passed. A run that answers "Timed out waiting 60000ms from config.webServer" is
  started again once. No pipes in any command (`ls | head` is refused by the guard): use the file tools.
- The look-through takes a second picture, `<name>-end.png`, with every "More below" box scrolled to its end, for
  the start page's board, the owner screen and the ceremony (`end: true` in `e2e/review.spec.ts`). A narrowed
  look-through at 320x568 and 1024x600 takes 5 to 9 minutes. A viewport-height or root-font measure that needs the
  page's own size logic to hear it goes through the event `sk-root-font` on `document` (as the kit's sweep does).
- `startFits.spec.ts` and `noScroll.spec.ts` are run one command each: together in one command the start spec ran
  after the stage spec's started show and did not find its "Registration board" (SC-N52); alone it passes.
- The start page's "All shows" room (two whole rows at rest) at every window, root font and start state, for a guest,
  an organiser, a player and a viewer (SC-N53, D141):
  `SK_LOBBY_OUT=C:/Users/weudl/seasonal-cases/.local/logs/<task>-lobby.md pnpm e2e --project=screens e2e/lobbyRoom.spec.ts --reporter=dot > .local/logs/<task>-lobby-run.txt 2>&1`
  (about 25 minutes for all four roles and the six windows; `SK_LOBBY_ONLY=1024x600,1280x720` and
  `SK_LOBBY_ROLES=organiser` narrow it to 8 minutes; `SK_WINDOWS_150=1` adds the two 150 % windows). The file is
  the table: window, font, role, state, box, list and panel heights, row heights, rows seen at rest, the card's
  title size and fit mark with its box over its content, and whether the page scrolls.
- How a full stage uses its height (SC-N57: screen, stage, host bar, chat strip, gap, floor under the lowest name
  line), as organiser and player at the two 150 % windows, 1920x950 and 1920x1200, with 24 and 30 owned cases:
  `env SK_FILL_OUT=C:/Users/weudl/SeasonalCompare/cases/<task>-fill pnpm e2e --project=screens e2e/stageFill.spec.ts --reporter=dot > .local/logs/<task>-fill-run.txt 2>&1`
  (16 pictures and `index.md`).
- The kit probe gate on every scroll-box screen (SC-N53, kit v0.60.4): sign overlaps, sign jumps, sign words and
  ResizeObserver loop notices, all expected 0, plus the page scroll in px, at 1920x950, 1280x720, 1024x600,
  390x844 and 320x568, 16 px and 32 px:
  `SK_PROBE_OUT=C:/Users/weudl/SeasonalCompare/cases/<task>-probe.md pnpm e2e --project=screens e2e/signProbe.spec.ts --reporter=dot > .local/logs/<task>-probe-run.txt 2>&1`
  (about 25 minutes; the file is the table `screen | window | font | signOverlaps | signJumps | signWords | loop
notices | page scroll px`). SC-N53 result: every sign number 0; one loop notice at stage idle, 1280x720, 16 px
  (the kit's, BACKLOG 116). SC-N54 narrows it: `SK_PROBE_ONLY="1920x950,1280x630,1279x663,390x844,320x568"` (window
  names, quoted when it holds a space), `SK_PROBE_SCREENS="stage idle,ceremony"` (screen names from the table) and
  `SK_WINDOWS_COMPARE=1` (adds 1280x630 and 1279x663 at scale 1 to every window list). The loop notice depends on the
  order of the window changes (one at "start player registration" 390x844 16 px right after 1920x950 at 32 px, none
  after 1024x600): a narrowed run in another order can show or hide it.
- A word broken inside a letter is found in the page, not on the picture: take each text node's per-word Range
  rectangles and compare a word's rectangle height with its line height (two lines for one word are a break); the
  boxes' own width against the word's least width (`min-content`) says whether the word fits. SC-N54 did this with a
  throw-away spec (not kept); the sheets are then looked at for what it cannot say.
- The look-through and the all-sizes test each need the machine to themselves: a typecheck or unit
  run at the same time closed the browser once ("Target page, context or browser has been closed").

## Comparing and pictures

### 19. sk-compare

```sh
pnpm exec sk-compare --game cases --base <base-ref> --root C:/Users/weudl/SeasonalCompare --run "pnpm e2e --project=screens e2e/compare.spec.ts" > .local/logs/<task>-compare.log 2>&1
```

- Where `compare.spec.ts` imports a helper the base does not have yet (SC-N57: `standIn.ts`), name every file
  to copy: `--capture e2e/compare.spec.ts,<helper>,e2e/playwright.config.ts`; without it the base run ends in
  "No tests found".
- Once at the end of a chain that changes screens, base = the head the task started from. Run it in
  the background. Never early: it compares the working tree, committed or not.
- Kit v0.58.0 (K157): `--root` (or `SK_COMPARE_ROOT`) names the folder for the comparison, so it
  writes under `SeasonalCompare\cases\<kit version>\` (Cases's folder) and a run deletes only folders that
  carry its `.sk-compare` marker; the redirected `USERPROFILE` is no longer needed. The `--run` must name
  the spec file (or pass `--capture <files>`), else the run is refused before anything is cloned.
- Touches: a temporary clone of the base, ports 3980–5485 of the browser tests. Time: about 5 min on an
  idle PC; over 20 min when other programs run.
- On a loaded PC a run can end in `Timed out waiting 60000ms from config.webServer` or a capture step's
  30 s wait (BACKLOG 127): look at the load first, then run again. A failed run keeps no pictures.
- Telling a moved layout from text smoothing: decode both pictures with the kit's
  `dist/testing/png.js` (`decodePng`) from a short `.mjs` script; Python here has no imaging library.
- Output: the log's last lines list the changed screens; look at each `changed/*.png` (old left, new
  right).
- After the merge only: `pnpm exec sk-compare --clean cases --root C:/Users/weudl/SeasonalCompare` (verified
  2026-12-15; it deletes the folders of that root that carry the `.sk-compare` marker, notes included: copy any
  note worth keeping out of `SeasonalCompare\cases` first).
- Verified 2026-12-09.

### 20. Screenshots

- Never in the repository: under the git-ignored `.local/screens/<topic>/`; each run first deletes
  its topic's old state.
- Pictures for the owner go to `C:\Users\weudl\SeasonalCompare\cases\<task>-pictures\` (the
  all-sizes test, 10, writes there); nothing under `C:\Users\weudl\SeasonalCompare` is deleted or
  moved by a task.
- List a folder for a report: `ls -1 <folder>`, and count the pictures with
  `find <folder> -name "*.png" -type f -printf "."` (one dot each).
- Verified 2026-12-09 (both listing commands).

## Server and website integration

### 21. The installer and ops harness

```sh
sudo bash ops/test/installer.test.sh
```

- What CI's `deploy` job runs (Linux, as root): every question path, file and verb of `ops/install.sh`
  and `ops/scases` against a temporary root with stub commands, both website proxies (nginx and
  Caddy) and their route files. It needs the kit's `ops/` from `node_modules` (or `KIT_OPS`).
- On this PC only in an Ubuntu container as root, e.g.
  `docker run --rm -v "C:/Users/weudl/seasonal-cases:/src" -w /src mirror.gcr.io/library/ubuntu:24.04 bash ops/test/installer.test.sh`
  (not yet verified; earlier sheets ran it in `mirror.gcr.io/library/ubuntu:24.04`).
- shellcheck as CI runs it:
  `docker run --rm -v "C:/Users/weudl/seasonal-cases:/mnt" -w /mnt mirror.gcr.io/koalaman/shellcheck:v0.10.0 -x ops/install.sh ops/scases ops/test/installer.test.sh`
  (not yet verified).
- Output: `FAIL [case]: …` lines and a count; every case removes its temporary root.
- Verified 2026-12-09 on CI only (the `deploy` job of run 48187565378).

### 22. The website integration tests

```sh
pnpm exec vitest run apps/server/src/websiteRoutes.test.ts --reporter=dot
```

- Website mode against the kit's check, in memory: the sign-in route (untrusted, guest, invalid,
  member), the account mapping and rights, a rename, the player figure, the revocation through the
  account feed, the base path. Time: about 30 s.
- The stand-in website in the browser: the website-mode journeys (journey 4 and those that use
  `e2e/websiteServer.ts` / `e2e/standIn.ts`), run as in 8 (not yet verified).
- Verified 2026-12-09 (the unit test).

### 23. The row planner at a measured arena (no browser)

```sh
pnpm exec tsx C:/Users/weudl/AppData/Local/Temp/claude/s/<session>/scratchpad/plan.mts
```

- A scratch script (kept in the scratchpad, never in the repository) imports the planner by file URL
  (`file:///C:/Users/weudl/seasonal-cases/apps/web/src/stage/rowsSearch.ts`, `rowsPlan.ts`, `frontBox.ts`,
  `caseBox.ts`: `tsx` takes the repository's TypeScript as it is) and prints, per arena and count,
  `planRows(input, n)` (sized for n itself since D134): `plan.box.picture` against `mostFor(input, n, ...)`, `fits`, `rests`, `stands`,
  `limit`, `levels`, `shift`, `moved`. `input` is `{ width, height, fontPx: 16, fit, ratio: CASE_RATIO,
parts: DEFAULT_PARTS }`; the arenas are the `plan` strings of `findings.json` (`width:height:fit`).
  `planWith(input, n, picture, { lift, drop })` says why one size does not fit (its `rests` and `stands`,
  the plates narrower than ten characters from `platesFor`).
- Use it before a browser run to see what a planner change does at the four PC arenas (seconds, not
  minutes); the browser run (10) is the proof.
- Touches: nothing. Time: about 10 s.
- Verified 2026-12-09.
