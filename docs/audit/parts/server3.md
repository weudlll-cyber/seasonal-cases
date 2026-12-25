# Part server3

## Ledger
apps/server/src/registerRoute.test.ts | 193 | read: server3-09
apps/server/src/registerRoute.ts | 200 | read: server3-02, server3-06
apps/server/src/routes.test.ts | 209 | read: no finding
apps/server/src/seasonSource.test.ts | 73 | read: no finding
apps/server/src/seasonSource.ts | 67 | read: no finding
apps/server/src/securityPass.test.ts | 212 | read: server3-08, server3-09
apps/server/src/securityPass2.test.ts | 159 | read: server3-08
apps/server/src/session.ts | 115 | read: no finding
apps/server/src/settings.ts | 71 | read: server3-10
apps/server/src/settingsRoutes.test.ts | 122 | read: no finding
apps/server/src/settingsRoutes.ts | 32 | read: no finding
apps/server/src/showRoutes.ts | 123 | read: server3-04, server3-05
apps/server/src/showRules.test.ts | 59 | read: server3-09
apps/server/src/signInBrake.test.ts | 174 | read: server3-08
apps/server/src/socketAddress.test.ts | 51 | read: server3-03
apps/server/src/socketAddress.ts | 52 | read: server3-03
apps/server/src/start.ts | 12 | read: no finding
apps/server/src/testing/harness.ts | 148 | read: server3-09
apps/server/src/tools/adminCommands.test.ts | 69 | read: no finding
apps/server/src/tools/adminCommands.ts | 53 | read: no finding
apps/server/src/tools/migrate.ts | 32 | read: no finding
apps/server/src/tools/resetDevDatabase.ts | 35 | read: no finding
apps/server/src/tools/sc.ts | 47 | read: no finding
apps/server/src/twoFactorRoutes.test.ts | 178 | read: server3-09
apps/server/src/twoFactorRoutes.ts | 140 | read: server3-01, server3-02
apps/server/src/web.ts | 82 | read: no finding
apps/server/src/websiteRoutes.test.ts | 256 | read: server3-11
apps/server/src/websiteRoutes.ts | 118 | read: server3-02
apps/server/tsconfig.json | 14 | read: no finding
apps/server/vitest.config.ts | 17 | read: server3-12

Also read (named in my task, not in my list): apps/server/dev.env (server3-07; values not quoted) and apps/server/package.json (no finding).

## Findings

### server3-01 — Session looked up twice in two-factor routes
- Where: apps/server/src/twoFactorRoutes.ts:47-52, 63-66, 118-121
- Today: `signedInAccount` calls `signedIn(ctx, request)` (which reads the session) and then loads the account. The recovery and confirm routes first call `sessionOf` themselves (to get `session.id`) and then `signedInAccount`, so each request does the session lookup (store read plus cookie unsign) twice and carries a second, unreachable 401 branch (`current === null`, then again `account === undefined`).
- Simpler: one helper that returns `{ account, session }` from a single `sessionOf`; the routes use it and drop the duplicated 401 checks.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### server3-02 — Rate-limit numbers and time constants repeated per route
- Where: apps/server/src/registerRoute.ts:54-55,163-167; apps/server/src/twoFactorRoutes.ts:44,97; apps/server/src/websiteRoutes.ts:39; also (outside my list, same pattern) localRoutes.ts:52,143,173-176, accountDataRoutes.ts:33,117-118, addressLimit.ts:29, healthRoutes.ts:39, realtime.ts:197, showRoutes.ts:113
- Today: `MINUTE` is declared again in four files (`registerRoute.ts:54`, `twoFactorRoutes.ts:44`, `localRoutes.ts:52`, `accountDataRoutes.ts:33`), `HOUR` in one; every limiter has its own inline `{ limit, windowMs }`. "10 per 15 minutes" appears five times and "3 mails an hour per e-mail" twice (registerRoute.ts:167, localRoutes.ts:175) with the rule stated again in prose in each header. The two-factor `confirmations` limiter (twoFactorRoutes.ts:97) is also handed to the re-issue route as `limiter`, so one budget serves two routes by passing it through a parameter.
- Simpler: one small `limits.ts` (named budgets: `PER_ACCOUNT_TRIES`, `MAIL_PER_RECIPIENT`, ...) with the time constants once; routes import them.
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

### server3-03 — Socket address walks X-Forwarded-For by hand, as Fastify does
- Where: apps/server/src/socketAddress.ts:27-40 (and socketAddress.test.ts:19-39)
- Today: the game re-implements Fastify's `trustProxy` right-to-left walk over `X-Forwarded-For` so that socket.io handshakes get the same visitor address as `request.ip` (header lines 1-13 say so). Two mechanisms for "who is the visitor": Fastify's for HTTP, this one for sockets, kept equal by a test. The kit supplies only `trustedPeers` (kit src/server/trust.ts:44, peer test only); the walk is not in the kit. Bingo and Mini Games have their own X-Forwarded-For code (mini-games apps/server/src/config/env.ts, metrics.ts; bingo gatewayTypes.ts).
- Simpler: a kit function `visitorAddress(proxies)(peer, forwardedFor)` used by every game for sockets; the game keeps only `clappers`. Plan no local workaround.
- Owner sees a difference: no
- Size: small
- Theme: for-the-kit

