# Part infra

## Ledger
.claude/hooks/command-guard.mjs | 300 | read: infra-01, infra-07
.claude/hooks/gitRules.mjs | 42 | read: infra-04, infra-06
.claude/hooks/names.mjs | 17 | read: no finding
.claude/hooks/readRules.mjs | 38 | read: infra-03, infra-06
.claude/settings.json | 154 | read: infra-01, infra-02, infra-03, infra-04, infra-05
.dockerignore | 24 | read: infra-17
.github/actions/image/action.yml | 36 | read: infra-18
.github/actions/setup/action.yml | 20 | read: no finding
.github/workflows/browsers.yml | 96 | read: infra-14, infra-15
.github/workflows/ci.yml | 222 | read: infra-14, infra-15, infra-16
.github/workflows/codeql.yml | 39 | read: no finding
.github/workflows/knip.yml | 45 | read: infra-14
.github/workflows/play.yml | 24 | read: no finding
.github/workflows/static.yml | 130 | read: infra-14
.github/workflows/sweep.yml | 157 | read: infra-14, infra-19
Dockerfile | 87 | read: infra-12, infra-18
assets/README.md | 12 | read: no finding
assets/fonts/FREDOKA-LICENSE.txt | 93 | read: no finding
ops/answers.example | 34 | read: no finding
ops/cases.env.example | 42 | read: infra-20
ops/compose.dev.env | 17 | read: no finding
ops/compose.dev.yml | 42 | read: no finding
ops/compose.journal.yml | 34 | read: infra-13
ops/compose.website.yml | 22 | read: no finding
ops/compose.yml | 129 | read: infra-12, infra-13
ops/install.sh | 225 | read: infra-08, infra-10
ops/lib/app.sh | 262 | read: infra-08, infra-10, infra-12
ops/lib/backup-settings.sh | 82 | read: infra-11
ops/lib/common.sh | 152 | read: infra-09, infra-10
ops/lib/host.sh | 88 | read: infra-10
ops/lib/route.sh | 89 | read: infra-12
ops/lib/website.sh | 74 | read: infra-10
ops/scases | 137 | read: infra-08, infra-12
ops/test/installer.test.sh | 405 | read: infra-21
scripts/gitleaks-staged.sh | 19 | read: infra-14

## Findings

### infra-01 — The guard hook's EnterWorktree rule is never called
- Where: .claude/settings.json:144; .claude/hooks/command-guard.mjs:279; .claude/hooks/names.mjs:13
- Today: ruleOf() blocks the `EnterWorktree` tool (command-guard.mjs:279, header lines 11-12 say it is blocked), but the hook matcher is `"Bash|PowerShell|Agent|Task"`, so the hook never runs for that tool. The kit's own settings use `Bash|PowerShell|Agent|Task|EnterWorktree` (seasonal-kit .claude/settings.json:135). The tool is available in this environment. Only the `git worktree` deny rule and the Agent `isolation` rule are live.
- Simpler: add `|EnterWorktree` to the matcher (one word); the dead branch then works and the header is true.
- Owner sees a difference: no (a worktree can no longer be entered by tool)
- Size: small
- Theme: security

### infra-02 — `gh api` allow rule permits every method on the repository, only DELETE is denied
- Where: .claude/settings.json:46-49 (allow) and 108-112 (deny)
- Today: `Bash(gh api repos/weudlll-cyber/seasonal-cases/*)` allows any call under the repo, including `-X PUT`/`PATCH`/`POST` (merge, branch protection, settings, workflow dispatch). Deny covers only DELETE and graphql. CLAUDE.md "Git" says never disable a protection. Lines 47-49 (`code-scanning/alerts:*` and two more, old `:*` syntax) are covered by line 46 and add nothing.
- Simpler: allow only the read paths actually used (alerts, runs) and let writes go through `gh pr`/`gh run`; drop 47-49.
- Owner sees a difference: no
- Size: small
- Theme: security

