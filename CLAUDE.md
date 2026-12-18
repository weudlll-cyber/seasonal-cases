# CLAUDE.md — Working rules for this repository (Seasonal Cases)

## Language

Everything in this repository is English: code, comments, commit messages, docs, UI strings.
The owner is addressed in German by the planning chat, never by files in this repository.

## Source of truth

- `docs/CONCEPT.md` governs what the show is and does. Read the sections a task names before
  changing code, and cite them in the report. It is the single valid concept: every revision
  replaces it whole and adds a row to its version table.
- If the concept is silent or contradictory on a point you need, do not invent a rule: implement
  the rest and list the question under "needs the owner's word" in the report and in
  `docs/HANDOVER.md`.
- Decisions are facts with a date in `docs/DECISIONS.md`. Never quote or paraphrase the owner;
  write the decision itself. Do not reverse one without a task that says so. Proposals by Claude
  Code or the planning chat are not rules until the owner confirms them.
- Settings and their defaults live in one catalogue (`packages/contracts`, once it exists), each
  with a description, min/max where technically needed and a warning on delicate values. Do not
  change a default unless the task says so.

## The kit

- `@seasonal/kit` is pinned to one tag in `package.json`. Before using it read its `README.md`,
  `CHANGELOG.md` (migration notes per game), `docs/DECISIONS.md`, `docs/DELIVERY.md` and, when it
  exists, `docs/ADOPTION.md` in `C:\Users\weudl\seasonal-kit`.
- Nothing the kit has is rebuilt here. A piece the kit lacks is built as small as possible under
  `packages/ui/src/pending/` with a header line naming the kit backlog item it waits for, and
  listed in `docs/BACKLOG.md` as an adoption item.
- The kit version changes only on the owner's word.
- Adopting a kit release is the Renovate pull request or a bump of the pins on the working branch (D180): CI runs,
  nothing is built or checked by hand for the adoption itself, and it gets no final test of its own: the kit checks
  its releases in Cases (below). Cases tests only where it changes its own code: a small test of that spot, then
  once that spot at the owner's three windows.
- A kit finding names the screen (from the list in "Review pictures for the kit"), the window, the branch and the
  commit, so the kit reproduces it with the command there before it fixes anything. Cases builds nothing around a
  kit fault (D179, D180).
- The kit's [Working principles](C:/Users/weudl/seasonal-kit/docs/HANDBOOK.md#working-principles-k169)
  (K169) apply to every topic here: one solution for everyone, the goal in numbers first, compute
  do not look, cause before fix, done means frozen.

## Architecture rules

- Layers: `domain` ← `application` ← `apps/server`. `domain` has no I/O, no clock, no randomness
  except injected ports. `contracts` holds every shape shared across the wire.
- The server decides, the client renders. The client never learns a case's content before the
  moderator's "Open" step for that case. `Math.random` is forbidden outside tests.
- File ≤ 300 lines (tests ≤ 400), function ≤ 60 lines, complexity ≤ 12, no default exports, no
  `any`, no non-null `!`. Split by responsibility, not by line count.
- Every source file starts with a header comment: what it is, what it is for, what it depends on.
  Important blocks get inline comments.

## Hygiene in every task

- Before writing a helper, search for an existing one in this repository and in the kit; name
  reused helpers in the report.
- No dead code, no unused variables or exports in the area you touched; things noticed elsewhere
  are reported, not changed. Provably wrong comments and doc sentences in the area you touched are
  fixed in the same commit, without asking.
- Update header comments, inline comments, docs and line references in the same commit as the code.
- `docs/BACKLOG.md` is the authoritative list: part one open, part two closed with what closed it.
  A piece that closes an item moves it in the same commit, then aligns `docs/OPEN.md`. Checks that
  were run are recorded there too, so nothing is done twice.
- `docs/HANDOVER.md` is the state for a new planning chat: what the project is, where things
  stand, what runs, what is open, what needs the owner's word. Update it at the end of every piece.
- At the end of every chain, refresh HANDOVER's "Kit" line with the output of `pnpm kit:check`.
- New dependencies: name each one and the reason in the report. Exact versions only.
- The neighbour repositories (kit, Mini Games, Bingo Royale, website, Seasonal Party) are read-only
  from here. Something there that looks wrong is reported, not changed.
