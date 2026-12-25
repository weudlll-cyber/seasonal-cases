# Part server2

## Ledger
apps/server/src/db/migrations/0004_account_steps.sql | 7 | read: no finding
apps/server/src/db/migrations/0005_drop_account_badges.sql | 6 | read: no finding
apps/server/src/db/migrations/0006_account_figure.sql | 7 | read: no finding
apps/server/src/db/migrator.ts | 84 | read: no finding
apps/server/src/db/open.ts | 88 | read: server2-01
apps/server/src/db/pendingStore.ts | 68 | read: server2-01
apps/server/src/db/pool.ts | 50 | read: server2-13
apps/server/src/db/roles.test.ts | 81 | read: no finding
apps/server/src/db/roles.ts | 29 | read: no finding
apps/server/src/db/state.ts | 48 | read: no finding
apps/server/src/db/stores.test.ts | 334 | read: no finding
apps/server/src/db/testing.ts | 29 | read: server2-10
apps/server/src/db/twoFactorStore.ts | 119 | read: server2-02, server2-03
apps/server/src/demoShow.test.ts | 92 | read: no finding
apps/server/src/demoShow.ts | 182 | read: no finding
apps/server/src/devRoutes.ts | 81 | read: server2-05, server2-06
apps/server/src/directionHandlers.ts | 127 | read: server2-04
apps/server/src/healthRoutes.ts | 50 | read: no finding
apps/server/src/http.ts | 93 | read: no finding
apps/server/src/index.ts | 15 | read: no finding
apps/server/src/localRoutes.test.ts | 220 | read: no finding
apps/server/src/localRoutes.ts | 217 | read: server2-07, server2-08, server2-11
apps/server/src/mail.ts | 53 | read: server2-12
apps/server/src/main.ts | 80 | read: no finding
apps/server/src/memberSummaryRoutes.test.ts | 126 | read: no finding
apps/server/src/memberSummaryRoutes.ts | 82 | read: no finding
apps/server/src/openRoundsRoutes.test.ts | 89 | read: no finding
apps/server/src/openRoundsRoutes.ts | 74 | read: server2-09, server2-14
apps/server/src/organiserRoutes.ts | 51 | read: no finding
apps/server/src/production.test.ts | 202 | read: server2-15
apps/server/src/realtime.test.ts | 214 | read: no finding
apps/server/src/realtime.ts | 229 | read: server2-16, server2-17

## Findings
### server2-01 — Expired registrations are purged in two places
- Where: apps/server/src/db/open.ts:55-61 (line 60); apps/server/src/db/pendingStore.ts:61-63; caller apps/server/src/registerRoute.ts:104
- Today: `cleanUp` in open.ts runs its own `DELETE FROM pending_registrations WHERE expires_at <= now()` at every start, while the PendingStore port already has `purge(now)` (the same statement), which registerRoute.ts calls on each registration. The open.ts header (lines 6-7) also lists only "expired sessions and spent reset links", not registrations.
- Simpler: drop the start-up delete of registrations from `cleanUp` (every registration purges anyway, and `byEmail`/`take` already ignore expired rows), or call `stores.pending.purge`. One statement, one place.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### server2-02 — Recovery-code insert loop copied
- Where: apps/server/src/db/twoFactorStore.ts:37-43 and :56-62
- Today: `enableOnce` and `replaceCodes` both do "DELETE FROM recovery_codes WHERE account_id" then the same per-hash INSERT loop.
- Simpler: one `writeCodes(client, accountId, hashes)` helper (or one multi-row insert using unnest) used by both.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### server2-03 — Recovery codes deleted by hand next to ON DELETE CASCADE
- Where: apps/server/src/db/twoFactorStore.ts:104-108
- Today: `remove` deletes the recovery rows explicitly and says "ON DELETE CASCADE is on the account; both explicit". The cascade is on the account, not on `two_factor`, so the explicit delete is needed, but the comment describes two mechanisms for one job and the two statements are not in one transaction (a failure between them leaves codes without a secret, harmless but untidy). Header line 7 is also one over-long line.
- Simpler: do the two deletes in one `inTransaction` (the file already uses it) or make `recovery_codes` cascade from `two_factor` in a migration and delete one row; reword the comment.
- Owner sees a difference: no
- Size: small
- Theme: two-mechanisms

