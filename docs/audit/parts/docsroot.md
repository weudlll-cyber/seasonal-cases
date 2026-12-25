# Part docsroot

## Ledger
.dependency-cruiser.cjs | 53 | read: docsroot-07
.editorconfig | 17 | read: no finding
.gitattributes | 6 | read: docsroot-11
.gitignore | 24 | read: docsroot-11, docsroot-12
.npmrc | 7 | read: no finding
.nvmrc | 1 | read: no finding
.prettierignore | 14 | read: no finding
CHANGELOG.md | 47 | read: docsroot-10
CLAUDE.md | 62 | read: docsroot-04, docsroot-06, docsroot-13, docsroot-14
CONTRIBUTING.md | 26 | read: docsroot-14
LICENSE | 662 | read: no finding
README.md | 89 | read: docsroot-01, docsroot-04, docsroot-14
SECURITY.md | 30 | read: no finding
docs/BACKLOG.md | 29 | read: docsroot-15
docs/CONCEPT.md | 417 | read: docsroot-03
docs/CONFIG.md | 126 | read: no finding
docs/DECISIONS-D1-D159.md | 919 | read: docsroot-05
docs/DECISIONS-D160-D180.md | 102 | read: docsroot-05
docs/DECISIONS.md | 73 | read: docsroot-04, docsroot-14
docs/HANDOVER.md | 58 | read: docsroot-04, docsroot-13, docsroot-15
docs/HOW-TO-CHECK.md | 203 | read: docsroot-03, docsroot-13
docs/RELEASING.md | 54 | read: docsroot-02, docsroot-14
docs/TAGS.md | 9 | read: docsroot-02
docs/operator-guide.md | 337 | read: docsroot-09
eslint.config.js | 128 | read: docsroot-06
knip.json | 21 | read: docsroot-07
lefthook.yml | 17 | read: no finding
osv-scanner.toml | 9 | read: no finding
package.json | 60 | read: docsroot-12
pnpm-workspace.yaml | 49 | read: docsroot-08
prettier.config.js | 15 | read: no finding
renovate.json | 85 | read: docsroot-08, docsroot-09
tsconfig.base.json | 33 | read: no finding
tsconfig.bundler.json | 17 | read: no finding
tsconfig.json | 17 | read: no finding
vitest.config.ts | 37 | read: docsroot-06

## Findings

### docsroot-01 — README status block is two versions old and has a doubled line
- Where: README.md:17-19, README.md:23, README.md:6-7
- Today: "version 1.1.0 on master, tag `v1.1.0`" while package.json:3 and all six workspace package.json files say 1.3.0 (no tag v1.3.0 exists; `git tag -l` gives v1.0.0, v1.1.0). Line 19 repeats "[docs/RELEASING.md](docs/RELEASING.md))." as a stray second copy of the end of line 18. Line 23 says "pnpm 12.29.0", package.json:7 says `pnpm@12.30.1`. Lines 6-7 say "a scoreboard shows which prizes are still hidden"; CONCEPT §7 (line 249-258) says the plaques replaced the scoreboard (D20 superseded).
- Simpler: delete the stray line; say "see package.json" for the version and pnpm (or drop the numbers); say "prize plaques".
- Owner sees a difference: no (docs only)
- Size: small
- Theme: stale-comment-doc