- Test data (accounts, shows) created by a test is removed by that test.
- Screenshots never enter the repository: they go under the git-ignored `.local/screens/<topic>/`;
  every run first deletes the previous state of its topic. The planning chat looks at them there.

## Git

- Work on the branch the task names. Push after every finished piece, merged or not.
- Merge only when the task explicitly allows it. After a merge, check CI for the merge commit
  (`gh run list --branch master`) and report it.
- One problem, one branch, until it is solved, then one merge. Follow-ups to a topic go on its
  branch.
- Never force-push, rebase, amend or reset. After a merge with green CI on master, delete the
  branch on origin (`git ls-remote` proves it) and locally; what should remain as evidence becomes
  an annotated tag, registered in `docs/TAGS.md`.
- Never disable a trigger, constraint or protection. If a task needs that, list it under the
  owner's questions and continue without it.
- One command per tool call: no `&&`, `||`, `;`, pipe or second line, enforced by
  `.claude/hooks/command-guard.mjs`; chained commands do not match the permission rules and make
  the owner approve them by hand.

  The guard is a project-level PreToolUse hook (`.claude/settings.json`, DECISIONS D102) and it
  blocks, with one line saying what to do instead: a Bash or PowerShell command with `&&`, `||`,
  `;`, a pipe or a second command line outside quotes (a heredoc is one command only if it is the
  only one; quoted text is never judged); `git worktree`; a `git push` with `--force`, `-f`,
  `--force-with-lease` or a `+refspec`; `git filter-branch`, `git filter-repo`, `git replace`; the
  Agent (or Task) tool with `isolation: "worktree"`; a command with an unbalanced quote. A session
  loads the hook at its start: restart it once after this lands.
- Servers run hidden in the background, never in a window the owner has to keep open.

## Tests and checks

- Tests prove something; none is written for a number. Targets: game logic 85 % branches.
- No flaky tests: one that is sometimes red is fixed at its cause the first time it flakes, not
  re-run.
- Only run checks that can answer something about the change: docs-only changes get the format
  check only; an identical tree is not measured again; no soak or hours-long comparison runs.
- Browser tests: Chromium at merge and on master; Firefox and WebKit nightly.
- The all-sizes test runs only as `SK_STAGE_SHOTS=<dir> pnpm e2e:sizes`; its pictures and `findings.json` go to `<dir>` (`SK_STAGE_ONLY`, `SK_STAGE_COUNTS`, `SK_STAGE_THEMES` narrow it).
- Before the owner tests: the one larger test of the working routine (below); no known fault is left.

## How we check

The working rule of the kit HANDBOOK "How we check" (K82, K110). "Done" for a piece means built,
pushed and quick-checked.

The exact command for every check is in [docs/HOW-TO-CHECK.md](docs/HOW-TO-CHECK.md) (D132). Read it
before the first check of every task. Whenever a check had to be searched for, guessed or retried,
write the working way into HOW-TO-CHECK.md in the same commit. A run that searches for something the
sheet already answers is a defect of the sheet: fix the sheet.

### The working routine (owner, 2026-12-14, D160)

- A fault found during the work is fixed right away, not reported. Report only when no known fault is
  left. Cosmetic faults are faults and are fixed too.
- When a fault appears, first check whether the last change caused it. If so, rework that change so the
  old fault stays fixed and the new one is gone; never a patch on top.
- Before repairing a spot, look in the git history whether it was repaired before. More than once: rework
  it at its cause instead of repairing it again (known: the registration page, the ceremony name plates).
- The test rule (owner, 2026-12-16, D174), kept strictly:
  - After each change: only a small test of exactly what changed (the unit tests of the touched files, and
    the changed part on one screen in one window, HOW-TO-CHECK 25). No pass over all screens, windows or
    browsers between changes.
  - Once, at the very end: the final test of the screens the task touched, at the owner's three windows,
    every picture looked at in full size. Other sizes and browsers are the nightly runs' job. A fault seen
    only in another browser or size is checked once there at the end, that fault and nothing around it.
  - No second runs, no comparison or A/B measurements, no manual re-run of a nightly workflow after a
    merge. A solution that seems to need one of these is named in the report instead.