### infra-03 — The `.env` deny rules cover only the Read tool; Bash readers pass
- Where: .claude/settings.json:53-59, 122-137; .claude/hooks/readRules.mjs:14-17
- Today: 16 patterns (122-137) keep the Read tool from `.env*` files other than `.env.example`, but `Bash(cat *)`, `head`, `tail`, `grep`, `node *`, `find *` are allowed, and the guard treats `cat`/`rg`/`grep`/`head`/`tail` as read-only and lets them chain. `cat .env` therefore works, which the Read deny was written to stop (CLAUDE.md: never print secrets).
- Simpler: one rule in the hook that refuses a word naming an `.env` path (other than `.env.example`) in any Bash/PowerShell command, instead of 16 Read globs that only cover one tool. (For the kit: the kit's template carries the same Read-only list.)
- Owner sees a difference: no
- Size: small
- Theme: security

### infra-04 — The git rules live in two places and each misses what the other has
- Where: .claude/settings.json:81-102; .claude/hooks/gitRules.mjs:37-42; .claude/hooks/command-guard.mjs:258-272
- Today: settings deny has force-push, `-d`, `:ref`, `--mirror`, rebase, `commit --amend`, `reset --hard`, filter-branch/repo, reflog, `update-ref -d`, `clean -fdx`, worktree. The hook has worktree, filter-branch/repo/replace, force push. Overlap: force-push, worktree, filter-*. Only in settings: rebase, amend, reset --hard, reflog, update-ref, `-d` on master, `:ref` delete, mirror. Only in the hook: `replace`, `git -C dir push -f`, `git -c k=v push --force`, `+refspec` after options. The settings globs match the command prefix, so `git -C . rebase` or `git -c x=y reset --hard` is not caught by the globs, and the hook does not know rebase/amend/reset at all.
- Simpler: one list, in gitRules.mjs (it already finds the subcommand through `-C`/`-c`), with every rule of CLAUDE.md "Git"; drop the git globs from settings deny. Names.mjs gets one line per new rule.
- Owner sees a difference: no
- Size: medium
- Theme: two-mechanisms

### infra-05 — The allow list is mostly redundant, with one-off and machine-bound entries
- Where: .claude/settings.json:6-20, 23-52
- Today: `Bash(git *)` (32) already covers `git merge/fetch/pull/push origin --delete/remote/ls-remote/merge-base/tag` (33-39); `Bash(npx *)` covers 25-28; `Bash(gh repo *)` (41) covers 42; `Bash(gh release *)`; `Bash(winget install --id GitHub.cli*)` (52) is a one-time install; 15 lines (6-20) name `C:\Users\weudl\...` paths for five neighbour repositories (entertainment and spirits are not in CLAUDE.md's neighbour list). `Bash(git *)` makes every narrower git line dead, and means the deny list is the only safety for git.
- Simpler: keep `git *`, `npx *`, `gh pr/run/release/auth status/api (read)` and one pattern per neighbour (`Read|Glob|Grep` for each in one line, or the user-level settings file for machine paths); drop the dead and one-off lines (about 20 of 77 allow lines).
- Owner sees a difference: no
- Size: small
- Theme: dead-code

### infra-06 — "Read-only" readers can run code through their options
- Where: .claude/hooks/readRules.mjs:14-21, 31-38; .claude/hooks/gitRules.mjs:17-19
- Today: readsOnly() refuses `>`, `-o` and `--output*`, but `rg --pre CMD`, `git grep -O/--open-files-in-pager`, `sort --compress-program`, and `git -c core.pager=CMD log` (gitCommand skips `-c` and its value, so `log` is judged a read) run a program and are chained as reads. Low risk (same user as the agent), but the stated rule "a chain passes only when every command only reads" is not exact.
- Simpler: drop `-c`/`--exec-path` from the skip list for read judgement (a `git -c` command is not a read) and refuse `--pre`, `--open-files-in-pager`, `--compress-program` words; or narrow READ_COMMANDS (`sort` is rarely needed).
- Owner sees a difference: no
- Size: small
- Theme: security

### infra-07 — The command guard is a per-game copy of a shell scanner
- Where: .claude/hooks/command-guard.mjs:1-300 (+ gitRules, readRules, names: 397 lines in all)
- Today: Cases keeps a hand-written shell tokenizer (heredocs, here-strings, `$(...)`, backticks). The kit has its own (`.claude/hooks/command-guard.mjs` 225 + `shell-scan.mjs` 300 + `readOnly.mjs` 179 lines, plus `templates/claude-settings.json` and `docs/templates/command-guard-NOTES.md`), Mini Games a 442-line `command-guard.mjs`, Bingo a 182 + 283 line pair. Four copies with different file splits, each fixed on its own (the header here says "kit v0.53.0" for the `$(...)` rule; infra-01 is a copy that fell behind the kit's matcher). tools/command-guard.test.ts also exists per game.
- Simpler: for the kit: ship the hook (scanner, git rules, read rules, names) as one file set a game copies unchanged, with the game's rules as a small config; no workaround here.
- Owner sees a difference: no
- Size: large
- Theme: for-the-kit

### infra-08 — `SC_REF` may start with `-` and reaches `git checkout` as an option
- Where: ops/install.sh:117; ops/scases:71; ops/lib/app.sh:33-34
- Today: the ref is checked with `^[A-Za-z0-9._/-]+$`, which allows a leading `-`; `fetch_code` then runs `git ... checkout --quiet --force "$SC_REF"` (the second try after `origin/$SC_REF`), where `-x` is parsed as an option. The repository address is guarded against this (`^(https://|git@|/)`, tested at installer.test.sh:391), the ref is not. Only a root operator can pass it, so it is hardening.
- Simpler: `^[A-Za-z0-9._][A-Za-z0-9._/-]*$` in both places (or one shared check function; the same regex is written twice) and `--` before the ref.
- Owner sees a difference: no
- Size: small
- Theme: security

### infra-09 — `put_file` says "atomically" but writes through /tmp
- Where: ops/lib/common.sh:8-9, 130, 144
- Today: `tmp=$(mktemp)` (in /tmp) then `mv "$tmp" "$path"` into /etc or /opt: on another file system that is copy then delete, not a rename, so the header's "written atomically" is not true and a half-written settings file is possible. (The kit's `sk_admin_set` does it right: `mktemp "$1.XXXXXX"`, seasonal-kit ops/lib/admin.sh:72.)
- Simpler: `tmp=$(mktemp "$path.XXXXXX")` after `mkdir -p`; mode already set before the move.
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

### infra-10 — The installer's shared shell library is copied from Mini Games and partly the kit's
- Where: ops/lib/common.sh:52-152; ops/lib/host.sh:19-52; ops/lib/website.sh:20-43; ops/lib/common.sh:78-91
- Today: `ask`, `put_file`, `secret`, `quoted`, `check_os`, `network_subnets`, `choose_network` exist by name in seasonal-mini-games ops/lib (common.sh:43,77; config.sh:32,49; host.sh:14; website.sh:58,64), and the headers say "after seasonal-mini-games". `file_value`/`load_values` do the job of the kit's `sk_admin_value` (seasonal-kit ops/lib/admin.sh:63-66) with a second quoting parser. Cases's ops is 15 files next to the kit's ops (confirmed: install.sh, scases, 6 libs, 4 compose files, 3 example/env files, 1 test = 15 incl. answers.example), of which only compose files, the roles list, the route names and `backup_lines` are the game's own.
- Simpler: for the kit: an installer base library (ask/put_file/secret/quoted/values/check_os/docker check/operator step, with the DRY_RUN counting) beside `admin.sh`, so a game's ops is its compose files, its answers list and its hooks. No workaround here.
- Owner sees a difference: no
- Size: large
- Theme: for-the-kit

### infra-11 — Two digests for one Postgres tag; the comment says they are the same image
- Where: ops/lib/backup-settings.sh:21-22 vs ops/compose.yml:85, ops/compose.dev.yml:17, .github/workflows/ci.yml:71; docs/operator-guide.md:266
- Today: backup-settings.sh: "the stack's own image (ops/compose.yml)" pins `postgres:17-alpine@sha256:b0f9560a...`, compose.yml pins `...@sha256:84962f84...` (same tag, different digest). renovate.json (line 70) follows only ops/compose.yml, so the drill image and the doc line (operator-guide.md:266) have drifted.
- Simpler: one pin. Either read the image from compose.yml when the drill runs, or add the two other places to the Renovate rule and correct the comment.
- Owner sees a difference: no
- Size: small
- Theme: config-ci-ops

### infra-12 — Port 3970 is written in six places and `SC_PORT` means two things
- Where: Dockerfile:64,83; ops/compose.yml:34-35,48; ops/scases:52; ops/lib/route.sh:50; ops/lib/app.sh:227 (`SC_PORT` host port); ops/cases.env.example:16
- Today: the container's port 3970 is set by the Dockerfile `ENV SC_HOST/SC_PORT`, again by compose.yml `environment` (SC_HOST, SC_PORT, which the image already has), hard-coded in the published mapping, in `SK_ADMIN_READY_URL`, and in the Caddy upstream `sc-cases:3970`. In the installer `SC_PORT` is the host's loopback port (written as `SC_HOST_PORT`), in the image it is the container's port. The wait is `seq 1 60` with "120 s" repeated in the die text (app.sh:237,244).
- Simpler: compose.yml drops SC_HOST/SC_PORT (the image has them) and uses one variable or a comment for the 3970 literals; rename the installer's answer to `SC_HOST_PORT` or leave a one-line note; one `READY_TRIES` constant.
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

### infra-13 — The container hardening and the logging block are pasted per service
- Where: ops/compose.yml:40-46, 64-70, 88-100; ops/compose.journal.yml:14-34
- Today: `read_only`, `tmpfs /tmp`, `no-new-privileges`, `cap_drop ALL` are repeated for app, migrate and postgres; the syslog `logging` block (driver, address, `cache-disabled`) is repeated three times with only `tag` differing. (apps/server/src/compose.test.ts holds the file to it, so each copy is also asserted.)
- Simpler: `x-hardening` and `x-logging` YAML anchors/extension fields (compose supports merge keys), tags added per service.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### infra-14 — Workflow boilerplate and image pins are copied between files
- Where: ci.yml:197-202, browsers.yml:36-41, sweep.yml:69-74 (Mailpit service); ci.yml:51, static.yml:97, scripts/gitleaks-staged.sh:11 (gitleaks digest); ci.yml:50 vs static.yml:98 (osv-scanner v2.7.0 with digest vs v2.7.1 tag only); knip.yml:35-40, static.yml:66-70,120-124 (pnpm/node setup) vs .github/actions/setup/action.yml:14-19
- Today: the Mailpit service, with ports and digest, is written in three workflows; the gitleaks digest in three files (the script says "equals GITLEAKS_IMAGE in ci.yml", held by hand); the osv-scanner image is at two versions, one unpinned by digest; pnpm/node setup is repeated four times because knip/static need no cache and `--ignore-scripts` instead of a `cache`/`ignore-scripts` input on the shared action. The kit's reusable workflows (changes.yml, play.yml) are pinned by tag (`@v0.67.6`, ci.yml:59, play.yml:24) while every other action is pinned by SHA.
- Simpler: give `actions/setup` two inputs (`cache`, `ignore-scripts`) and use it in knip/static; one `env`/composite for Mailpit digest; one scanner-image list (a test like kitPins.test.ts could hold them equal); for the kit: its templates copy the setup block per file.
- Owner sees a difference: no
- Size: small
- Theme: config-ci-ops

### infra-15 — Workflow comments cite a CLAUDE.md section that no longer exists
- Where: .github/workflows/ci.yml:193; .github/workflows/browsers.yml:7
- Today: both say `CLAUDE.md "Tests and checks"`. CLAUDE.md has Product, The kit, Code, Work, Git, Records; the commands are in docs/HOW-TO-CHECK.md.
- Simpler: cite docs/HOW-TO-CHECK.md.
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

### infra-16 — The domain and application tests run twice in one CI job
- Where: .github/workflows/ci.yml:90,100; package.json:28,36
- Today: `pnpm verify` runs `pnpm test` (all tests), then `pnpm test:coverage` runs `vitest run packages/domain packages/application --coverage` again.
- Simpler: run the one full test with coverage thresholds for those two packages, or have the CI job call `test:coverage` only for the coverage part and skip those packages in the first run.
- Owner sees a difference: no
- Size: small
- Theme: two-mechanisms

### infra-17 — `.dockerignore` lists a folder that does not exist and four overlapping env patterns
- Where: .dockerignore:14, 20-24
- Today: `deploy` is excluded but there is no `deploy/` in the repository (the installer is `ops/`, which the image build context still carries); `.env`, `.env.*`, `**/.env`, `**/.env.*`, `**/*.env` say one thing five ways (`**/.env*` and `**/*.env` cover them). `ops/compose.dev.env` (a dev password) is excluded only through `**/*.env`.
- Simpler: delete `deploy`; two lines for env files; add `ops` (the image does not use it).
- Owner sees a difference: no
- Size: small
- Theme: dead-code

### infra-18 — The production image removes test code by a hand list, and the image check searches for something else
- Where: Dockerfile:43-49; .github/actions/image/action.yml:21-28
- Today: the `prod` stage copies the whole repository, installs, then `rm -rf packages/ui apps/web apps/server/src/testing apps/server/src/db/testing.ts apps/server/vitest.config.ts packages/*/src/testing` and deletes `*.test.ts`. A new test helper folder that is not in this list ships. The image check only greps `node_modules/.pnpm` for development packages (action.yml:25), not for test files in `/app`.
- Simpler: add one check line (`find /app -name '*.test.ts' -o -path '*/testing/*'` must be empty) so the list cannot drift silently; or name test helpers by one rule (`*.testing.ts`), so one glob replaces the list.
- Owner sees a difference: no
- Size: small
- Theme: patch-on-patch

### infra-19 — A night-chain task id is the folder name of every screen picture
- Where: .github/workflows/sweep.yml:117; e2e/screens.spec.ts:51; e2e/headerSteps.spec.ts:29
- Today: `.local/screens/sc-n17/` (the id of the task that created the spec, SC-N17) is baked into the workflow upload path and two specs; the folder name says nothing about its content.
- Simpler: `.local/screens/sweep/`, one constant shared by the specs and exported to the workflow through an env.
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

### infra-20 — The settings example names an old image tag
- Where: ops/cases.env.example:13
- Today: `SC_IMAGE=seasonal-cases:v1.1.0`; the installer builds `seasonal-cases:<commit>-<mode>` (ops/lib/app.sh:51) and package.json is 1.3.0.
- Simpler: `SC_IMAGE=seasonal-cases:abc1234-local` with a comment that the installer writes it.
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

### infra-21 — The installer harness is one 405-line file with a stub generator inside
- Where: ops/test/installer.test.sh:1-405 (stub at 88-126, cases 146-403)
- Today: one file holds the stub commands (a `case` per command inside a here-document), the kit-backup stub, all four cases and the identity-header list; CLAUDE.md's limit for tests is 400 lines (it applies to TypeScript lint; this file is 405). `case_local` alone is 65 lines and runs the installed command's cases through `case_command`. The IDENTITY list is written out on purpose (lines 280-284), not a finding.
- Simpler: move the stubs to `ops/test/stubs.sh` and the kit-backup stub with them; keep the cases in the test file.
- Owner sees a difference: no
- Size: small
- Theme: test-complexity

## Confirmed/corrected known items
- "ops: 15 files next to the kit's ops": confirmed at ops/ (install.sh, scases, lib/{app,backup-settings,common,host,route,website}.sh, compose{,.dev,.journal,.website}.yml, compose.dev.env, cases.env.example, answers.example, test/installer.test.sh = 18 files counting the example/env files; 15 without compose.dev.env, answers.example and cases.env.example). What overlaps the kit or Mini Games is shown in infra-10: the installer shell library and the guard hook (infra-07). The kit's `ops/lib` already has the admin, backup, db-roles, host-baseline, operator, website-route parts that Cases correctly sources (app.sh:207, host.sh:62,83, route.sh:65, scases:135); no copy of those found.
- The other known items (stage negotiation, start page fit, usePlaqueFit, page base styles, account code) do not touch these files.

## Completeness
I read 35 of 35 files whole. The kit's ops and hook files, Mini Games ops/lib and renovate.json were only grepped to confirm duplication claims (not part of this list).