### docsroot-02 — RELEASING.md and TAGS.md still describe the 1.1.0 release; 1.3.0 is untagged
- Where: docs/RELEASING.md:11, docs/RELEASING.md:31-47, docs/TAGS.md:6-9
- Today: RELEASING says "`1.1.0` on master since 2026-12-01" and uses v1.0.0 in every example; the real version is 1.3.0 (package.json:3, CHANGELOG.md:3 points to CHANGELOG-1.3.md) but no 1.3.0 tag exists and TAGS.md ends at v1.1.0. Seven package.json files carry the same version by hand ("every package.json carries its version", line 11): one fact in seven places.
- Simpler: examples with `<tag>`; drop the version sentence; either tag 1.3.0 (owner's word) or state in RELEASING that tags are cut only on the owner's word and 1.3.0 has none. Optional: one version source (root) with the workspace packages at a fixed 0.0.0.
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

### docsroot-03 — CONCEPT contradicts the code and itself in several places, and holds stage numbers that live in four other places
- Where: docs/CONCEPT.md:322 and :51; :382; :404-405; :292-293 vs :200; :410-411; :301-302; :328-331; :87-89; :207-235; docs/HOW-TO-CHECK.md:186-203
- Today: (a) §9 line 322 "the largest is 32" vs §3.1 line 51 "36" and `CASES_RANGE = { min: 2, max: 36 }` (packages/contracts/src/settings.ts:24). (b) §11 line 382 "v0.22.0 since 2026-11-25" while the pin is v0.67.6 (package.json:44). (c) §12 line 404-405 "version 1.0.0 is built". (d) §7 line 292-293 "the prototype is silent" and §13 line 410-411 "no sound before P3" vs §7 line 200 "the sound" button in the show row and "Phases: P3 built". (e) §9 line 328-331 still describes a "Prototype ... until the owner says the show is fun". (f) §7 line 301-302 check sizes (1280x720 ...) differ from the owner's windows in CLAUDE.md:41-42 and HOW-TO-CHECK:78. (g) line 87-89 "the cases with their cases standing ready" is garbled. (h) §14 "Needs the owner's word (v1.1)" lists three proposals from v1.1. (i) The stage geometry (0.26 H, 0.415 H, 0.44 H, 0.64 H, 0.72 H, 0.90 H, 0.84 W, 0.90 W, 0.03 H, 1.7 times, 36 px, "10 prizes", "two lines") is written out in CONCEPT §7 lines 207-235, again in D125-D133 (DECISIONS-D1-D159.md:584-737), in the HOW-TO-CHECK stop-point table (lines 186-203; TOKEN_LEAST 20 = caseBox.ts:36, FRONT_LEAST 96 = frontBox.ts:17, CHAT_LEAST 100 / CHAT_FULL 120 = chatRoom.ts:18-19 all match today) and in the code.
- Simpler: correct (a)-(h) in one pass; in CONCEPT §7 say what the stage shows in words and point to `rowsShape.ts` and D126/D127 for the fractions, so a number has one home (the code), one dated decision, and no third copy.
- Owner sees a difference: no
- Size: medium
- Theme: stale-comment-doc

### docsroot-04 — "D1 to D180 lives in files X and Y" is written in six places and already out of date
- Where: docs/HANDOVER.md:11-12 ("latest D205"), docs/DECISIONS.md:6-7, :17, :29, CLAUDE.md:14-15, README.md:76-77, docs/DECISIONS.md:73 (D206)
- Today: the file list of the decisions is repeated in DECISIONS.md, CLAUDE.md, README, HANDOVER and the header of both split files. D206 (line 73) says the files moved out of docs/archive/, but HANDOVER:12 still says "latest D205", and D182 (line 17) and D186 (line 29) still say settled decisions go to docs/archive/ and "D1 to D180 now" (left unchanged on purpose; a reader must combine three entries). D182's list of live documents (line 17) omits the two decision files and TAGS.
- Simpler: one sentence in DECISIONS.md names the files; CLAUDE.md, README and HANDOVER say "docs/DECISIONS.md" only. Fix "latest D205" (or drop the "latest" claim; the file shows it).
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code (docs copies) / stale-comment-doc

### docsroot-05 — The two governing decision files carry history that no longer matches the repository
- Where: docs/DECISIONS-D1-D159.md:48-51 (D15), :56 (D17), :62-64 (D54), :236-237 (D64), :563-569 (D118-D122), :578 (D124), :807 (D138); docs/DECISIONS-D160-D180.md:94-102 (D179/D180), :71 (D171 numbering note)
- Today: 1021 lines of "governing" decisions in which many entries are marked "Replaced by", or were superseded without a mark: maximum cases 99 (D3) then 36, 25, 31, 32, 32, 36 (D114, D118, D119, D120, D122, D126); D54 and D124 point to CLAUDE.md sections "Working cheaply" and "Check tiers" that do not exist (CLAUDE.md has Product, The kit, Code, Work, Git, Records); D120/D122 cite `docs/NIGHT-2026-12-03-kit-0.49.2.md` (now docs/archive/); D138 names `pnpm sheets` (removed per CHANGELOG.md:30); D180 names a CLAUDE.md section "Review pictures for the kit", the branch `fix/sc-n67` and "HOW-TO-CHECK 29" (CLAUDE.md:25-26 now says master and a HOW-TO-CHECK section); D64 says "no coverage target" while vitest.config.ts:31-34 sets thresholds. A reader has to replay 200 entries to learn the current rule.
- Simpler: add a one-word status to each superseded entry ("Superseded by D..."), or keep a 30-line "what holds today" list at the top of DECISIONS.md; correct the dead file and section references (dated facts may stay, the pointers should not lie).
- Owner sees a difference: no
- Size: medium
- Theme: stale-comment-doc (patch-on-patch in the decision log)

### docsroot-06 — Config comments cite CLAUDE.md rules that CLAUDE.md no longer has
- Where: eslint.config.js:36, vitest.config.ts:8-9 and :31-34
- Today: eslint.config.js:36 says "(CLAUDE.md "Architecture rules")"; CLAUDE.md has no such section (the layer rule is under "Code"). vitest.config.ts:8-9 says coverage is measured "against CLAUDE.md's target (game logic 85 % branches)"; CLAUDE.md has no coverage target, D64 says there is none, and the thresholds are 90/85 (domain) and 80/75 (application), so even the 85 matches only one of them. eslint.config.js:91 also sets `max-params: 4`, which CLAUDE.md:30-32 does not list among the enforced limits.
- Simpler: reword both comments to name the files that hold the numbers; add max-params to CLAUDE.md "Code" or drop the rule.
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

### docsroot-07 — Layer rule enforced twice (eslint boundaries and dependency-cruiser), and a knip entry for a tool that is not a dependency
- Where: .dependency-cruiser.cjs:32-45, eslint.config.js:46-52 and :97, knip.json:20, .github/workflows/static.yml:127-129
- Today: dependency-cruiser's `web-not-server` and `server-not-web` (warn, nightly) say what eslint-plugin-boundaries already forbids as an error on every lint (`web` may import only contracts and ui; `server` imports no web). `no-circular` is the only rule the cruiser adds (BACKLOG 157 lists its three hits). knip.json:20 `ignoreDependencies: ["dependency-cruiser"]` ignores a package that is in no package.json: the cruiser runs through `pnpm dlx --package=dependency-cruiser@18.9.1` (static.yml:129), so the entry is dead. The cruiser's version and TypeScript version are also pinned in the workflow, not in package.json.
- Simpler: trim the game's copy of the template to `no-circular` and `no-test-import` (or ask the kit's template to drop the folder rules for games that use boundaries); delete the knip entry.
- Owner sees a difference: no
- Size: small
- Theme: two-mechanisms