- No played matches, no long runs; one game's test at a time on the machine, cores left free.
- Comparisons after a change use the fixed, hardest test data (D178): the most cases with the longest names, the Quick
  Test seeds `sc-n32-30` and `sc-n40-24`, and `sc-n1-01` for 12 cases. The nightly runs play one random case per game a
  night; a case they find goes into the fixed data. The fixed set stays small; a nightly run stays within about one hour.
- Cases changes only what belongs to the game: a kit cause is measured and reported, never worked around, and a need
  the kit does not meet is reported as a kit finding before anything is built for it (D179).
- A kit adoption gets no final test of its own (D180, "The kit"); where it comes with a change of Cases's own code,
  that spot is tested as above. The working branch named in "Review pictures for the kit" is kept current: the same
  commit that merges or moves the working branch changes that line.
- What needs the owner (whether something is meant, or a change of how a screen looks by design) does not
  stop the work: leave that item, finish everything else, list it at the end with picture and proposal.
- The owner's windows: 1280x630 and 1279x663 at 150 %, and 390x844.

### Nightly runs (owner, 2026-12-15, D171)

- Every nightly workflow (browser suite in every supported browser, played match, layout sweep, security and
  quality jobs) runs on `master` with the kit version `master` uses. A change of the kit version moves every
  workflow pin that names a kit version in the same change (`play.yml`, `ci.yml`: `uses:
  weudlll-cyber/seasonal-kit/.github/workflows/...@<tag>`); Renovate keeps those pins current with the package pin.
- Every task starts with the last nightly runs, before any other work: `gh run list --workflow <file>` for each
  scheduled workflow (HOW-TO-CHECK 28). Anything red, or a finding a nightly run lists, goes on the task's fault
  list and is fixed under the routine above; a run that could not run at all (install, timeout, runner) is an
  obstacle and is removed.

### A played match proves it

D160 (2026-12-14) suspends this per-change match; the working routine above says what a change runs.

The kit HANDBOOK "A played match proves it" (K171), since kit v0.61.0. A change that can alter a screen
is proven by one played demo match (`pnpm play`, HOW-TO-CHECK 24) that is watched all the way through and
looked at: animations on, every role (organiser, player with and without a case, viewer), 1280x630 and
1279x663 at 150 % and 390x844, the hard cases forced by the demo show (30 cases, all owned, the longest
names, the viewer's own entry last). Numbers say whether a rule holds, a person looking at the full-size
picture says whether it makes sense: every picture is looked at, by the author and then the planner, before
the owner tests. Only the last run's pictures are kept. A docs-only change, or one that cannot alter a
screen, needs no match; the report says why. A part that moves carries `data-sk-motion` while it moves
(`apps/web/src/stage/motionMark.ts`).

### Where a part stops shrinking or growing

The kit HANDBOOK of that name (K171): every rule that lets a part shrink or grow states where it stops,
big enough to read as itself, or not shown. A rule without a stop point is a defect of the rule. Cases's
rules and their stops are listed in HOW-TO-CHECK 24; a new rule joins the list in the same commit, a rule
without a stop goes to `docs/BACKLOG.md` (no stop point is invented).

### Check tiers

The kit HANDBOOK "Check tiers" (K150, kit v0.56.0), the single source of what runs where:

1. **Every change, locally:** lint and format check of the touched files; typecheck; the fast tests
   of the touched packages with a quiet reporter (dot); a browser spec only when the change touches
   what that spec checks (a UI text, test id, route, event wording), that one spec in one browser.
   The dependency audit (`pnpm audit --audit-level high`, K132) before a task's first push and after
   a red security job. **Never a full local run** (`verify`, the whole browser suite, full
   coverage), unless a GitHub run is red and its log cannot explain why.
2. **On GitHub, per pull request:** the full `verify`; the browser journeys in Chromium (`e2e`); the
   production image's build and scan only when a Dockerfile, a compose file or the lockfile
   changed. A **docs-only change** (Markdown at the root, `docs/**`, `reports/**`,
   `.github/**/*.md`) runs only the docs job, with the format check of the changed files, and the
   security job with gitleaks; the other jobs report as skipped, which satisfies a required check.
   The change detection fails closed: no base, a base it cannot fetch or a failed diff runs every
   job. Both rules come from the kit's `.github/workflows/changes.yml` (`.github/workflows/ci.yml`,
   job `changes`). CodeQL runs as before.
