# Part server1

## Ledger
apps/server/dev.env | 30 | read: server1-12
apps/server/package.json | 36 | read: server1-10
apps/server/src/accountDataRoutes.test.ts | 289 | read: server1-09
apps/server/src/accountDataRoutes.ts | 160 | read: server1-01, server1-16
apps/server/src/accountRoutes.ts | 120 | read: server1-02
apps/server/src/addressKey.test.ts | 28 | read: no finding
apps/server/src/addressKey.ts | 28 | read: server1-04, server1-16
apps/server/src/addressLimit.ts | 33 | read: server1-01
apps/server/src/app.ts | 279 | read: server1-08, server1-16
apps/server/src/applause.test.ts | 136 | read: no finding
apps/server/src/applause.ts | 110 | read: no finding
apps/server/src/auth/accountFeed.ts | 135 | read: server1-02, server1-05, server1-14
apps/server/src/auth/accounts.ts | 116 | read: no finding
apps/server/src/auth/credentials.ts | 85 | read: no finding
apps/server/src/auth/erasure.ts | 83 | read: server1-02, server1-16
apps/server/src/auth/failureBrake.test.ts | 108 | read: server1-03
apps/server/src/auth/failureBrake.ts | 70 | read: server1-03, server1-06, server1-16
apps/server/src/auth/names.test.ts | 62 | read: no finding
apps/server/src/auth/names.ts | 46 | read: server1-16
apps/server/src/auth/passwords.ts | 66 | read: server1-05, server1-16
apps/server/src/auth/pending.ts | 66 | read: server1-01
apps/server/src/auth/sessions.ts | 89 | read: server1-01, server1-05
apps/server/src/auth/twoFactor.ts | 110 | read: server1-15, server1-16
apps/server/src/compose.test.ts | 46 | read: no finding
apps/server/src/config.ts | 277 | read: server1-10, server1-11, server1-16
apps/server/src/configRead.ts | 100 | read: server1-10
apps/server/src/db/accountStore.ts | 126 | read: server1-13
apps/server/src/db/box.ts | 49 | read: server1-10, server1-16
apps/server/src/db/credentialStore.ts | 80 | read: no finding
apps/server/src/db/eventStore.ts | 111 | read: server1-07
apps/server/src/db/migrations/0001_initial.sql | 62 | read: no finding
apps/server/src/db/migrations/0002_local_accounts.sql | 22 | read: no finding
apps/server/src/db/migrations/0003_pending_registrations.sql | 15 | read: no finding

## Findings

### server1-01 — Rate-limit windows and budgets are scattered magic numbers, with `MINUTE` defined four times
- Where: apps/server/src/accountDataRoutes.ts:33,117-118; addressLimit.ts:20-21,29; auth/failureBrake.ts:21-24; auth/pending.ts:15-17; auth/sessions.ts:15-16 (same pattern in localRoutes.ts:52-53,143,173-176, registerRoute.ts:54-55,164, twoFactorRoutes.ts:44,97, showRoutes.ts:113, healthRoutes.ts:39, websiteRoutes.ts:39, owned by other parts)
- Today: every route file declares its own `const MINUTE = 60_000` (accountDataRoutes, localRoutes, registerRoute, twoFactorRoutes) or writes `60_000` / `15 * 60_000` inline, and each builds its own `new RateLimiter({ limit: 10, windowMs: 15 * MINUTE })`. "10 per 15 minutes" appears in at least four routes, "5 per 15 minutes" in the deletion route, and the budgets live in code while the sign-in brake has a named exported object (`SIGN_IN_BRAKE`).
- Simpler: one small `limits.ts` with named time units and one table of budgets (name, limit, window), read by the routes; the tests that assert numbers read the same table.
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