### docsroot-08 — pnpm overrides: comments name other versions than the values and old parents; one override reaches every dependent
- Where: pnpm-workspace.yaml:33-49 (also :16-18), renovate.json:10
- Today: the comments give the first fixed version (minimatch "11.0.10", ws "8.23.0", cross-spawn "7.1.0", handlebars 4.7.10) while the values are 11.0.19, 8.23.4, 8.0.0, 4.7.10; they name parents at old versions (eslint-plugin-boundaries 7.2.0, typescript-eslint 8.71.2, eslint 10.13.0, socket.io 4.8.4) while the installed ones are 7.4.5, 8.76.0, 10.17.0 (package.json:50, 56, 47). The lockfile still resolves every override (pnpm-lock.yaml:185-189), so none is proven removable, but the file says "Remove an entry once its parent ships the fix" and gives no way to test it. `minimatch: 11.0.19` and `cross-spawn: 8.0.0` are unscoped: every consumer gets the new major whatever range it asks for. The 3-day release age is also set twice (pnpm-workspace.yaml:18, renovate.json:10), deliberately (D198) but with no pointer from the second to the first.
- Simpler: one line per override: package, minimum safe version, advisory; a `pnpm why <pkg>` check as the removal rule; scope the major jumps (`parent>minimatch`) or say why not.
- Owner sees a difference: no
- Size: small
- Theme: config-ci-ops