3. **Nightly:** the whole browser suite (`.github/workflows/browsers.yml`), the image's build and
   scan (the same workflow), knip (`.github/workflows/knip.yml`, report only, K151) and the tools
   that come later (mutation testing).
4. **Before any production release:** everything, including the sweep (in parts, K145), the
   before/after images for the owner (`sk-compare`, K140) and ZAP.

**Sabotage proofs** (break the behaviour once, see the test go red, restore) only for the tests that
guard sign-in and sessions, 2FA and recovery, roles and rights, encryption, CSRF, Origin and proxy
trust, deletion and personal data. Everywhere else a new test needs none.

**Reports are short:** the commits, the CI run and its result, what was checked locally, the open
questions. A per-file line table only for files that grew by more than 30 lines or crossed 300.

A small task: before each push, the fast tests of the changed files
(`pnpm exec vitest run <files> --reporter=dot`) and, when the change touches what a browser spec
checks, that one spec in one browser. The full checks run on GitHub through the draft PR; look at
CI once at the end and before every merge, not between pieces.

Every task: a local audit before the task's first push and after every red security job
(`pnpm audit --audit-level high`: high and critical advisories over all dependencies, development
ones included, K132); what it reports is fixed in the same push, as the owner's word allows
(DECISIONS D97 for a transitive override). It is no hook: the pre-commit hook stays fast and
offline. Long logs: "Working cheaply" below.

A big move (a kit adoption, a migration, many known changes):

1. Build all changes first; between them only the typecheck, the lint of the touched files and the
   unit tests of the touched package. Then the final test once (the test rule above): the browser specs
   that cover the changes, the touched screens, a rehearsal where ops changed, the draft PR's CI.
2. The full sweep is the nightly run's (`sweep.yml`, D174); it never runs on the owner's PC (D123).
   What it finds is fixed by the next task. A narrowed probe on the PC, for one finding:
   `SK_SWEEP_CHECKS=<kind> SK_SWEEP_ONLY=<screens> pnpm sweep`.
3. No walks or measurements between the pieces; a walk of its own only for what the sweep cannot
   check, named with its reason.
4. An exemption names its reason: a kit
   part (`file:line` in the kit) or an owner decision (its number). Anything else is fixed.
5. Line counts come once, at the hand-over, for the whole branch against `master`.
6. One written report (the night sheet). The final message gives only the pushed commits, the CI
   result, the open questions with a proposal, new kit findings and the report's path.
7. A rehearsal covers only what the change can have altered: first list what changed in those
   paths (the CHANGELOG and the diff, `file:line`), then rehearse those.

The sweep: a server's request limit is met with the screen's `setup` (a fresh sign-in), never by
loosening the limit; an owner decision on a least number of visible items is declared in the
screen's `floors`.

## Where a check may look and write

The four rules of the kit HANDBOOK of that name (K125):

- A change that matters only on a server (a database health check over TCP, say) is made with the
  way to the server and rehearsed there with a fresh install, not as a change of its own before
  it. Until then it is a row in `docs/BACKLOG.md` part one.
- Browser tests, sweeps and measurements never write the owner's development database: they use
  their own database or schema, created fresh and thrown away. Here the browser tests' servers set
  `DATABASE_URL` empty and keep everything in memory and `.local/e2e/`; the store tests work in a
  schema of their own and drop it; a walk or a measurement of its own starts its own server.
- Browser journeys use fixed seeds and handle every outcome chance can give. A test that fails on
  a lucky outcome is a test defect, not a flaky run to repeat.