### server1-02 — "remove the account's sessions, then tell the sockets" is written out four times
- Where: apps/server/src/accountRoutes.ts:100-103; auth/accountFeed.ts:54-55; auth/erasure.ts:76-77 (and localRoutes.ts:198, tools/adminCommands.ts:43,51)
- Today: `const ended = await sessions.removeForAccount(id); if (ended.length > 0) void ends.end(ended);` is repeated in the role change, the feed, the erasure and the password reset. adminCommands calls `removeForAccount` and never `ends.end`, so the CLI path (rights change) leaves live sockets open until they reconnect.
- Simpler: one `endSessionsOf(auth, accountId)` next to `removeForAccount` in auth/sessions.ts; all five callers use it, which also makes the CLI path consistent.
- Owner sees a difference: no (an admin changed by the command line would close the person's open sockets at once)
- Size: small
- Theme: duplicate-code

### server1-03 — failureBrake.test.ts re-tests the kit's FailureBrake; header and test narrate a replaced class
- Where: apps/server/src/auth/failureBrake.test.ts:1-7,14-83; auth/failureBrake.ts:12-16
- Today: five of six tests (lines 27-83: looks without counting, brakes at limit, window slides, forgets idle keys, refuses a new key when the map is full) exercise only `FailureBrake` from the kit, which has its own failureBrake.test.ts (C:\Users\weudl\seasonal-kit\src\server\failureBrake.test.ts). Both files also tell the history ("v0.15.0, which grew out of this file's own class: BACKLOG 49", "this repository's own class evicted the oldest key", test line 69) of a class that no longer exists here.
- Simpler: keep only the "sign-in's brake (D55)" block (lines 85-108); delete the kit's cases; cut the history sentences from both headers/comments.
- Owner sees a difference: no
- Size: small
- Theme: test-complexity

### server1-04 — addressKey.ts is a hand-written IPv6 parser for something the kit's RateLimiter asks every game for
- Where: apps/server/src/addressKey.ts:14-28 (header lines 5-10)
- Today: this game parses IPv6 text by splitting on `::` and `:`. The kit's rateLimit.ts header says "Games key by account and by IPv6 /64" but ships no key function, so each game writes its own (a grep of Bingo and Mini Games finds no `addressKey`). Edge case of the hand parser: an IPv4-mapped address written in hex (`::ffff:102:304`) is not matched by MAPPED and all such addresses land in one key `0:0:0:0::/64`; the code does not validate its input (it relies on Fastify giving a clean address).
- Simpler: for the kit: a `rateKeyOf(ip)` export beside `RateLimiter` (node:net `isIPv6`/`BlockList` based), used by all games. No workaround here.
- Owner sees a difference: no
- Size: small
- Theme: for-the-kit

### server1-05 — Account code copied from the neighbouring games and from the kit's neighbourhood
- Where: apps/server/src/auth/passwords.ts:5-47 (whole file); auth/sessions.ts:67-89 (`openSession`, `findSession`); auth/accountFeed.ts:29-135
- Today: passwords.ts says it takes "the rules of seasonal-mini-games apps/server/src/auth/password.ts" and keeps Mini Games' ten common passwords "as it is"; Bingo (apps/server/src/auth/password.ts:43) and Mini Games (auth/password.ts:40) each have `passwordProblem`. `openSession`/`findSession` also exist in Bingo (auth/sessions.ts:129, http/sessionStart.ts:25) and Mini Games (auth/sessions.ts:98, http/routes/auth.ts:200). The account-changes feed (15 s poll, page loop, `parsePage`, `applyChange`) has its own copy in Mini Games (integration/accountFeed.ts) and is wired in Bingo (http/app.ts, http/signIn.ts). The kit already holds `seasonFeed`, `SessionEnds`, `guardedFetch`, `sessionCookie`; the account feed is the same kind of part.
- Simpler: for the kit: password rules (min/max/common list + Argon2id options), the session token (random token, sha256 stored, 7 days) and the account-changes feed poller as kit parts with a store port; the game keeps only its stores and its `applyChange`.
- Owner sees a difference: no
- Size: large
- Theme: for-the-kit

### server1-06 — SignInBrake's three-key reserve is a composite that every game would need
- Where: apps/server/src/auth/failureBrake.ts:26-70
- Today: the game composes three kit `FailureBrake`s (pair, account, address) and rolls back held places by hand with `passed()` when one is braked. Mini Games uses one `FailureBrake(RATE_RULES.loginAccountIp)` and Bingo two (`loginIp`, `loginAccountIp`) for the same job in their own way.
- Simpler: for the kit: a `FailureBrake` that takes several keys in one `reserve([keys])` and rolls back itself. No workaround here.
- Owner sees a difference: no
- Size: small
- Theme: for-the-kit

### server1-07 — A failed event-log write is reported, but the log goes on and leaves a gap
- Where: apps/server/src/db/eventStore.ts:70-87 (header lines 9-10 call it intended)
- Today: `append` takes `first = next.get(showId)` in memory, then queues the INSERTs. If one INSERT fails, `.catch(onError)` swallows it and the next `append` queues rows with `seq` values that follow the lost ones. The rows after a lost row are written, so on the next start the show loads with a hole (or, for a failed multi-row batch, a half batch) and its model differs from what the players saw. `redact` (lines 95-105) has the same shape.
- Simpler: after the first failed write set the queue to "broken": later writes are skipped, `flush` rejects, `/readyz` fails and the server stops taking changes (or restarts from the log), so the log never has a hole.
- Owner sees a difference: yes, only when the database fails: the game stops visibly instead of silently losing events.
- Size: small
- Theme: security (integrity of the event log; sealed shows rely on it)

### server1-08 — app.ts builds the local-mode stores and limits in website mode too
- Where: apps/server/src/app.ts:158-173,184-196
- Today: `routes()` creates `mailer`, `signIns`, `claims`, `local` (memory credentials, memory pending, mail logger) before it knows the mode; only the `config.website === null` branch uses `local`, and only `claims` is needed in both. In website mode a second RateLimiter and in-memory stores exist for nothing, and `Stores.signInCap` is a production option that exists only for tests (lines 100-101).
- Simpler: build `local` inside the `config.website === null` branch; give the test its sign-in cap through the same place (or a test-only wrapper), leaving `Stores` the real stores.
- Owner sees a difference: no
- Size: small
- Theme: patch-on-patch

### server1-09 — accountDataRoutes.test.ts repeats helpers and is grouped by history
- Where: apps/server/src/accountDataRoutes.test.ts:54-64,160-172,185-246
- Today: the set-cookie extraction `(Array.isArray(raw) ? raw[0] : raw)?.split(';')[0] ?? ''` appears three times (lines 61-62, 171-172, 200-201); "make this account an admin" appears twice (161-165, 190-193); one `describe` is titled "what the security pass 6 found" (line 185) and mixes the queue test, the cache header and the start-up repair, which belong to deleting and exporting.
- Simpler: one `signInCookie(h, form)` and one `makeAdmin(stores, id)` helper (the harness in testing/ probably has the first); move the three tests into the delete/export groups.
- Owner sees a difference: no
- Size: small
- Theme: test-complexity

### server1-10 — Two version numbers, two key checks, two hex regexes
- Where: apps/server/package.json:3 and config.ts:90-91; db/box.ts:22-25 and configRead.ts:66-72; config.ts:129-148
- Today: `apps/server/package.json` has `"version": "1.3.0"` but config.ts reads the root package.json (also 1.3.0) for the build badge, so the server's own number is never read and has to be bumped by hand with the root. `dataKey()` in box.ts and `EnvReader.hexKey` in configRead.ts each test `/^[0-9a-f]{64}$/i`. config.ts re-implements "the kit refuses a key of one repeated byte" for SC_RECOVERY_KEY (line 147) as its own regex and note.
- Simpler: drop `version` from apps/server/package.json (or read it, not the root's); `dataKey` takes the already checked key from config; the repeated-byte test is one function used for both keys (see server1-11).
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### server1-11 — SC_DATA_KEY accepts an all-zero or repeated-byte key in production
- Where: apps/server/src/config.ts:121-127,147; db/box.ts:22-25
- Today: only SC_RECOVERY_KEY is checked for "one repeated byte" (config.ts:147) and for "not SC_DATA_KEY" (line 144). SC_DATA_KEY only has to be 64 hex digits, so the development key in dev.env (64 zeros, dev.env:20) is accepted by a production start, and sealed shows and TOTP secrets would be encrypted with a public key.
- Simpler: apply the same repeated-byte refusal to SC_DATA_KEY when `production` (one shared check, see server1-10). Optionally refuse the exact dev.env value anywhere but NODE_ENV=development.
- Owner sees a difference: no (a misconfigured server refuses to start with a clear message)
- Size: small
- Theme: security

### server1-12 — dev.env commits development-only secrets that look like real ones
- Where: apps/server/dev.env:17,20,24,30
- Today: a database URL with a password, a zero data key, a recovery key ending in 01 and a fixed cookie secret are committed. They are marked development-only and the database port is 127.0.0.1, so nothing leaks today; the risk is only a copy of dev.env onto a shared host (see server1-11, which lets the zero data key pass in production).
- Simpler: no change needed beyond server1-11; optionally `pnpm dev` generates the keys into an ignored file at first start so no key is committed.
- Owner sees a difference: no
- Size: small
- Theme: security (informational)

### server1-13 — accountStore.ts header lists migrations out of order and names only some
- Where: apps/server/src/db/accountStore.ts:5-7
- Today: "the tables of migration 0001 (a website member's steps: 0004, figure: 0006)" was patched into an over-long line as columns arrived: migration 0001 (read here, 0001_initial.sql:17) creates a `badges` column while the code reads `steps`, so the header's migration numbers are the only link between code and schema, and they must be edited with every new column.
- Simpler: header says "the accounts and sessions tables (db/migrations)"; no migration numbers in code comments.
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

### server1-14 — accountFeed.ts: the allowed kinds are written twice
- Where: apps/server/src/auth/accountFeed.ts:30,34
- Today: `KINDS = new Set(['deleted','locked','unlocked','rights'])` and the union `'deleted' | 'locked' | 'unlocked' | 'rights'` list the same four words; a fifth kind would have to be added in both places and `parsePage` would drop it silently if only the type were changed. `String(...)` and an `as` cast hide the type mismatch.
- Simpler: `const KINDS = ['deleted', ...] as const; type Kind = (typeof KINDS)[number]` and `KINDS.includes`. (If the feed moves to the kit, see server1-05, this goes with it.)
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### server1-15 — The legacy (plain SHA-256) recovery-code lookup stays
- Where: apps/server/src/auth/twoFactor.ts:8-9,34-36,61; db/stores.test.ts:248 (other part)
- Today: `recoveryLookups(...)` always returns both the keyed hash and the pre-K20 plain hash, and the port, the memory store and the DB store accept a list of hashes for that. If no code was ever stored without the key on any live server, this second lookup is a path that is never taken (and a plain SHA-256 of a ten-code space is weaker than the keyed hash).
- Simpler: once the owner confirms no pre-key code exists on the live database, ask the kit for a keyed-only lookup, and make `useRecovery` take one hash.
- Owner sees a difference: no
- Size: small
- Theme: dead-code

### server1-16 — Comments narrate "security pass N, finding M" and piece/chain numbers instead of the rule
- Where: apps/server/src/addressKey.ts:9; accountDataRoutes.ts:101,125; auth/erasure.ts:56; auth/names.ts:6-7,22; auth/passwords.ts:7-8; auth/twoFactor.ts:30; app.ts:224,148; db/box.ts:10; db/migrations/0001_initial.sql:5, 0002:4, 0003:4; config.ts:167; auth/failureBrake.ts:13-16
- Today: many comments cite a numbered pass, finding, "piece 6 of SC-N2" or "night chain" that exists only in older docs. A reader gets a pointer to history, not the reason.
- Simpler: keep the reason in one sentence; keep the D-number where a decision governs; drop the pass/finding/piece numbers. (Published migrations should not be edited; leave 0001-0003 as they are.)
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

## Confirmed/corrected known items
- "Account code duplicated with Bingo and Mini Games": confirmed at the code: auth/passwords.ts (its header says it copies Mini Games' rules and list), auth/sessions.ts:67-89 (`openSession`/`findSession`), auth/accountFeed.ts (Mini Games integration/accountFeed.ts is the same poller), auth/failureBrake.ts (brake composed by hand). See server1-05, server1-06.
- "ops 15 files next to the kit's ops", chat/call strip, fit and base styles: not touching this part.

## Completeness
I read 33 of 33 files whole. Claims about files outside this part (localRoutes.ts, registerRoute.ts, adminCommands.ts, healthRoutes.ts, open.ts, the neighbour games and the kit) rest on grep lines only, not on reading those files whole; those parts' readers should confirm them.
