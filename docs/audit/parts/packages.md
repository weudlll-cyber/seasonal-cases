# Part packages

## Ledger
packages/application/package.json | 17 | read: no finding
packages/application/src/eventLog.test.ts | 103 | read: no finding
packages/application/src/eventLog.ts | 91 | read: packages-01
packages/application/src/index.ts | 17 | read: packages-12
packages/application/src/ports.ts | 40 | read: no finding
packages/application/src/season.ts | 30 | read: no finding
packages/application/src/shows.test.ts | 208 | read: no finding
packages/application/src/shows.ts | 203 | read: packages-02
packages/application/tsconfig.json | 13 | read: no finding
packages/contracts/package.json | 16 | read: no finding
packages/contracts/src/accounts.ts | 150 | read: packages-03, packages-04
packages/contracts/src/api.ts | 72 | read: packages-05
packages/contracts/src/artifact.test.ts | 59 | read: no finding
packages/contracts/src/artifact.ts | 92 | read: packages-06
packages/contracts/src/index.ts | 16 | read: no finding
packages/contracts/src/settings.test.ts | 20 | read: no finding
packages/contracts/src/settings.ts | 167 | read: packages-07, packages-05
packages/contracts/src/show.test.ts | 44 | read: no finding
packages/contracts/src/show.ts | 48 | read: packages-02, packages-08
packages/contracts/src/socket.ts | 63 | read: no finding
packages/contracts/src/view.ts | 179 | read: no finding
packages/contracts/tsconfig.json | 12 | read: no finding
packages/domain/package.json | 16 | read: no finding
packages/domain/src/commands.ts | 145 | read: packages-09
packages/domain/src/events.ts | 79 | read: packages-10
packages/domain/src/index.ts | 28 | read: packages-12
packages/domain/src/live.ts | 98 | read: packages-09, packages-13
packages/domain/src/model.ts | 162 | read: packages-10
packages/domain/src/projection.test.ts | 240 | read: no finding
packages/domain/src/projection.ts | 253 | read: packages-14
packages/domain/src/random.test.ts | 39 | read: no finding
packages/domain/src/random.ts | 61 | read: no finding
packages/domain/src/redact.test.ts | 95 | read: no finding
packages/domain/src/redact.ts | 44 | read: packages-15
packages/domain/src/registration.test.ts | 122 | read: packages-16
packages/domain/src/registration.ts | 113 | read: no finding
packages/domain/src/sealing.test.ts | 65 | read: no finding
packages/domain/src/sealing.ts | 71 | read: no finding
packages/domain/src/settings.ts | 20 | read: packages-17
packages/domain/src/setup.test.ts | 108 | read: no finding
packages/domain/src/setup.ts | 100 | read: packages-18
packages/domain/src/show.test.ts | 202 | read: no finding
packages/domain/src/testing/fixtures.ts | 66 | read: no finding
packages/domain/src/unclaimed.test.ts | 77 | read: no finding
packages/domain/tsconfig.json | 15 | read: no finding
packages/ui/package.json | 22 | read: packages-19
packages/ui/src/format.test.ts | 20 | read: no finding
packages/ui/src/format.ts | 30 | read: no finding
packages/ui/src/index.ts | 10 | read: no finding
packages/ui/src/kit.test.ts | 67 | read: packages-19
packages/ui/src/nextFrame.ts | 25 | read: no finding
packages/ui/tsconfig.json | 16 | read: no finding
packages/ui/vitest.config.ts | 18 | read: packages-19
tools/bundleCheck.test.ts | 45 | read: no finding
tools/bundleCheck.ts | 74 | read: no finding
tools/command-guard.test.ts | 222 | read: packages-20
tools/kitPins.test.ts | 51 | read: packages-21
tools/kitVersion.ts | 80 | read: packages-22
tools/kitVersionParse.test.ts | 120 | read: packages-22
tools/kitVersionParse.ts | 107 | read: packages-21, packages-22
tools/reviewPictures.test.ts | 54 | read: packages-23
tools/reviewPictures.ts | 117 | read: packages-21, packages-23
tools/reviewPicturesArgs.ts | 139 | read: packages-23
tools/vitest.config.ts | 15 | read: no finding