### docsroot-09 — operator-guide points at kit v0.40.0 and copies a Postgres digest that three other files hold differently
- Where: docs/operator-guide.md:228 and :266, ops/lib/backup-settings.sh:22, ops/compose.yml:85, ops/compose.dev.yml:17, .github/workflows/ci.yml:71, renovate.json:67-76
- Today: line 228 links the kit's OPERATIONS.md at tag v0.40.0 (pin is v0.67.6). Line 266 hard-codes `postgres:17-alpine@sha256:b0f9...` which equals backup-settings.sh:22 but not compose.yml:85, compose.dev.yml:17 and ci.yml:71 (all `84962f...`). Renovate's custom manager (renovate.json:67-76) updates only `ops/compose.yml`, so the other copies fall behind unnoticed (two digests already exist).
- Simpler: the guide's drill command reads the image from the installed settings (or says "the image `scases status` prints"); one digest source, the others derive from it or are added to the Renovate manager. Link the kit docs without a tag or at the pin.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code / config-ci-ops

### docsroot-10 — CHANGELOG has two "Unreleased on master" sections and no heading for 1.3.0
- Where: CHANGELOG.md:6 and :38, :3-4
- Today: the top section is "Unreleased on `master` (SC-N92 and SC-N93, ...)" and the bottom one "Unreleased on `master` (D171)" sits after SC-N87, so "unreleased" covers work dating back to 2026-12-15, while the version (1.3.0, package.json:3) is not a heading anywhere in the live file (it is in the archive).
- Simpler: one heading per task as the middle sections already are, and a "1.3.0" heading for what the package version means; or drop "Unreleased".
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

### docsroot-11 — Dead patterns in .gitattributes and .gitignore
- Where: .gitattributes:3,4,6 and :2; .gitignore:12-16
- Today: `*.png`, `*.jpg`, `*.ogg` are marked binary but no such file is tracked (`git ls-files` shows only two `.webp` and a `.woff2`); `.webp` is missing from the list, which works only because `text=auto` detects binaries on its own, so the whole block is redundant. .gitignore:12-14 ignores `logs/` and `night-task.md` for "Night runs (docs/archive/NIGHT-RUN.md)", while logs go to `.local/logs/` (HOW-TO-CHECK.md:3, ignored by `.local/`); `tmp/` is a "one-off scripts" folder with no other mention in the docs.
- Simpler: keep `* text=auto eol=lf` and `*.woff2 binary` (or none); delete `logs/`, `night-task.md` and `tmp/` unless a tool still writes them.
- Owner sees a difference: no
- Size: small
- Theme: dead-code

### docsroot-12 — Security notes: kit pinned by a movable tag, tracked dev secrets, `.env` pattern gap
- Where: package.json:44, apps/server/dev.env:20,24,30 (key names only), .gitignore:9-11
- Today: (a) `@seasonal/kit` is `github:...#v0.67.6`, a tag, not a commit (BACKLOG 158 covers the workflows only; the package pin has the same property and the lockfile holds the resolved commit). (b) apps/server/dev.env is tracked and holds fixed values for the data key, the recovery key and the cookie secret of the development server (values not read into this report); fine only while those values can never start a production process. (c) `.gitignore` protects `.env` and `.env.*` only; a file named `prod.env` or `dev.env` is not ignored, so the only barrier is the pre-commit gitleaks (lefthook.yml:15-17).
- Simpler: confirm in one test that config.ts refuses the dev.env values when `NODE_ENV=production`; add `*.env` and `!dev.env` (or rename the tracked file to `dev.env.example`-style) to .gitignore; leave the kit pin to the kit's immutable-tag work.
- Owner sees a difference: no
- Size: small
- Theme: security