- A website-mode part is looked at in the local preview before a merge (README "The local
  website-mode preview"); the real shared call only on the website.

## Sessions on the owner's machine

Owner rule of 2026-12-14: several games run sessions on one machine, and a session uses only its own.

- Cases's ports: development client 5470 with server 3970; website-mode preview 4420 with server 3991
  (its client 5486). The browser tests' own servers: 3980, 5480, 3990, 5485. Never another game's port.
- Cases's folders outside the repository: `C:\Users\weudl\SeasonalPlay\cases\` (played matches) and
  `C:\Users\weudl\SeasonalCompare\cases\` (comparisons). Never another game's folder.
- Before every measurement or played run, read the server's build badge (`/healthz`): `game` is `cases`
  and `commit` is the head under test (HOW-TO-CHECK 0). If not, nothing is measured, and the report says
  so. `pnpm play` checks it itself.

## Review pictures for the kit

The kit reviews its releases in Cases (D180): it clones the working branch, puts its own build in, and takes
pictures of the screens it changed. Cases keeps this section current.

**Working branch: `fix/sc-n67`.** Whenever the working branch changes (a merge, a new branch), this line is changed
in the same commit (the working routine).

One command, in a fresh clone of that branch (Node 22 or newer, pnpm), on a free port:

```sh
pnpm review:pictures --kit <tarball|built folder> --scratch --screens <names|all> --out <folder> --port <number>
```

- `--kit` puts that local kit build (an `npm pack` tarball, or a built kit folder) in place of the pinned one: it
  rewrites the kit pin in the clone's four `package.json` files and installs again, so it runs only with `--scratch`,
  in a clone made for it. Without `--kit` the pinned kit is used.
- `--screens` is a comma list of the names below, or `all`; `--windows` narrows to some of the three (a comma list of
  `1280x630@1.5`, `1279x663@1.5`, `390x844`; default all three); `--out` is the folder (created; the run does not
  empty it); `--port` is the client's port, and the run needs three more beside it (`--port` minus 1500, minus 1490
  and plus 5: 5480 means 5480, 3980, 3990, 5485), which it checks are free before it starts (`e2e/ports.ts`).
- `--count 30|24|12` and `--seed <text>` make the fixed hard states of D178: `--count 30 --seed sc-n32-30`,
  `--count 24 --seed sc-n40-24`, `--count 12 --seed sc-n1-01` (default: 30 cases, the demo show's seed). Every case is
  owned by the demo show's longest names; the seed seals the show.
- It is a thin wrapper (`tools/reviewPictures.ts`) over `e2e/ownerScreens.spec.ts`, which runs on its own in-memory
  servers with fake demo data: `DATABASE_URL` is empty, no `.env` is read, no development database is touched, and
  the pictures' server build badge (`/healthz`: `game` is `cases`, `commit`) is written beside them as `badge.json`.
  The pages carry the kit's docked chat strip and call place from the kit's stand-in website (as in website mode);
  the stand-in listens on 5380 (`apps/web/devSite.ts`), and where something already listens there, as a development
  client does, that one answers.
- The screens it can write, each at the three windows: `registration-guest`, `registration-organiser`,
  `registration-player`, `start-loading`, `start-live`, `stage-player`, `stage-viewer`, `stage-organiser`,
  `opened-player`, `owner-player`, `owner-organiser`, `owner-viewer`, `stage-loading`, `ceremony-end`, `result`,
  `result-organiser`, `result-viewer`, `start-ended`. A picture is `<screen>-<window>.png`. A test
  (`tools/reviewPictures.test.ts`) holds this list to what the spec writes.
- Proof (2026-12-18): a fresh clone of `fix/sc-n67` at `067670b`, the kit v0.66.4 tarball, `--screens result --windows
  1280x630@1.5 --count 30 --seed sc-n32-30 --port 5620`: wrote `result-1280x630@1.5.png` and `badge.json` (commit
  `067670b`) in 1.5 minutes after the install.

## Working cheaply

Fewer tokens, without testing or checking less (DECISIONS D54). Which checks to run, never again
on an unchanged tree, and flaky tests: "Tests and checks" above.

- Test runs print failures only. This repository has no quiet scripts, so pass the runner's own
  reporter flag: `pnpm test --reporter=dot` (Vitest), `pnpm e2e --reporter=dot` (Playwright).
  Never read a passing run's full output.
- Long logs (installer tests, rehearsals, load checks, CI job logs such as
  `gh run view <id> --log-failed`) go to a file under the git-ignored `.local/logs/`; read only
  the failing part (search or tail), never the whole log.
- Wait for CI with one blocking command, `gh run watch <id> --exit-status` with its output in a
  file, not by polling.
- Read large files by searching first and reading only the lines needed.

## Before reporting

Run `pnpm verify` (once code exists). Report (a big move: "How we check", 4 to 6): lines
before/after per touched file, what was
removed, what was extracted, what was reused, what was noticed but left alone, test results, and for
visible changes what the owner should look at, with the Quick Test seed.