## Findings
### packages-01 — JSON-lines store: redact rewrites a log in place, line formatting written twice
- Where: packages/application/src/eventLog.ts:76-89 (append 77-79, redact 84-87)
- Today: `redact` overwrites each changed `<show>.jsonl` with `writeFileSync`, which truncates the file first. A crash or a full disk between truncate and the end of the write loses the whole show's log, the one thing the file is the source of truth for (D17). The same `events.map(JSON.stringify + "\n").join('')` line formatting is written in `append` and in `redact`. `load` also casts each parsed line `as ShowEvent` with no check.
- Simpler: one `toLines(events)` helper for both; write the redacted text to a temp file in the same folder and `renameSync` it over the old one (the same size of code, no half-written log). Optionally parse lines through a schema. (The production store is the database store, apps/server/src/db/eventStore.ts, so this file is the dev/test store: low risk, small fix.)
- Owner sees a difference: no
- Size: small
- Theme: security

### packages-02 — Two different things named `Step`
- Where: packages/contracts/src/show.ts:36-43 (`Step` = website member's ladder step) and packages/application/src/shows.ts:57 (`type Step = DirectionStep`)
- Today: `@sc/contracts` exports `Step` (the kit-style website step with ladder/name/icon) and `DirectionStep` (open/owner/return) and `RevealStep`. shows.ts then defines a private alias `type Step = DirectionStep` used once (line 71 `step(...)`). In projection.ts `Step` means the website step, in shows.ts it means the direction step. Three step vocabularies, one bare name with two meanings.
- Simpler: drop the alias in shows.ts and use `DirectionStep` directly; rename the contract `Step` to `MemberStep` (or `WebsiteStep`).
- Owner sees a difference: no
- Size: small
- Theme: other

### packages-03 — Password rule written twice: constants and the sentences
- Where: packages/contracts/src/accounts.ts:17-31
- Today: `PASSWORD_LIMIT = 128` is a constant, but `PASSWORD_TEXT.tooLong` repeats "128" and `tooShort` repeats "12" as literals; `NAME_TEXT` repeats "3 to 32" while `NAME_MAX = 32` lives in api.ts:12. The minimum 12 exists nowhere as a constant in contracts (it is in apps/server/src/auth). The rule is therefore in three places (contracts text, server check, api.ts constant) and can drift.
- Simpler: export `PASSWORD_MIN`/`NAME_MIN` beside `PASSWORD_LIMIT`/`NAME_MAX` and build the sentences from them.
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

### packages-04 — Account shapes and texts copied across the three games
- Where: packages/contracts/src/accounts.ts:20-31 (PASSWORD_TEXT, NAME_TEXT, "Mini Games' wording" comment line 23), 33-96 (register, sign-in, two-factor, recovery, forgot/reset shapes)
- Today: The comment says the sentences are Mini Games' wording. Confirmed at the neighbours: seasonal-mini-games apps/web/src/account/accountText.ts and apps/server/src/auth/password.ts, and seasonal-bingo-royale apps/web/src/account/accountText.ts and apps/server/src/auth/password.ts carry the same password problems, texts and tests. Three copies of the same account contract.
- Simpler: for the kit (one account contract: shapes, password rule, sentences, two-factor request shapes) and adopt it here; no local workaround.
- Owner sees a difference: no
- Size: large
- Theme: for-the-kit

### packages-05 — Two limits named NAME_MAX, and the catalogue repeats the schema's limits
- Where: packages/contracts/src/api.ts:12-16 (`NAME_MAX = 32` = player name; `SHOW_NAME_MAX = 40`); packages/contracts/src/settings.ts:28 (`NAME_MAX = 40` = artifact name), 100-167 (`SETTINGS_CATALOGUE` min/max)
- Today: three "name max" constants (32 player, 40 show, 40 artifact), two of them both called `NAME_MAX` in different files of one package (one exported, one local). In settings.ts the catalogue lists limits for volume (0..100, lines 158-159) and defaultWinners (min 1, line 111) as literals that the schema (lines 39, 57) states again; ranges for travel/open/auto/cases are shared constants, these two are not.
- Simpler: give the artifact name limit its own name (`ARTIFACT_NAME_MAX`), and define `VOLUME_RANGE` and `WINNERS_MIN` once like the other ranges; the catalogue then spreads them.
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

### packages-06 — Default image order depends on a magic slice
- Where: packages/contracts/src/artifact.ts:21-45
- Today: `PRIZE_IMAGES = ARTIFACT_IMAGES.slice(0, 8)`: the "first eight are the prize images, the rest are for leaf/snowflake/moon/bell" rule is encoded only by the order of the array and the literal 8; adding an image at the front or reordering silently changes every default. The comment at line 19 points at apps/web/src/stage/artifactImages.ts (exists, confirmed) and says the two "stay in step" by hand.
- Simpler: two named lists (`PRIZE_IMAGES` and `EXTRA_IMAGES`), `ARTIFACT_IMAGES = [...PRIZE_IMAGES, ...EXTRA_IMAGES]`; the web drawings keyed by `ArtifactImage` already fail to compile when a name is missing.
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

### packages-07 — Stale/narrative comments in the settings catalogue
- Where: packages/contracts/src/settings.ts:6-11, 18-24, 72-73
- Today: the file header records history ("with the stage's sound volume since SC-N3", "Rank source and chronicle length wait for the owner's word") and the cases-limit comment (lines 18-23) holds a measuring log (36 vs 44, SC-N39 piece 5, "design F", 846 x 242, 900 x 800). `CHRONICLE_LENGTH` is not in this file (it is view.ts:104, a constant not a setting), so the header sentence does not say where it is. Line 72-73 says defaults are "the owner's examples in the proposed order (proposals, §14)" and "motion of night chain SC-N2 piece 2 (proposals, HANDOVER)": pointers to documents that are history now. The same limit story is repeated in packages/domain/src/setup.ts:19-20 (D114, D120, D126).
- Simpler: keep one sentence per constant ("largest N the stage shows whole, D126") and leave the measurements to the decision file.
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

### packages-08 — Wire copy of the kit's `Step` shape
- Where: packages/contracts/src/show.ts:36-43
- Today: `StepSchema` re-states the kit's `Step` (kit src/stepShape.ts: ladder, name, icon; MAX_STEPS three) as a zod object; the comment admits it ("as the kit's `Step` has it"). The shape is copied, and the "at most three" rule is not carried (arrays are unbounded in view.ts/api.ts).
- Simpler: for the kit: ship the zod schema (or a validator) next to the `Step` type so games parse the same shape; until then nothing to do here.
- Owner sees a difference: no
- Size: small
- Theme: for-the-kit

### packages-09 — Case-number range check written twice
- Where: packages/domain/src/commands.ts:108-110 and packages/domain/src/live.ts:50-52
- Today: `!Number.isInteger(n) || n < 1 || n > model.caseCount` -> 'there is no such case' appears in `claim` and in `decideSelect`. live.ts also hosts the generic `Decision`/`accept`/`refuse` helpers that commands.ts, setup callers and the application import, so "live" holds the shared decision vocabulary.
- Simpler: one `caseProblem(model, n)` helper; move `Decision`/`accept`/`refuse` to a small `decision.ts`.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### packages-10 — Backward-compat shims for old logs, with stale references
- Where: packages/domain/src/model.ts:77-78, 93-103; packages/domain/src/events.ts:36-41; packages/domain/src/show.test.ts:150-160
- Today: (a) `stepped` ignores a step that is not in `DIRECTION_STEPS` ("logs older than concept v1.1"), though the event type is `DirectionStep` so the check is unreachable for typed code and only exists for a hand-cast event in a test. (b) `created` merges `DEFAULT_SETTINGS.presentation` under the event's presentation for "shows from before piece 8" / "the volume since SC-N3". (c) events.ts comments name "piece 8" and D137 as the reason fields are optional. Whether any stored log still needs (a) or (b) is not stated anywhere I can read in the repo; if the production database was started after these changes the shims are dead.
- Simpler: ask the owner/ops whether logs older than v1.1 / SC-N3 exist; if not, remove the filter, the merge and the test, and make `presentation`/`name` required in the event. If they do exist, keep them and say so in one line instead of "piece 8".
- Owner sees a difference: no
- Size: small
- Theme: patch-on-patch

### packages-11 — (reserved, merged into packages-12)
- See packages-12.

### packages-12 — Exported but unused API surface
- Where: packages/domain/src/index.ts:11,26-28; packages/application/src/index.ts:16
- Today: grep across the repo finds no user outside the packages (and, for canonicalJson/commitmentOf, only the domain's own test) of: `CASE_LIMITS`, `ShowEventType`, `PrizeArtifactSetting`, `canonicalJson`, `commitmentOf` (domain index); `redactLogs` is used by apps/server/src/db/eventStore.ts so that one is fine. `TwoFactorSetupSchema` etc. are used server/web side and were not checked here.
- Simpler: drop the five names from index.ts (tests import from the module files directly); `CASE_LIMITS` can become module-private in setup.ts.
- Owner sees a difference: no
- Size: small
- Theme: dead-code

### packages-13 — takeOver duplicates the holder check by hand
- Where: packages/domain/src/live.ts:82-86 vs 35-39
- Today: `decideTakeOver` re-states `state !== 'live'` and the "already hold" refusal instead of using `directionProblem`; the message "you already hold the direction" exists in handOver (line 73) and takeOver (line 84).
- Simpler: share the state check and the message through one small helper. Marginal: the rule differs (anyone may take over), so keep it only if it gets no longer.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### packages-14 — Projection: small repeated lookups and a roundabout season narrowing
- Where: packages/domain/src/projection.ts:131-138 (`ownerOf` called twice per found prize), 213 (`SEASONS.find((s) => s === model.blank.season) ?? null`), 143 (`allPrizesFound` seals-looks-up every opened case)
- Today: `season` is derived by searching a list to narrow `ArtifactSeason` to `Season`; `foundPrize` computes the owner twice; `allPrizesFound` calls `sealedArtifact` (a linear `find`) per opened case, per view, per viewer. All correct, small waste, and three idioms for "narrow / look up once".
- Simpler: take `const owner = ownerOf(...)` once; store the show's `season` on the model at creation (it is known there: `decideCreate` gets `season`) instead of re-deriving it from the blank artifact.
- Owner sees a difference: no
- Size: small
- Theme: patch-on-patch

### packages-15 — redact.ts: three identical branches
- Where: packages/domain/src/redact.ts:21-36
- Today: `created`, `started` and `tookOver` all do `by = renamed(event.by...); by === event.by ? event : {...event, by}`; `claimed` and `handedOver` do the same on `player` / `to`.
- Simpler: one generic `with(event, key, actor)` or a table `{created:'by', started:'by', tookOver:'by', claimed:'player', handedOver:'to'}`; about 15 lines shorter. Adding an event that names an actor still needs a manual entry either way (the type check does not force it).
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### packages-16 — Fuzz test uses unseeded Math.random
- Where: packages/domain/src/registration.test.ts:104-121
- Today: the "200 random claim sets" test draws from `Math.random`, so a red run cannot be repeated, while the same package has `seededRandom` for exactly this and CLAUDE.md bans `Math.random` outside tests only because runs must be reproducible. The rule against `Math.random` is kept to the letter (it is a test), not the reason.
- Simpler: use `seededRandom('fuzz-...')`'s `int()` for every draw, print the seed on failure.
- Owner sees a difference: no
- Size: small
- Theme: test-complexity

### packages-17 — Domain `settings.ts` is a re-export alias of the contracts defaults
- Where: packages/domain/src/settings.ts:11-20
- Today: `DEFAULT_SETTINGS: ShowSettings = CATALOGUE_DEFAULTS` renames contracts' `DEFAULT_SETTINGS` and narrows its type with a `Pick`; the domain index re-exports it under the same name, so two `DEFAULT_SETTINGS` (a full `Settings` and a `ShowSettings`) exist in one import graph. `PrizeArtifactSetting` (line 17) is unused (see packages-12). Header comment says "(proposals, CONCEPT §14)".
- Simpler: import `DEFAULT_SETTINGS` and the `ShowSettings` type from contracts where needed; delete the file (or keep only `ShowSettings`).
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### packages-18 — Case limits restated in comment, constants and tests
- Where: packages/domain/src/setup.ts:19-25; packages/domain/src/setup.test.ts:15-20
- Today: `CASE_LIMITS` copies `CASES_RANGE.min/max` into a second object and adds `minWinners: 1` (contracts settings.ts:57 has the same `1` literally); the comment above restates "2 <= N <= 36" and a D-number list; the tests hard-code 36/37 instead of reading the constant, so a change of the limit means touching four places (the contract comment says "the setup's limit and the setup form follow this one number").
- Simpler: use `CASES_RANGE` directly in `setupProblem`, export `WINNERS_MIN` from contracts; tests read `CASES_RANGE.max`.
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

### packages-19 — The UI package's kit test is an adoption test, against D180
- Where: packages/ui/src/kit.test.ts:1-67; packages/ui/vitest.config.ts:11-17; packages/ui/package.json:17-21 (jsdom, vite devDependencies); CLAUDE.md "an adoption has no test of its own (D180)"
- Today: D180 and CLAUDE.md say a kit adoption has no test of its own and CI is the check. kit.test.ts is exactly such a test: it imports every kit entry, asserts kit values (`CALL_SLOT.height` 190, `lowHeight` 100, `clockText(65_000)`, CSS strings like `--sk-color-spring`, 'Luxora Grotesk'), so a kit release that changes any of them turns Cases red here. It also forces the package's only jsdom environment, the `css: { include }` workaround for `?raw`, and the `jsdom`/`vite` devDependencies (format.test.ts needs none of it). Its comment says "the low strip is 100 px since kit v0.41.0": a kit fact copied into a test.
- Simpler: delete kit.test.ts; with it go vitest.config.ts (default node environment), jsdom, and probably `vite` from this package. The kit's own tests and CI of the web app already import every entry.
- Owner sees a difference: no
- Size: small
- Theme: test-complexity

### packages-20 — The command guard is a diverged copy (four of them)
- Where: tools/command-guard.test.ts:1-222 (tests .claude/hooks/command-guard.mjs, whose header says "kit v0.53.0")
- Today: Cases carries its own hook (command-guard.mjs + gitRules.mjs + names.mjs + readRules.mjs); the kit has `.claude/hooks/command-guard.mjs`, `readOnly.mjs`, `shell-scan.mjs`; seasonal-bingo-royale has command-guard.mjs + command-scan.mjs; seasonal-mini-games has command-guard.mjs. Different file splits, one job (one command per call, read-only chains, no force push/worktree/rewrite), each with its own 220-line style test in this repo.
- Simpler: for the kit (ship the hook and its test as a copyable or installable part); no local workaround.
- Owner sees a difference: no
- Size: medium
- Theme: for-the-kit

### packages-21 — The four package.json paths and the kit-pin pattern, written three times
- Where: tools/kitPins.test.ts:18-25; tools/reviewPictures.ts:24-30; tools/kitVersionParse.ts:38-47
- Today: `PACKAGE_FILES` (kitPins.test.ts) and `PACKAGES` (reviewPictures.ts) are the same four paths, and the kit-pin regex exists as `PACKAGE_PIN`, `KIT_SPEC` and the inline one in `pinnedTag`. Also reviewPictures.ts:25-27 order differs from the test's. A fifth package.json naming the kit needs three edits; kitPins.test.ts skips a package that does not name the kit silently (line 38).
- Simpler: one `tools/kitPin.ts` with the file list and the pattern, imported by all three (the pure reading `pinnedTag` already lives in kitVersionParse.ts).
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### packages-22 — Two mechanisms for "is the kit behind": Renovate and the kit-version watch
- Where: tools/kitVersion.ts:1-80, tools/kitVersionParse.ts:1-107, tools/kitVersionParse.test.ts:1-120 (307 lines); tools/kitPins.test.ts:7-9 names Renovate's regex manager (renovate.json)
- Today: the kit pin is already kept current by Renovate's pull requests (kitPins.test.ts header: "Renovate's regex manager keeps the workflow pins current beside the package pin"), while `pnpm kit:check` and a CI step list the kit's tags with `git ls-remote`, count releases behind, print CHANGELOG headings from a local clone and add a CI warning (D41). D180 says adoption is the Renovate PR or a bump of pins. Both say "the kit has a newer tag" and nothing acts on the number.
- Simpler: if the CI annotation is not wanted any more, remove kitVersion.ts, kitVersionParse.ts and its test and the package script and CI step; if it is wanted, drop Renovate's role for the kit pin. Needs the owner's word which one.
- Owner sees a difference: yes (the "kit: ... N releases behind" CI summary/warning disappears, or the Renovate kit PRs do)
- Size: medium
- Theme: two-mechanisms

### packages-23 — Review-pictures command mirrors three e2e lists as copies held by tests
- Where: tools/reviewPicturesArgs.ts:19-41, 133-139; tools/reviewPictures.test.ts:16-31; e2e/ports.ts:13-24; e2e/windows.ts:37-40
- Today: `SCREENS` (18 names) is a copy of the names in e2e/ownerScreens.spec.ts, kept equal by a test that reads the spec source with a regex (`/(?:shoot|loading)\(.*?, '...'\);/`); `WINDOW_NAMES` copies `OWNER_WINDOWS`, kept equal by `toContain('named(1280, 630, 1.5), ...')` on the source text of e2e/windows.ts; `portsOf` copies the four port distances (-1500, -1490, +5) and the 2000..60000 range check of e2e/ports.ts, with a comment saying "the same numbers here". Four independent copies, each guarded by text matching or by a comment.
- Simpler: export the three from e2e (screens list from the spec's own module, windows and port arithmetic from ports.ts/windows.ts as pure functions without the env read) and import them in the tools; the two source-text tests then go.
- Owner sees a difference: no
- Size: medium
- Theme: duplicate-code

## Confirmed/corrected known items
- "Account code duplicated with Bingo and Mini Games": confirmed for the contract and texts, packages/contracts/src/accounts.ts:20-31 (the file itself says "Mini Games' wording"); the same password.ts/accountText.ts files exist in both neighbours (see packages-04).
- "ops 15 files next to the kit's ops", "usePlaqueFit", "chatRoom", "PHONE_EXTRAS", "shell.css" and "page base styles": not touched by the files of this part.

## Completeness
I read 64 of 64 files whole (the list has 64 lines; every file was read top to bottom in one page). packages-11 is intentionally empty (merged into packages-12); finding count: 22 real findings (packages-01 to -10, -12 to -23).
Finding sizes: small 18, medium 3 (packages-20, -22, -23), large 1 (packages-04).