### docsroot-13 — Machine-specific absolute paths in the shared docs
- Where: docs/HOW-TO-CHECK.md:75, :88, :168, :182; CLAUDE.md:6; docs/HANDOVER.md:35
- Today: commands such as `SK_SHOTS=C:/Users/weudl/seasonal-cases/.local/screens/<topic>`, `--root C:/Users/weudl/SeasonalCompare` and a Docker bind of `C:/Users/weudl/seasonal-cases:/src` fix one clone's location. Run from any second checkout they write into the first one's `.local/` (the parallel audit clone would do exactly that); the other paths in the same file (lines 16, 63) already use `~` and relative forms.
- Simpler: `.local/screens/<topic>` relative to the repository root, `$PWD` in the Docker bind, `~/SeasonalCompare`; the kit HANDBOOK reference in CLAUDE.md:6 as a relative "sibling folder `seasonal-kit`".
- Owner sees a difference: no
- Size: small
- Theme: config-ci-ops

### docsroot-14 — Never-ending rule list: git and branch rules written in five places
- Where: CONTRIBUTING.md:16-23, CLAUDE.md:50-56, docs/RELEASING.md:14-38, docs/DECISIONS.md:18-21 (D183), README.md:83
- Today: merge only on the owner's word, delete the branch after a green merge, no force-push, push after every piece, conventional commits: each is stated in two to four of these files with small differences (CONTRIBUTING says required checks `verify`, `security`, `docs`, `e2e` and "master is protected"; CLAUDE.md says "merge only when the task allows it"; RELEASING asks for the owner's word at every merge and tag, a stricter rule than D183's "merged when finished and checked"). CONTRIBUTING also tells human contributors to use CLAUDE.md, whose "Records" and "Work" parts are CC-specific.
- Simpler: CLAUDE.md "Git" is the one list; CONTRIBUTING keeps setup and the PR checklist and links to it; RELEASING keeps only the release steps and says that D183 governs ordinary merges.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### docsroot-15 — HANDOVER and BACKLOG carry state that a reader must reconcile
- Where: docs/HANDOVER.md:14-35, :50, docs/BACKLOG.md:9, :10, :26
- Today: HANDOVER "Where things stand (2026-12-24, SC-N96)" and "What is open" both name BACKLOG 153 as red on master "on some nights", while BACKLOG 159 and 160 are the red ones of 2026-12-24 (HANDOVER:16-18 does name them; line 50 only names 153): the same open items are described in HANDOVER three times (state, hold list, needs-owner) and in BACKLOG. Verified correct: nightly times (play 01:37, browsers 02:30, sweep 03:13, knip 03:52, static 04:08, ci 05:29, codeql Mondays 04:23) match the workflow cron lines; BACKLOG 158's `ci.yml:59` and `play.yml:24` and BACKLOG 160's `e2e/journey1.spec.ts:130` and `e2e/journey7.spec.ts:35` match the code; BACKLOG 141's Node 22.24.0 matches .nvmrc and Dockerfile:20.
- Simpler: HANDOVER keeps the plan and the hold rule and links "open items: BACKLOG" instead of restating 153/159/160; the line 50 sentence goes.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

## Confirmed/corrected known items
- "Page base styles of its own", "stage negotiates room with chat strip", "start page reacts to the fit's own state", "usePlaqueFit", "account code duplicated", "PHONE_EXTRAS": not in my files (no statement either way).
- "ops 15 files next to the kit's ops": not in my files; one related fact: the PostgreSQL digest is held in two ops files, a CI file and a doc with two different values (docsroot-09).
- Stage chat strip numbers named in HOW-TO-CHECK.md:190 (100 px least, 120 px where room) are confirmed at apps/web/src/stage/chatRoom.ts:18-19 (`CHAT_FULL = 120`, `CHAT_LEAST = 100`): the stage still owns these two constants next to the kit's `--sk-dock-strip-height` (D134, D177), consistent with the known item.
- The kit's workflow templates copied into the game (.dependency-cruiser.cjs header: "Copied from the kit's docs/templates") are another instance of "copies of kit code"; their rules are the kit's and a change belongs to the kit (docsroot-07).

## Completeness
I read 36 of 36 files whole (LICENSE in two pages, lines 1-340 and 341-662; docs/DECISIONS-D1-D159.md in three pages, the middle page 250-590 was read in full and the last 590-919 in full). LICENSE: standard AGPL-3.0 text; package.json:5 `AGPL-3.0-or-later` and README.md:87-88 "or later" agree, no mismatch. Nothing was run; the lockfile, workflows, Dockerfile, ops and a few source files were only grepped to check claims.