### server3-04 — Stale decision number in the claim limiter comment
- Where: apps/server/src/showRoutes.ts:118 (header at :10-11)
- Today: the comment says the per-address claim budget is "one budget per address with the sign-ins (D37)". The header (line 10-11), addressLimit.ts:6 ("D45, in place of D37's one shared 60") and securityPass2.test.ts:64-105 ("leaves sign-ins alone") show the claim budget is separate from the sign-in cap since D45.
- Simpler: change the comment to "its own budget per address, beside the sign-ins' (D45)".
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

### server3-05 — Public chronicle and show reads are unthrottled and recompute per request
- Where: apps/server/src/showRoutes.ts:50-67, 91-93, 101-110
- Today: `GET /api/chronicle` (no sign-in, no limiter) calls `showResult(model, people)` for every show the service holds, including the verification of each proof (`verified`), then sorts and cuts to `CHRONICLE_LENGTH`; the cut comes after all the work. `/api/shows`, `/api/shows/current`, `/api/shows/:id` are also open and unlimited (the only limiter in this file is the claim one). Cost grows with the number of shows, so a loop of requests from one address is a cheap way to load the process. The 404 text echoes `request.params.id` (a JSON string, no XSS risk, but input reflected).
- Simpler: take the newest ended shows first (list is already newest first) and stop at `CHRONICLE_LENGTH`, or cache the entry per ended show (it never changes after "ended"); put the public GETs behind the kit's per-address limiter like healthRoutes' 60 a minute.
- Owner sees a difference: no
- Size: small
- Theme: security

### server3-06 — Registration answer time is a floor, not a constant
- Where: apps/server/src/registerRoute.ts:19-20,52-53,185
- Today: every path waits until `REGISTER_MIN_MS` (1 s) after the request so a new, a taken and a pending e-mail look alike. This holds only while the slowest path (argon2 hash of 64 MiB x3 passes plus store writes) stays under 1 s; under load (the tests themselves note hashes taking seconds beside other files, signInBrake.test.ts:21-23) the paths with a pending row write and the "exists" path can differ in total time, which leaks whether an e-mail has an account. The name check at :178 (409) is by design public (D36) and not a finding.
- Simpler: nothing needed today; note the assumption next to the constant, or do the password hash only on the new-e-mail path and pad the other paths with the same measured hash (as the sign-in does for unknown logins, if it does) so the timing does not rest on one fixed number.
- Owner sees a difference: no
- Size: small
- Theme: security

### server3-07 — dev.env: committed all-zero data key is accepted by production start
- Where: apps/server/dev.env:20 (SC_DATA_KEY, a 64-digit key of all zeros); apps/server/src/config.ts:125 and configRead.ts:67-72 (only checks 64 hex digits); config.ts:147 (the recovery key refuses one repeated byte, the data key does not)
- Today: the tracked dev.env holds development-only values (dev DB password, data key of zero bytes, recovery key, cookie secret); all are clearly marked dev-only. But the data key, which encrypts sealed shows and TOTP secrets at rest, is only checked for 64 hex digits, so a server started in production with this well-known all-zero key (or any repeated-byte key) runs without a warning. The recovery key already has the "one repeated byte" refusal.
- Simpler: apply the existing repeated-byte refusal to SC_DATA_KEY in production (the dev run keeps working because NODE_ENV=development), so a copied dev.env cannot reach a real server. (Value not quoted here.)
- Owner sees a difference: no
- Size: small
- Theme: security

### server3-08 — Tests grouped by audit pass, not by feature
- Where: apps/server/src/securityPass.test.ts:57-212, securityPass2.test.ts:20-159, signInBrake.test.ts:53-174 (headers :1-5 of the first two)
- Today: describes are titled "1: limits count the visitor behind the proxy", "2 and 6: confirming two-factor sign-in", "3: writes from another site", "third pass, 1: a message without its ack", "5: a socket follows its session" - numbers of findings in docs/archive/security-pass.md (exists). To know what a test covers one must open the archive; one topic is spread over three files (sign-in limits in securityPass 1, signInBrake, securityPass2 "address budgets"; two-factor in securityPass 2/10 and twoFactorRoutes.test.ts; reset links in securityPass 7 and the localRoutes tests). Test timeouts of 40 s/90 s/300 s (twoFactorRoutes.test.ts:53, signInBrake.test.ts:23-25, securityPass.test.ts:58-63) each differ and sit beside the 20 s in vitest.config.ts.
- Simpler: move each case into the file of its feature (claims/watch limits next to showRoutes tests, CSRF next to a http test, two-factor into twoFactorRoutes.test.ts) and keep the finding number as a short comment; one shared "slow hashing" timeout constant.
- Owner sees a difference: no
- Size: medium
- Theme: test-complexity