### server2-04 — Six near-identical socket handlers
- Where: apps/server/src/directionHandlers.ts:61-88 and :107-114
- Today: select, step, begin, end, takeOver each repeat `socket.on(event, (request, ack) => guard(ack, (m) => { const p = Schema.safeParse(request); return p.success ? ackOf(...) : refused('...') }))`; handOver is the same with one more step.
- Simpler: one helper `on(event, schema, badRequest, act)` that does the guard, parse and ack; each handler becomes one line. Roughly 30 lines fewer, the file's three groups (reveal/move/guard) collapse.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### server2-05 — Quick Test body destructured and put back together
- Where: apps/server/src/devRoutes.ts:58-59
- Today: `const { seed, ...setup } = parseBody(...); shows.quickTest({ ...setup, seed }, me)` rebuilds the object it just took apart.
- Simpler: `shows.quickTest(parseBody(QuickTestRequestSchema, request.body), me)`.
- Owner sees a difference: no
- Size: small
- Theme: dead-code

### server2-06 — Dev sign-in reads every account to find one
- Where: apps/server/src/devRoutes.ts:38-40
- Today: `(await auth.accounts.all()).find(kind dev, not deleted, same name and role)` on each development sign-in; `all()` is a full table read (also used by accountRoutes, accountDataRoutes, erasure).
- Simpler: a store lookup by (kind, name, role), or keep the dev account id deterministic (hash of name and role) so no search is needed. Development only, so low value.
- Owner sees a difference: no
- Size: small
- Theme: other

### server2-07 — The login's "@" test is made twice
- Where: apps/server/src/localRoutes.ts:149-152
- Today: `login.includes('@')` decides the key form on line 149 and the lookup on line 150.
- Simpler: one `const byEmail = login.includes('@')` (or a small `lookup(login)` returning key and credential).
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### server2-08 — Rate-limit numbers sit inline; header wording differs from the code
- Where: apps/server/src/localRoutes.ts:143, 173-176; header :11-20; healthRoutes.ts:39
- Today: four limiters (10 per 15 min for codes, 5 per hour forgot, 3 per hour per recipient, 10 per 15 min reset) carry bare numbers, plus 60/min in healthRoutes.ts and 20 a minute in addressLimit; the header says "3 mails an hour per address", but `perRecipient` is keyed by the e-mail (`emailKey(email)`, line 184), while "address" elsewhere in the same header means the client IP. Only the comment at line 175 points to a "security pass 3, finding 5" document.
- Simpler: one named `LIMITS` table (limit, window, why) for the sign-in/forgot/reset limiters; reword the header to "per recipient e-mail".
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

### server2-09 — Header cites kit version v0.11.0 while the pin is v0.67.6
- Where: apps/server/src/openRoundsRoutes.ts:11
- Today: "The kit's `openRoundsPage` (v0.11.0) builds the page"; package.json pins v0.67.6. The version tells when the function appeared, not what runs; it will rot with every kit bump (CLAUDE.md says docs change with the code).
- Simpler: drop the version number from the comment.
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

### server2-10 — Development database password written into a test helper
- Where: apps/server/src/db/testing.ts:15
- Today: `DEV_DATABASE = 'postgres://sc:change-me-dev-only@127.0.0.1:5570/sc'` is the fallback when SC_TEST_DATABASE_URL is unset. It is a placeholder for the local dev container (ops/compose.dev.yml, bound to 127.0.0.1), not a real secret, but a literal credential in source is one a scanner will report, and the tests then run against the development database (in a schema of their own).
- Simpler: build the URL from the compose file's variables, or refuse to run without SC_TEST_DATABASE_URL (the dev script exports it); at least say in the comment that the value is the compose placeholder.
- Owner sees a difference: no
- Size: small
- Theme: security

### server2-11 — Two-factor code tries are limited per account only
- Where: apps/server/src/localRoutes.ts:143, 100-111
- Today: after the password check passes, code tries are limited to 10 per 15 min per account (`perAccount`), not per address, and a wrong code does not count on the sign-in brake. Someone who knows an admin's password can use up the account's ten tries and lock the real admin out of the second step for 15 minutes; guessing the code itself is bounded (10 tries per 15 min over a 6-digit code).
- Simpler: count a wrong code on the `SignInBrake` per address as well as per account, or key the limiter by account and address, so one address cannot block everyone; if this is accepted, note it in the header.
- Owner sees a difference: no
- Size: small
- Theme: security