### server3-09 — Same sign-in helpers copied across test files
- Where: apps/server/src/securityPass.test.ts:26-55 (`cookieOf`, `post`, `localAdmin`), twoFactorRoutes.test.ts:22-49 (`cookieOf`, `post`, `localAdmin`), showRules.test.ts:18-35 (`localOrganiser`), registerRoute.test.ts:26-31 (`post`, `signIn`), settingsRoutes.test.ts:18-21, websiteRoutes.test.ts:53-54 (`cookieOf`); harness.ts:63-73 (`signIn`) repeats the same cookie extraction
- Today: grep finds `localAdmin`/`localOrganiser`/`cookieOf` in 5 files (localRoutes.test.ts also); the three "register, set role, sign in with password" helpers differ only in the role and name. `harness.ts` already has the dev `signIn` and `register`, and `asBrowser` (harness.ts:97-111) patches `app.inject` by `Object.assign`, which hides the injected header from the reader.
- Simpler: `harness.localSignIn(name, role)` and an exported `cookieOf`, `post` in the harness; delete the copies.
- Owner sees a difference: no
- Size: small
- Theme: test-complexity

### server3-10 — Settings loader carries migration shims for old stores
- Where: apps/server/src/settings.ts:32-52 (and the header :7-11)
- Today: `settingsFrom` merges stored values over the defaults, merges the presentation again by hand (:48, a second default layer added when `autoSeconds` appeared, D154), clamps case counts and cuts the prize list (`clamped`, :33-41, added when the case maximum was lowered, D114), checks `Array.isArray(values.prizeArtifacts)` although the cast type says it is an array, and falls back to all defaults if the result fails the schema. Each is a patch for one past change; the header sentence about the clamp is also wrapped mid-line (line 10).
- Simpler: if the owner's stores are known to hold no value above the maximum (the live database is one place), run a one-time migration of the stored row and keep `settingsFrom` as "stored over defaults, checked"; or keep as is and mark the shims with the decision they serve. A nested-default merge helper in the contracts would replace the manual presentation merge.
- Owner sees a difference: no
- Size: small
- Theme: patch-on-patch

### server3-11 — Account-feed unit tests sit in the website sign-in test file
- Where: apps/server/src/websiteRoutes.test.ts:207-256
- Today: the "account feed" describe tests `parsePage` and `applyChange` from `./auth/accountFeed.js`, not website routes (the header lines 1-6 list it as part of the file); the file is 256 lines, close to the 400-line test limit, and the header is wrapped awkwardly (lines 4-6).
- Simpler: move these two tests to `auth/accountFeed.test.ts` and cut the header to the routes.
- Owner sees a difference: no
- Size: small
- Theme: test-complexity

### server3-12 — vitest config comment points to a mechanism it no longer matches
- Where: apps/server/vitest.config.ts:5-8, 15
- Today: the comment says socket tests take "not longer than 20 s (vitest.config.ts, WORKERS)"; the root vitest.config.ts:18 sets `WORKERS` (up to 4), and the server project sets `testTimeout: 20_000`. Per-test overrides of 40 s, 90 s and 300 s (see server3-08) exceed that "not longer than 20 s", so the sentence is stale.
- Simpler: say "default 20 s; tests that hash with argon2 name a longer timeout of their own", and name the slow timeout once.
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

## Confirmed/corrected known items
- "Account code duplicated with Bingo and Mini Games": touches my files only in part. websiteRoutes.ts:20-27,88-93 rely on the kit's `websiteSignInCheck`, `mappedRoles`, `safeNext`, `websiteLoginLocation` (header :6-14 says "as Mini Games"), so the sign-in decision is kit code, but `roleOf`/`rankOf`/`websiteAccount` (websiteRoutes.ts:41-79) and the two-factor limits ("Mini Games' twoFactor rule", twoFactorRoutes.ts:15-16; "Mini Games' rule: 30 a minute", websiteRoutes.ts:13) are copies of the neighbours' rules by comment only. Confirmed. `tools/sc.ts:10` says "As seasonal-mini-games' `smg admin …`" - the same admin command code exists there, confirmed as duplicated.
- The other known items (chat/call strip room, start page fit, plaque fit, page base styles, ops 15 files) do not touch these files.

## Completeness
I read 30 of 30 files whole (plus apps/server/dev.env and apps/server/package.json, not in my list). I also grepped the kit, Bingo and Mini Games only to confirm claims (kit trust.ts read whole).