### server2-12 — Outgoing SMTP is plain, without TLS or login
- Where: apps/server/src/mail.ts:29-35
- Today: `secure: false`, no auth, host and port from SC_SMTP_HOST/SC_SMTP_PORT. The only mail is the reset/registration link (the link carries the token in the URL fragment of the text). Fine for a local relay (the comment says so, BACKLOG 11), but a remote relay set by mistake would send the link in the clear.
- Simpler: when the host is not loopback, require TLS (`requireTLS: true`) or refuse at start in config.ts; keeps the "local relay only" statement true in code.
- Owner sees a difference: no
- Size: small
- Theme: security

### server2-13 — Rollback error can hide the real error
- Where: apps/server/src/db/pool.ts:44-46
- Today: the catch block awaits `client.query('ROLLBACK')` without a guard; if the connection is broken, the rollback itself throws and replaces the original error; the client is then released as healthy.
- Simpler: `await client.query('ROLLBACK').catch(() => undefined)` and pass the error to `release(error)` when the rollback failed.
- Owner sees a difference: no
- Size: small
- Theme: other

### server2-14 — Public open-rounds route has no limit and walks every show
- Where: apps/server/src/openRoundsRoutes.ts:44-56, 70-73
- Today: unauthenticated; each request runs `shows.list()` over all shows (and `currentClaims` for each listed one) and has no rate limit, while `/readyz` in the same server has 60 a minute. The cache header (30 s) helps only a proxy that caches. The `told` set (line 64) only grows with show ids.
- Simpler: cache the built page for a few seconds in the process (or put the same `RateLimiter` per address as in healthRoutes.ts). Small cost today, matters only with thousands of shows.
- Owner sees a difference: no
- Size: small
- Theme: security

### server2-15 — Test constants repeated
- Where: apps/server/src/production.test.ts:29, 118, 163, 193 (and 24-37 WEBSITE copies in memberSummaryRoutes.test.ts:19-26, localRoutes.test.ts:140-145, openRoundsRoutes.test.ts:53-58)
- Today: `'x'.repeat(32)` cookie secret is written four times in one file, and the website-mode env block (SC_MODE, proxy secret, origin, trusted proxies) is copied into four test files.
- Simpler: export `WEBSITE_ENV` and `COOKIE_SECRET` from testing/harness.ts (which already builds the env) and import them.
- Owner sees a difference: no
- Size: small
- Theme: test-complexity

### server2-16 — Stale "badges" in the header; per-socket limiter keyed by socket id
- Where: apps/server/src/realtime.ts:12 (same words in showRoutes.ts:8) and :197, :205
- Today: the header says "the players' current names and badges", but accounts.badges was dropped (migration 0005) and the directory now carries steps. And `watches` is a new `RateLimiter` for each socket (line 197) that is then asked with `socket.id` as key (line 205), so it only ever holds one key.
- Simpler: reword to "names and steps"; use a tiny counter or the kit limiter with a constant key.
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

### server2-17 — Watcher map keeps empty shows; casts instead of typed socket data
- Where: apps/server/src/realtime.ts:67, 94-103, 135-138, 170, 180, 194
- Today: `watching` gets an inner map for each watched show and never removes it when the last watcher leaves, and `leave` loops over every show for each disconnect (cost grows with all shows ever watched). `socket.data as SocketData` is cast three times.
- Simpler: remember per socket which show it watches (one field) and delete empty maps; give the Server the `SocketData` generic so no cast is needed.
- Owner sees a difference: no
- Size: small
- Theme: other

## Confirmed/corrected known items
- Account code duplicated with Bingo and Mini Games: confirmed for the files of this part. migrator.ts:10-11 and pool.ts:7-8 say they are copies "after seasonal-mini-games"; localRoutes.ts:5-6 and :89 follow Mini Games' rules (password, two-factor limit) by copy. Not a finding of its own here; the kit-boundary question (a shared account/sign-in module) belongs with the auth part.
- No other known item touches these files.

## Completeness
I read 32 of 32 files whole. Server-side security review of the listed files: all SQL is parameterised (the two interpolated schema names in migrator.ts:53 and testing.ts:25 pass the createPool check or come from freshSchema); sign-in answers wrong name and wrong password alike (dummy hash, same message, brake before parse); reset tokens are stored hashed, used once, sent in the URL fragment; the member-summary route compares the sync token in constant time and refuses proxied requests; dev routes exist only with local mode, NODE_ENV=development and SC_DEV=1 (config.ts:231, app.ts:183); socket messages are validated by zod, dropped without an ack, and checked against the current session. No high or medium security finding in this part.
