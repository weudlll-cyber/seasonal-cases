# Decisions

The decisions that govern Seasonal Cases, as dated facts. Only the owner makes them; a change to
one is a new dated entry here, in the same commit as the work it governs ([CLAUDE.md](../CLAUDE.md)).
Proposals are listed in [CONCEPT.md](CONCEPT.md) §14 and in [HANDOVER.md](HANDOVER.md) until the
owner confirms them.

## 2026-11-21

- **D1 — No unnecessary game mechanics.** The system amplifies what already creates tension and
  never covers it up: no banker, no deal, no trading, no points, no decision a player makes
  during the show (CONCEPT §1, §13).
- **D2 — One direction holder.** Several moderators may be signed in; exactly one holds the
  direction at any time and can hand it over to another signed-in moderator (CONCEPT §2).
- **D3 — Cases and winners per show.** The number of cases N and of winners W (W ≤ N) are chosen
  per show before it starts (CONCEPT §3.1). The prototype allows 2 ≤ N ≤ 99 and 1 ≤ W ≤ N
  (night chain SC-N1).
- **D4 — Prizes are labels.** Prizes are managed outside the game; the game knows a prize as a
  slot number and an optional label, shown as "Prize n" while empty. It never pays out, transfers
  or promises anything (CONCEPT §3.1, §5).
- **D5 — Case conflicts.** Several players may pick the same case. It goes to the highest
  Seasonal rank; with equal rank, to the earliest pick. A player may change their pick while
  registration is open and sees who holds each case and whether their own rank is higher. Players
  without a case at the close become viewers (CONCEPT §3.2). Registration shows the current
  claimants (CONCEPT §9).
- **D6 — Nobody knows the contents.** The server draws the assignment; no player, moderator or
  organiser knows it. A commitment is published at sealing and the secret revealed after the show
  (CONCEPT §3.3, §8).
- **D7 — The dock's height stays free.** At PC sizes the stage screens (registration board,
  stage, result) keep the kit's dock height free at the bottom (190 px, 100 px under 760 px high since kit v0.41.0, 150 px before;
  the kit's `CALL_SLOT` constants), so the chat dock fits later without a re-layout (night chain
  SC-N1, piece 3).
- **D8 — The moderator ends the show.** "End show" is offered once the last prize has been
  found; opening the remaining cases is still allowed (CONCEPT §3.5).
- **D9 — No ranking.** Past shows go into a chronicle with winners and prizes; there is no
  ranking (CONCEPT §3.5).
- **D10 — The rank's source.** Website mode: the account's Discord tier as the website reports
  it. Standalone mode: admins assign each rank by hand; unassigned accounts have the lowest rank.
  The rank decides only case conflicts (CONCEPT §4).
- **D11 — Artifacts, not numbers.** Every case contains an artifact; a table shown from
  registration on says which artifact means which prize slot and which means no prize. Names and
  order are settings, not code (CONCEPT §6).
- **D12 — The stage's look.** The stage may use a playful show font for case numbers and artifact
  names; text never goes below 14 px (CONCEPT §7).
- **D13 — Two modes.** Embedded in the website and standalone are both required (CONCEPT §10).
- **D14 — Five steps, moved by the moderator.** A case opens in the five steps select, tension,
  open, prize, owner, each triggered only by the direction holder; no timer moves the show. Built
  for the owner's judgement in play; confirm or change in concept v1.1 (CONCEPT §3.4, §14).
  Replaced by D19.
- **D15 — The kit tag.** `@seasonal/kit` is pinned to `v0.5.0` (commit `929c997`), the newest tag
  at bootstrap on 2026-11-21. The concept named v0.4.1; v0.5.0 was cut the same day and adds only
  `StartCard`, `ResultFrame` and `frames.css` (kit CHANGELOG). React and react-dom 19.3.1 as the
  kit's peer pin, Vite 8.3.4 as its optional peer. Replaced by D18.
- **D16 — Ports.** Server 3970 (127.0.0.1), client 5470 (0.0.0.0, for the phone over the LAN) for
  the game and `/admin`; the browser tests' own server 3980 and client 5480 (CONCEPT §11).
- **D17 — Storage of the prototype.** Shows live in memory; every event is appended as one JSON
  line to `.local/data/<showId>.jsonl` (git-ignored), and the server rebuilds each show from its
  lines on start. PostgreSQL comes with the full build (CONCEPT §11). Replaced by D26.

## 2026-11-23

Numbered D54: `proto/cases-v1` holds D18–D53 and keeps them when it is merged.

- **D54 — Working cheaply.** From 2026-11-23 the saving rules that Seasonal Bingo Royale has had
  since 2026-11-06 apply to every Seasonal project: spend fewer tokens without testing or
  checking less. In this repository they are CLAUDE.md "Working cheaply".

## 2026-11-21, the owner's decisions for night chain SC-N2

- **D18 — The kit follows its newest tag.** `@seasonal/kit` is pinned to its newest tag; on
  2026-11-21 that is `v0.8.0` (commit `30ce80a`).
- **D19 — A click and three steps.** The reveal has three moderator steps after the click on a
  case: Open, Owner, Back to stage. The click brings the case to the front and the lights go
  down; the prize's meaning shows with the artifact when the case opens (CONCEPT §3.4, v1.1).
- **D20 — The scoreboard.** A scoreboard on the stage shows every artifact with its prize,
  visible to everyone from sealing on. A prize lights up when its case is open; when the next
  case is selected it is struck through, so everyone sees which prizes are taken and which are
  still open (CONCEPT §7).
- **D21 — The stage moves.** The selected case travels from its place to the front and opens
  slowly; after "Back to stage" it travels back, marked opened.
- **D22 — Start, opening, ceremony.** The game has a start page with the kit's start card, an
  opening moment on the stage before the first case, a winners' ceremony on the stage at the
  end, then the result page.
- **D23 — The website's chat, website mode now.** The chat is the website's chat only,
  embedded; website mode is built now.
- **D24 — The standalone foundation now.** Own accounts, forgotten password by e-mail, roles,
  2FA for admins, ranks assigned by admins, a lobby and "My matches" are built now. The
  development sign-in stays for the Quick Test, in development only.
- **D25 — Settings in the admin area.** Settings live in the admin area, not in code; a change
  applies to new shows.
- **D26 — PostgreSQL.** Accounts, sessions, two-factor secrets and recovery codes, ranks and the
  shows' event log live in PostgreSQL (development: ops/compose.dev.yml, port 5570); the shows
  are still rebuilt from their events on start. A sealed show's commitment secret is stored
  encrypted at rest with a server key from the environment (`SC_DATA_KEY`).

## 2026-11-22, the owner's decisions for night chain SC-N4

- **D27 — The gem turns only on show.** The main prize's gem turns only in the centre case and
  in the ceremony; in the prize list (the scoreboard) and everywhere else it is still (CONCEPT
  §7, v1.6).
- **D28 — The logo per theme.** Dark theme shows the logo's emblem without lettering, light
  theme the full logo, as the website's FormLogo does; no new artwork, the pictures stay the
  website project's (CONCEPT §7).
- **D29 — The phone menu wraps.** The phone header's menu wraps to a row of its own; nothing
  scrolls sideways, nothing is hidden (CONCEPT §7).
- **D30 — Motion as built.** The motion timings and the ceremony's pace stay as built; they are
  admin settings.
- **D31 — The website-mode rank.** In website mode the rank is the number of the member's valid
  Discord steps, at most 5; the steps' icons are the badges (CONCEPT §4, §10).
- **D32 — The ceremony reveals every prize.** The ceremony reveals every prize, found or not, as
  built (CONCEPT §3.5, v1.7).
- **D33 — The early-end question.** "End show" asks once before an early end, naming how many
  prizes are still hidden; with none hidden it ends without a question.
- **D34 — No bots in real shows; unclaimed cases.** Bots fill cases in development and in the
  Quick Test only; a real show never gets bots. Cases nobody claimed stay on the stage as
  "unclaimed" and can be opened like any other; a prize in such a case counts as not won: the
  scoreboard, the ceremony, the result, the chronicle and the member summary show it as "not
  won" (CONCEPT §3.2, §3.4, §3.5).
- **D35 — Recovery codes re-issued.** Recovery codes can be re-issued from the account page with
  the password and a current code; the enrolment window after a promotion stays.
- **D36 — Account names and a neutral registration.** Account names are Latin letters including
  diacritics, digits, `-` and `_`, 3–32 characters, with no mixing of other scripts. Registration
  answers neutrally whether or not the e-mail has an account and says the rest by mail.
- **D37 — Limits.** 20 claims a minute per player and 10 watches in 10 s per socket stay; new:
  60 requests a minute per address on claims and sign-in. Real shows get no bots (D34). The Caddy
  profile's trusted range is asked by the installer, with 172.16.0.0/12 as the default.
- **D38 — `e2e` is required.** `e2e` becomes a required check of master's protection, beside
  `verify`, `security` and `docs`.
- **D39 — Applause first.** Viewer participation starts with the applause button only; tips and
  suggestions wait (BACKLOG 10 narrowed; CONCEPT §12 P3, v1.8).

## 2026-11-23, day chain SC-D5: the owner's decisions D40–D41 and the proposals D42–D45

D42–D45 were the planning chat's proposals, built and standing until the owner said otherwise;
the owner confirmed them on 2026-11-23 (D46).

- **D40 — Kit v0.11.0.** The kit is pinned to v0.11.0; every stand-in under
  `packages/ui/src/pending/` that the kit now has is replaced by the kit's part.
- **D41 — The kit-version watch.** A kit-version watch reports, on every verify and in CI, the
  pinned tag against the newest tag; it never fails the build; moving the pin stays the owner's
  word.
- **D42 — Registration with confirmation (proposal, until the owner says otherwise).**
  Registration creates the account only after a confirmation link from the mail is used; before
  that nothing exists, so a sign-in reveals nothing.
- **D43 — A letter in every name (proposal, until the owner says otherwise).** An account name
  contains at least one letter.
- **D44 — Applause limits (proposal, until the owner says otherwise).** Applause is limited per
  account for signed-in users and per address for guests; guests may applaud.
- **D45 — Separate address budgets (proposal, until the owner says otherwise).** Sign-in has 20
  requests a minute per address and claims 300 a minute per address, each its own budget; the
  per-player and per-socket limits stay.

## 2026-11-23, night chain SC-N6: the owner's decisions D46–D49

- **D46 — D42–D45 confirmed.** Registration with a confirmation link, a letter in every name,
  the applause limits per account or per guest address, and the separate address budgets are
  decisions, no longer proposals.
- **D47 — Kit v0.11.1.** The kit is pinned to v0.11.1.
- **D48 — The brake against guessing at sign-in.** Sign-in keeps the strict brake of before
  SC-N4, the kit's RateLimiter with Mini Games' rule: 20 tries per 15 minutes per address, and 5
  per 15 minutes per login and address. It answers in front of the password check, and before
  the cap of 20 sign-ins a minute per address (D45) counts the try; the cap stays as the outer
  limit.
- **D49 — The case on the stage is a real case.** A body with a handle and a lid hinged at its
  back edge; at "Open" the lid opens slowly towards the viewer in perspective and shows the
  inside before the artifact rises out of it. The opening's duration stays the admin setting
  (1.6 s by default).

## 2026-11-23, task SC-P7: the owner's decisions D50–D53

- **D50 — The case accepted; the artifact rises straight up.** The case's look and opening (D49)
  are accepted. The artifact rises straight up out of the centre of the case: horizontally
  centred on the case from its first visible frame to its last; only its vertical position and
  its scale change. Its name and the meaning stay centred under it.
- **D51 — The brake counts failures only.** The sign-in brake, 20 per 15 minutes per account and
  per address, counts failed attempts only; a successful sign-in does not count. The cap of 20
  sign-ins a minute per address stays. This replaces the counting of D48.
- **D52 — The opened artifact for a screen reader.** At the Open step a screen reader hears the
  artifact's name and its meaning at once, through a visually hidden polite live region,
  independent of the picture's timing.
- **D53 — The inner row on a wide, short window.** At 1280 × 720 and 1536 × 768 the risen
  artifact may cover the two dimmed middle cases; no change.

## 2026-11-23, task SC-R1: the owner's decision D55 and the release

- **D55 — The brake per account and address.** The sign-in brake counts failed attempts per
  account-and-address pair: 20 per 15 minutes brake that pair only. Per account across all
  addresses the brake starts at 100 failures per 15 minutes. Per address across all accounts it
  stays at 20 failures per 15 minutes. A success counts nothing and resets nothing. The cap of 20
  sign-ins a minute per address stays. This replaces the per-account 20 of D51.
- **Release 1.0.0.** The merge of `proto/cases-v1` into master and the tag `v1.0.0` are approved.

## 2026-11-24, night chain SC-N7: the owner's decision D56 and what follows from it

- **D56 — The whole kit before the VPS.** Cases takes the whole kit now, before the first
  server: `@seasonal/kit` is pinned to v0.17.0; the kit's `AppHeader` replaces the game's own
  header; the whole game is checked against the kit's `docs/HANDBOOK.md`.
- **D57 — Sign-in's brake counts with the kit's `FailureBrake`.** With a full map (100 000 keys,
  every one active in the window) the kit refuses a new key and keeps every held key's count; the
  game's own class, which the kit's grew out of, evicted the oldest key. D55's keys and limits are
  unchanged. A flood of fresh addresses can therefore shut out new addresses until the window
  passes, as the kit documents; the test that covered eviction covers the kit's rule now.
- **D58 — The kit's header and its Menu.** The game's header is the kit's `AppHeader`, in the
  kit's order: the way back to Seasonal Entertainment (website mode), the brand, the pages, the
  account chip with its buttons, the theme toggle at the far right; in development only the
  "Quick Test" link and the "Dev sign-in" menu. On a narrow screen the kit folds the pages and the
  account into one "Menu" button; this replaces D29's wrapping menu. The chip reads "name (role)"
  and the website step badges are no longer shown in the header (they stay on the board, the
  lower third and the players panel). `--shell-height` stays: the stage, the board and the bar's
  panel subtract the header's measured height.

## 2026-11-24, night chain SC-N8: the owner's decisions D59–D64

- **D59 — The GitHub settings are the kit's.** The repository is set like the kit's: merge commits
  only, the branch deleted after a merge, conversations resolved on master (its required checks,
  strict and admins stay), no wiki and no Projects, a ruleset that makes `v*` tags immutable,
  vulnerability alerts and automated security fixes on, actions required to be pinned to SHAs
  (docs/RELEASING.md, "Repository settings").
- **D60 — The phone bar and the largest text.** At 390 × 844 and 360 × 780, at the normal root font
  and at 200 %, no page scrolls sideways, no text in the game bar, the ceremony or an owner's name
  is cut, and the game bar is one row at the normal font; the 14 px text floor holds.
- **D61 — Privacy.** Accounts stay until the player deletes them. On deletion the account and its
  personal data (name, e-mail, password hash, two-factor secrets, recovery codes, sessions,
  pending mails) are removed, and every show, chronicle entry, result page and "My matches" row it
  appears in shows "deleted player"; the show's sealed distribution and commitment stay intact.
  Server logs are kept 14 days. In standalone mode a player deletes their account (password, and a
  current code with two-factor sign-in; the last super-admin cannot) and downloads their data as
  JSON. In website mode the accounts belong to the website, which deletes and exports them. A
  privacy page says what is stored, why, how long, how to delete and export, and whom to contact.
- **D62 — The four kit parts.** The game bar's back link to Seasonal Entertainment in website mode
  (also in focus mode), the website's season feed for the season colours, `afterFonts` on the
  stage's fit, and `withoutChat` where the game runs without a chat, each with the kit's defaults.
- **D63 — The production bundle and the mail links.** The start page's dev form, the "Dev sign-in"
  menu and the admin's Quick Test are not in the production build (a build-time flag, not a runtime
  check). A password reset's and a registration's token travel after the link's `#`, not in its
  query.
- **D64 — Tests and the steps before production.** Tests exist where they guard something real,
  with no coverage target; the thresholds are not a goal. The steps before production wait for the
  VPS.

## 2026-11-24, night chain SC-N8, kit v0.19.0: D65

- **D65 — The header's step badges are the kit's.** The kit is pinned at v0.19.0 (tag object
  2ab45ba, commit 19f0208; kit K56). A website member's steps go to the kit's `AppHeader` as
  `account.steps`, exactly as the kit's `identityFrom` returns them (`ladder`, `name`, `icon`), and
  the kit draws, limits and checks them (at most three, only the website's own icon files). The
  game has no badge type, no stand-in and no filtering of its own for the header; a standalone
  account passes none. The boards, the lower third and the players panel keep their own icons
  (`badges`). The kit's 0.18.0 migration names no change for this game.

## 2026-11-25, task SC-A1: D66

- **D66 — The accessibility check is part of the required e2e job.** axe with the WCAG 2.0 to 2.2
  A and AA rules (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `target-size` on) runs on
  every screen in light and dark at 1536 × 768 and 390 × 844, in Chromium. A finding of impact serious
  or critical fails the job. A finding in a part of the kit is not fixed here: exactly that rule on
  exactly that selector is excluded in the spec, with its BACKLOG row, and goes to the kit's
  planning chat. A real screen-reader run is not part of it.

## 2026-11-25, night chain SC-N10: the owner's decisions D67-D69

- **D67 — The kit's newest version on this branch.** Cases takes `@seasonal/kit` v0.22.0 (tag
  `v0.22.0`, commit `2e8ed41`) in one task, with every line of the kit's `docs/ADOPTION.md` for
  Cases since v0.15.0. Version `1.1.0-rc.2`.
- **D68 — Backups come from the kit, first, before production.** Cases uses the kit's
  `ops/backup.sh` and its pull scripts.
- **D69 — The CSRF guard is the kit's.** `writeCheck` replaces Cases' own guard.

- **D70 — The health routes are the kit's, the old ones removed** (night chain SC-N10, from D69's
  adoption). `/healthz` (liveness: status and version) and `/readyz` (readiness, 60 a minute per
  address) under the base path replace `/api/health` and `/api/ready`. No alias is kept: nothing
  outside this repository is documented to call the old paths (searched here and in the website's
  docs and server).

## 2026-11-25, night chain SC-N10: what stays Cases' own beside kit v0.22.0

- **D71 — The account feed reads with plain `fetch`.** It asks the website's own local address
  (`SC_WEBSITE_LOCAL_ORIGIN`, plain http on the same host, set by the operator), not an outside one;
  the kit's `guardedFetch` is made to refuse exactly such addresses unless `allowLocal`. It stays;
  a later step may pass `allowLocal` and `allowedHosts` to get the kit's time and size limits.
- **D72 — The address limits, the account and session stores, the sign-in's brake keys (D55), the
  built client's serving, the log and the mailer stay the game's.** The kit offers the limiter, the
  brake, the session-end signal, the cookie and the headers they stand on (all used); it offers no
  store, no client serving, no mailer.
- **D73 — Two pieces of CSS still name kit classes, as the game's layout, not as patches:** the
  shell gives the docked screen the height left under the header (`.shell > .sk-docked`,
  `.sk-docked-main`), and the start card's icon slot sizes the game's own logo. The page takes the
  visible height as the kit's docs ask of the game.
- **D74 — The result page's words, the date format and the commitment's short form stay the
  game's** (`screens/Result.tsx` inside the kit's `ResultFrame`, `packages/ui/src/format.ts`); the kit
  has no date or commitment format.

## 2026-11-25, task SC-CI1: D75

- **D75 — One CI run per change.** The CI workflow runs on a push to `master` and on a pull
  request against `master` only, so a push to a branch with an open pull request starts one run,
  not two identical ones. A branch is checked by its pull request.

## 2026-11-25, night chain SC-N11: the owner's decision D76 and what follows from it

- **D76 — Docker is Cases' only production path.** Cases moves to Docker before production, as the
  other games; the native install (a PostgreSQL role, a systemd service, Node on the host) is removed,
  so there is one way to run it on a server. Version `1.1.0-rc.3`.
- **D77 — The image.** One image per mode (`SC_MODE` as a build argument): the client's base path
  (`/` or `/games/cases/`) is built into it. The server runs its TypeScript with tsx, as
  `pnpm start` does (no server bundle, unlike Mini Games), and serves the built client itself
  (`web.ts`), unchanged. It runs as uid 10001, keeps nothing on disk, and its health check asks
  `/readyz`.
- **D78 — The installer and the backup on Docker.** `deploy/install.sh` installs and updates the
  compose stack (both modes): it checks Docker and says how to install it, builds the image on the
  server, writes the env file, starts the stack, waits for `/readyz`, writes the website route file
  as before; `--update` backs up first; `--check` reports the stack's health. The kit's backup runs
  against the database container with its systemd units as the kit prints them: this supersedes the
  two rewrites of the units made for the native install (night chain SC-N10, under D68). The logs go
  through Docker's syslog driver into the game's 14-day journal namespace (D61). Website mode joins
  the website's network; the game reads the account feed at `http://site:3800` in both modes.

## 2026-11-26, night chain SC-N12: the owner's decision D79 and what follows from it

- **D79 — Every kit part is adopted.** Every part the kit's `docs/ADOPTION.md` marks "Only on the
  owner's word" for Seasonal Cases, from "Since v0.22.0" to "Since v0.32.0", is adopted: one
  solution for every game, no lasting game-side exception. The one exception in time is the load
  check, which comes before Cases' production. The kit is pinned at v0.32.0 (commit `0016e86`);
  version `1.1.0-rc.4`.
- **D80 — The client's shared parts.** The step badges are the kit's `StepBadges`, after a name, on
  the board, the stage's cases and the lower third; the views send a member's whole steps
  (`ladder`, `name`, `icon`), and an account keeps nothing but them (migration 0005 drops the
  separate icon list). This ends the last sentence of D65 but one: the boards no longer keep icons
  of their own. The client's server calls are the kit's `createApiClient`; the sentence of a refusal
  is read from `ApiError.body.error`.
- **D81 — The server's shared parts.** The account feed is read with the kit's `guardedFetch`, the
  configured local origin of the website (`SC_WEBSITE_LOCAL_ORIGIN`) its only local one, with the
  kit's time and size limits and no redirect: D71 no longer holds, its reason (the guarded fetch
  refused exactly such an address) is gone since kit v0.27.0. The security headers say
  `secure` wherever the game is served over https, by the same rule as the session cookie.
- **D82 — Two database roles (kit K90).** An installed database has `sc_owner`, which migrates, and
  `sc_app`, which the running game connects as and which only reads and writes rows (the migration
  record: reads only). The stack's one-shot service `migrate` runs before the game; the installer
  sets the roles up with the kit's `db-roles`, on an existing database once as its conversion (an
  update backs up first), and after every restore. Development keeps its one user.
- **D83 — The server's operations are the kit's.** The installer is `ops/install.sh` (K86). The
  kit's whole `ops/` folder comes out of the game's image to `/opt/seasonal-cases/kit`; the
  installed game's command `scases` is the kit's admin command (status, update, confirm, rollback,
  backup, restore, logs, uninstall; backups kept unless `--purge-backups`) with the game's `start`
  and `admin` verbs: an update is `scases update <ref>`, so the installer's `--update` is gone
  (D78), as are `deploy/admin.sh` and `deploy/backup.sh`. One environment, `prod`
  (`/etc/seasonal-cases/prod.env`; the backup's settings in `backup.conf`). The route file is the
  kit's `sk_route_install` with the game's secret header; it refuses `<base>/metrics` and no longer
  the profile card's path at the proxy, which the server refuses to every proxied request itself,
  and it no longer carries the trusted range as a comment (D37's remembered range stays). The
  operator's address (`sk_operator_email`) is what the privacy page names; the installer's
  `SC_PRIVACY_CONTACT` answer is gone. Standalone installs get the kit's host baseline. The
  database service carries the kit's container hardening, held by a test.
- **D84 — One operator guide.** `docs/operator-guide.md` holds what `docs/INSTALL.md` and
  `docs/OPERATIONS-CASES.md` held, in the kit's section order (K86).
- **D85 — The test parts are the kit's.** The client's static guards are the kit's
  (`findFixedColours`, `findSmallText`, `findLowContrast`; `apps/web/src/guards.test.ts`); the
  screens run walks every screen with the kit's `sweep` (seven sizes, 100 % and 200 %, both
  themes, its probe and axe) and keeps beside it only the game's own checks (text floor, the risen
  artifact's centre, the phone bar in one row); the website-mode browser tests run behind the kit's
  `startWebsiteStandIn`, whose app is the game's Vite client. The game's own stand-in website is
  removed; the accessibility check excludes nothing any more (BACKLOG 70, closed).

## 2026-11-26, night chain SC-N13: the owner's decisions of 2026-11-26 and what follows

- **D86 — Kit v0.34.0, one look for every game.** The kit is pinned at v0.34.0 (commit `7c1e97f`),
  version `1.1.0-rc.5`. The kit's base components and its three header looks (the filled account
  chip, the compact back link with a 44 px tap area, the solid "Sign in" when signed out) are the
  one look of every game; known defects are fixed before the owner looks. Sign-in's brake holds
  a place for each try before the password is checked (the kit's `reserve`), so guesses sent at
  the same moment are held to D55's limits.
- **D87 — The controls are the kit's.** Buttons, panels and fields are the kit's `components.css`
  (`sk-btn` with `--primary` and `--danger`, `sk-panel`, `sk-input`, `sk-select`); the game's
  `.button`, `.card` and bare field rules are gone, and neither the header nor the game bar gets a
  button class from the game, so the header's three looks (K96) and the bar are the kit's alone.
  The end-of-show button keeps the game's highlight. The dense result frame is not used: measured,
  the result's first part fits from 1280 x 720 up.
- **D88 — The keys have a file of their own, and a restore puts them back.** The data, cookie and
  recovery keys are in `/etc/seasonal-cases/prod.keys`, the one secret file a backup carries; the
  admin command names the folder (`SK_ADMIN_SECRETS_DIR`), so a restore puts the keys back and
  refuses differing ones, before anything is replaced, unless forced. The settings file travels no
  longer (D78, D83): it holds settings an update changes, which would make every older backup look
  different, and the database's passwords, which are the server's own. On a new server the guide
  installs, then restores with `--force-env`.

## 2026-11-27, night chain SC-N14: the move to kit v0.38.0

- **D89 — Kit v0.38.0.** The kit is pinned at v0.38.0 (commit `a21ffe4`), version `1.1.0-rc.6`.
  Its fixes replace the game's allowances (BACKLOG 77, 78); the rule for checks is the kit's
  "How we check", in CLAUDE.md.
- **D90 — "Admin" only for those who may use it (owner, 2026-11-26).** The header shows the
  "Admin" link to organisers and admins only, not to players or signed-out visitors; the admin
  pages and the server refuse others as before.
- **D91 — The shared call shows only while live (owner, 2026-11-27).** In website mode the
  docked screen's call slot holds the website's one shared call (the kit's `onSharedCall`),
  hidden until a call is live; a result then offers "Back to the call". Standalone frames
  nothing.
- **D92 — The way to production waits (owner, 2026-11-27).** Bingo Royale goes to production
  first. The kit's production parts of v0.35.0 (the privacy data list, the scan call, the
  release workflow with `sk_image_verify`, `SK_ROUTE_TRUSTED`, the full browser suite nightly
  only) wait for Cases' own way to the server.

## 2026-11-27, night chain SC-N15: the move to kit v0.39.1

- **D93 — Kit v0.39.1.** The kit is pinned at v0.39.1 (commit `29c0f01`), version
  `1.1.0-rc.7`. Every state of a page stands in a `main` or another landmark, and every wait
  for a database asks over TCP (the kit's OPERATIONS.md "Waiting for the database").

## 2026-11-27, night chain SC-N16: the owner's decision and the move to kit v0.40.0

- **D94 — Kit v0.40.0.** The kit is pinned at v0.40.0 (commit `23f10b9`), version
  `1.1.0-rc.8`, with its four rules about where a check may look and write (K125) in CLAUDE.md.
- **D95 — No development data has to be kept (owner, 2026-11-27).** Nothing in the development
  database has to be kept. Where tests, sweeps or measurements move to a database of their own,
  the development database may be emptied completely.

## 2026-12-01, night chain SC-N17: the release

- **D96 — PR #5 is merged and tagged v1.1.0 (owner, 2026-12-01).** The branch
  `kit/v0.17-adoption` (night chains SC-N1 to SC-N16, kit v0.40.0) is merged into master with
  a merge commit and tagged `v1.1.0`. The chain SC-N17 adopts kit v0.41.0 to v0.44.1 on a
  fresh branch, `kit/v0.44-adoption`, and is not merged until the owner has looked at it.

## 2026-12-02, night chain SC-N17: advisories

- **D97 — A high or critical advisory is fixed by a pnpm override (owner, 2026-12-02).** Every
  high or critical finding that the `security` job reports (`pnpm audit --prod`, osv-scanner on
  the lockfile) is fixed by a pnpm override to the first patched version in
  `pnpm-workspace.yaml`, development dependencies included, one commit per finding. If no patched
  version exists, or the override breaks the typecheck, the lint or the unit tests of the touched
  package, the override is reverted, the finding goes to the owner and the work stops there. Done
  on `kit/v0.17-adoption` before the merge: `ws` (GHSA-37g9-w4hg-h9qr) and `cross-spawn`
  (GHSA-ghv9-86vm-4v8m).

## 2026-12-02, night chain SC-N18: the stage and the text sizes

- **D98 — At a large root font the desktop stage scrolls (owner, 2026-12-02).** Below the floors
  the screen itself is the named scroll area ("Stage") at every width, not only on a phone
  (`.stage-screen { overflow-y: auto }`, `apps/web/src/stage/stageParts.css`); the studio keeps
  `22rem` (`stage.css`), so a large root font leaves it room and the screen scrolls; the case at
  the front has a floor of `9.375rem` instead of `150px` (`front.css`). At a 16 px root font
  nothing moves.
- **D99 — The kit resolves fitted text sizes for all games (owner, 2026-12-02).** The game's own
  text sizes (`OWN_SIZES`, `e2e/screens.spec.ts`, BACKLOG 88) stay as built and no
  `intendedTextSizes` is declared; the list goes when the kit's rule for fitted text sizes
  arrives.

## 2026-12-03, night chain SC-N19: the scaled text tokens

- **D100 — Fitted text uses the kit's scaled text tokens (owner, 2026-12-03).** Every font size of
  the form `max(var(--sk-floor-*), calc(var(--fit, 1) * Npx))` in `apps/web/src` is the scaled
  token nearest to N at a 16 px root font (`--sk-fit-font-size-small`, `-body`, `-lead`, `-title`;
  a tie goes to the larger); the game keeps no scaled base of its own, and `OWN_SIZES` is gone from
  `e2e/screens.spec.ts`. The case number (`.cp-number`, 22 % of the case's width) keeps its size and
  is declared once as `intendedTextSizes` with this decision's number. Supersedes D99.

## 2026-12-03, night chain SC-N21: the way back to the call

- **D101 — "Back to the call" also ends the stage ceremony (owner, 2026-12-03; extends D91).** While
  the website's shared call is live, the kit's `BackToCall` stands in the ceremony's end paragraph
  beside "See the result" (second, `sk-btn`), as on the result page. The call id is the value the
  result page gets (`App.tsx` passes it through `Routes` and `Stage` to `Ceremony`); without a live
  call (normal mode, or website mode without one) nothing is drawn.

## 2026-12-03, task SC-G1: the command rules are enforced

- **D102 — The command rules are enforced by a hook (owner, 2026-12-03, every project).** "One
  command per tool call", "no worktrees" and "no force-push, no history rewrite" are enforced by
  a project-level PreToolUse hook, `.claude/hooks/command-guard.mjs`, registered in
  `.claude/settings.json` for the Bash, PowerShell, Agent and Task tools, not only written in
  CLAUDE.md. It blocks `&&`, `||`, `;`, a pipe and a second command line outside quotes, `git
worktree`, a forced `git push`, `git filter-branch`, `git filter-repo`, `git replace` and an
  agent with `isolation: "worktree"`. The `deny` rules of the settings stay. The number follows
  D101, which stands on `kit/v0.44-adoption` (D97 to D101 reach master with that branch).

## 2026-12-04, night chain SC-N25: the owners stay secret, the player's own case, the chat

- **D103 — An owner stays secret until their case's Owner step (owner, 2026-12-04).** The public
  view tells nothing about a case's owner (`ownerId`, `ownerName`, `ownerSteps`, `ownerRank` are
  empty) until that case has reached its Owner step, the way `artifact` is held back until Open;
  from the Owner step on the owner is public and stays public, the result included. The stage shows
  the case number alone under a closed or unrevealed case and the owner's name under a revealed one.
  The Players panel lists the players' names in alphabetical order without case numbers, a name
  getting its number once its case is revealed (the view's `players` roster). The registration
  board after the close shows no owner beside any case but the viewer's own. The direction holder's
  view and the claimants list during registration stay as they were. The admin pages are not
  touched.
- **D104 — A player sees which case is theirs (owner, 2026-12-04).** A signed-in player who owns a
  case sees "Yours" under it on the stage instead of a name, and one more fact "Your case N" in the
  focus bar beside "23 cases left" and "3 prizes left". Only the owner sees it; no one else sees
  "Yours". The viewer always receives their own case in full. From the case's Owner step on it shows
  as for everyone.
- **D105 — The development server runs as a standalone install (owner, 2026-12-04).**
  `SC_CHAT_ORIGIN` is no longer set in `apps/server/dev.env`, so localhost:5470 shows no docked
  chat (`DockedScreen withoutChat`). The website's dev server is the way to see the chat while developing
  (README). The preview (127.0.0.1:4420) keeps its stand-in chat.
- **D106 — The focus bar has no "Chat" button (owner, 2026-12-04).** The dock's own bar stays and
  shows the unread count; the bar's "Chat" button, its hand-over and the dock bridge are gone.

## 2026-12-04, task SC-N26: the arc back, the emblem in the focus bar

- **D107 — The stage shows its cases on the half circle, as before SC-N25 (owner, 2026-12-04).**
  The three straight rows with a hole in the middle are withdrawn. The cases stand on one to four
  concentric half ellipses in two rows up to 32 cases (CONCEPT §7), laid out in pixels from the
  measured boxes (`stage/arc.ts`, `stage/useArenaLayout.ts`) so that no two cases' boxes overlap
  at any size; the arc fills the stage's width and height, the case at the front keeps the hollow at
  its foot, and the arena grows and scrolls only where no ring count keeps the cases themselves
  apart. Where the stage is too low for the hollow, the front case may lie over cases while it is
  there (the rest is dimmed).
- **D108 — The focus bar's lead shows the game's emblem before the name (owner, 2026-12-04).** As the
  app header does, in the kit's `lead` part of the game bar; it hides with the lead on a phone.
- **D109 — A failed read of the signed-in user is not "signed out" (SC-N26 piece 3, 2026-12-04).** The
  measurement: on a PostgreSQL-backed server the session, the show and its direction holder survive
  a restart (they are in the database), and an organiser who reloads gets the direction bar. A page
  that loaded while the server was still starting read api/me, failed, took that for "nobody" and
  never asked again, so the socket delivered the organiser view to a page that believed it was a
  guest and the bar stayed away until the next reload. The page now stays loading and asks again
  every 2 s until the server answers (`lib/session.ts`). A server without a database keeps shows
  and sessions in memory only, so a restart there ends them: that is the development stand-in, not
  a fault of the game.
- **D110 — The app header stays during a live show (owner, 2026-12-05).** As in Seasonal Bingo
  Royale: the header (icon, the way back in website mode, menu, account, theme) is on every screen,
  and the focus mode that swapped it for the kit's game bar is gone (`useFocusMode` is no longer
  called, D56 and D62 changed in this respect, D108 is replaced). The show's buttons (Sound,
  Applaud, Players, Full screen, for the direction holder on a phone the direction panel) and the
  facts "cases left", "prizes left" and "Your case N" are one row directly above the stage, the
  kit's `GameBar` without `back` and `lead` (`shell/FocusBar.tsx`, drawn by the stage); its panel
  is a sheet under that row. Full screen shows the stage with its row, never the header.
- **D111 — An organiser or admin can take the direction over (owner, 2026-12-05).** One who does
  not hold the direction of a live show sees "Take over the direction" in the stage's direction
  line; a click asks "Take over the direction?" and on "Yes, take over" the server moves the
  direction to them whether or not the holder is connected: the command `takeOver`, the event
  `tookOver`, the message `direction:takeOver` (naming the show only; the server takes the id and
  name from the session). The former holder's screen says "You no longer direct this show." and
  shows the stage as a viewer's, with the same button to take it back. Players and guests never
  see it. The kit has no confirm part, so the question is the game's own, as "End show" asks.
- **D112 — The development sign-in returns the same account for the same name and role (owner,
  2026-12-05).** It replaces D24's fresh account per sign-in: a second tab with the same name and
  role is the same person, another name or role another one, and a player's rank follows the
  latest sign-in. Only `POST /api/dev/sign-in` changes; the real sign-in is untouched, and the
  duplicate "Ada" accounts already in the development database are left as they are.
- **D113 — The stage follows the app's theme (owner, 2026-12-05).** The stage is drawn in the
  app's light or dark theme, not in one fixed look: a warm studio with a wooden floor in light, the
  website's night blue in dark, each with its spotlight. The studio's colours are tokens with a
  value per theme (`apps/web/src/stage/studio.css`).
- **D114 — The most cases is measured (owner, 2026-12-05).** The largest number of cases is as many
  as every sweep size shows within the kit's floors (all cases inside the arena, none over another,
  numbers at the text floor, targets at least 24 px), measured, and at most 99. Measured at the
  five sweep sizes, the binding one is 1024x600: it fits up to 36 cases and not 37 to 40. The
  maximum is 36, one source in the settings catalogue (`CASES_RANGE` in `packages/contracts`); the
  setup's limit and the setup form follow it, and stored settings above it are clamped when read.
  This lowers D3's 99. The default of 24 cases stays.
- **D115 — Every artifact has an image (owner, 2026-12-05).** An image from a fixed set of twelve
  (stone, key, crystal, acorn, blossom, sun, star, crown, leaf, snowflake, moon, bell). Defaults:
  the prize slots take stone, key, crystal, acorn, blossom, sun, star, crown in turn; the blank
  artifact takes the leaf. An admin may pick another per artifact, and one for the blank artifact,
  in the settings; a show copies them when it is created (D25).
- **D116 — Flights and openings vary per case (owner, 2026-12-05).** The settings' travel and
  opening durations stay the averages. Each case varies around them (0.65 to 1.35 times), with one
  of five flight paths and one of three ways of opening, all drawn from the show's id and the case
  number, so every viewer sees the same. Under reduced motion a case moves straight in 200 ms.
- **D117 — At least eight case models (owner, 2026-12-05).** The cases come in at least eight
  models, varied from case to case and fixed for a show. Ten are built (`stage/caseModels.css`,
  chosen by `stage/variety.ts` from the show's id and the case number).
- **D118 — The stage matches design C (owner, 2026-12-05).** On a phone the cases fill the arena's height in several rows and the arena scrolls down, not sideways, when more cases exist than fit; on the PC the half circle with tables stays. The prize plaques show prizes only, and the owner dot keeps the case's glow colour. The blossom and snowflake drawings stay as they are for now. Built: the case size is the largest at which all cases with their tables and plates stand apart (a function of the arena's box, not of the count), the plate always shows the name (ellipsis; D60's no-cut rule is replaced for the plate), and the most cases, measured again, is 25 (binding size 1024x600, both themes), which lowers D114's 36.

- **D119 — The PC stage does not scroll; more cases use the empty space (owner, 2026-12-05).** To fit more cases on a PC the empty space is used: the front case's hollow holds cases while no case is selected, tables get shorter legs where room is tight, and the prize row slims on low windows. On a phone the arena keeps scrolling down (D118). Owner names under opened cases show at least ten characters before an ellipsis. Built: two plans (idle over the whole arena, held clear of the front box, moved with an animation), the leg shortens from 0.62 to 0.25 case widths before a case shrinks, the prize row is one line per prize at 800 px height or less, plates are placed clear of case pictures and other plates (a later plate moves down, else all are cut a step), and the most cases, measured again, is 31 (binding size 1024x600, both themes; 1280x720 holds 50, 1920x950 99, the phones all). At 1024x600 the ten-character rule holds only where the count is modest; with the most cases plates are cut shorter (BACKLOG).

- **D120 — 30 cases fit on the PC stage at every PC size; a studio look (owner, 2026-12-05).** 30 cases fit on the PC stage at every PC size as the owner sees it (1920x950, 1280x720 and 1024x600, with the chat dock and call place), with no arena or page scrolling; on phones the arena keeps scrolling down (D118). The case may be taller than wide. The cases need not stand on single tables: one shared table, a continuous plinth or steps are allowed; the look should be as real as possible, like a TV studio. The case size is planned as if at least 30 cases stood on the stage. The flights to the front stay as they are. Built: a studio set behind the stage, three looks chosen by the catalogued setting "Stage look" (`presentation.stageLook`): steps (default), desk, tables; steps and desk stand the cases in rows (`rowsPlan.ts`), tables keep the half circles; every size is planned for at least 30 cases; the PC arena has no scroll bar and the stage takes what the screen leaves it; the cases' glide is a FLIP of `transform`; the empty case's artifact is opaque; the most cases is 32, bound by 1024x600 (D119's 31 lowered nothing: it rises by one). Measured numbers: docs/NIGHT-2026-12-03-kit-0.49.2.md, SC-N31 pieces 7 and 10. The three looks and their setting were removed again by D122.
- **D121 — The dev stack shows everything production shows (owner, 2026-12-05).** The dev stack shows the kit's chat dock and call place (with the same stand-ins the preview uses where no real service exists) and every other website-mode part. This replaces the earlier rule that dev runs without the chat strip, which is D105. Built: `pnpm dev` starts the kit's stand-in website on 5380 and proxies `/embed` to it (`apps/web/devSite.ts`).
- **D122 — The circle of single tables is the only stage look; a studio screen; 30 cases at every PC size (owner, 2026-12-06).** The stage look is the circle of single tables (concept C of SC-N31); the steps and desk looks and the setting "Stage look" are removed. The back wall is one large, softly glowing studio screen in the centre showing the game's emblem, with darker studio side walls and the spotlights. To fit 30 cases the circle may use three rings and shorter table legs where room is tight; where single tables still cannot fit 30 cases at a window size, the cases there stand on curved podiums that follow the same rings instead of tables. 30 cases fit at every PC size as the owner sees it (D120 stays). Built: `presentation.stageLook` is gone from the contracts, the catalogue, the admin form and the server (a stored `stageLook` in old settings or shows is ignored when read); the planner places every case (a layout that fits no ring falls back to plain rows on a growing arena, never to the arena's centre); rings are superellipses that grow boxier on a low and wide stage, step in across and up apart, and an inner ring gives up only the slots that touch an outer one; up to three rings; the PC floor of a case is 40 px on tables and 36 px on podiums (`PODIUM_LEAST`); the top ring keeps headroom for an opened lid; podiums are drawn by `podium.ts` and `Podiums.tsx`; the most cases stays 32 (33 fails at 1024x600 beside the front case). Measured numbers: docs/NIGHT-2026-12-03-kit-0.49.2.md, SC-N32. 2026-12-06 (later, SC-N33): the emblem on the studio screen is drawn at an opacity of 0.15 in both themes, its size as built, so the cases, numbers and plates stay clearly in front (one value, `--set-emblem` in `studioSet.css`). Known faults are fixed before the owner's test.
- **D123 — The full sweep runs on GitHub, not on the owner's PC (owner, 2026-12-06).** The full sweep runs on GitHub, never on the owner's PC (the owner rule of 2026-11-23: full checks on GitHub only). It runs only at the end of a chain that changes screens. On the PC only narrowed re-checks of what a fix can change run (`SK_SWEEP_CHECKS`, `SK_SWEEP_ONLY`). All five game repositories are public, so the standard GitHub-hosted runners cost nothing. The sweep runs in three parts side by side since 2026-12-06 (kit v0.54.0, K145: `SK_SWEEP_SHARD=i/n`, a summary job merges the parts; the parts make it faster, not cheaper). Built: `.github/workflows/sweep.yml` (on master since PR #12) is started by hand only (`gh workflow run sweep.yml --ref <branch>`), three jobs on `ubuntu-latest` with a timeout of 60 minutes each and a summary job, on the same website-mode stack with the chat dock as the e2e job; it uploads the report and the pictures and fails on findings; the nightly run on master is gone.
- **D124 — Check tiers and knip (owner, 2026-12-06; adopted 2026-12-07).** What runs where follows the
  kit HANDBOOK's four check tiers (K150): locally only the touched files' lint and format, the
  typecheck and the touched packages' fast tests; per pull request the full checks on GitHub, a
  docs-only change running only the docs and security jobs, the production image built and scanned
  only when a Dockerfile, a compose file or the lockfile changed; nightly the whole browser suite, the
  image and knip; before a production release everything, the sweep included. Sabotage proofs only
  for the security tests the tiers name. knip (K151) reports unused files, exports and dependencies
  nightly and is never a check of a change. Built: CLAUDE.md "Check tiers"; `.github/workflows/ci.yml`
  job `changes` (the kit's changes.yml at v0.56.0); the image's steps in `.github/actions/image`, run by
  `ci.yml` and nightly by `browsers.yml`; `knip.json` and `.github/workflows/knip.yml` (knip 6.49.0).

## 2026-12-07, task SC-N38: the stage of design D5/D6

- **D125 — The stage of design D5/D6 (owner, 2026-12-07).** The PC stage is the one of the design
  pictures D5 and D6 (approved 2026-12-07): a back wall with a framed screen, a truss with lamps and
  light cones and two glowing pillars; a raised lower level with a curved front edge, a glowing light
  strip, a front face and a lit spot in the front's middle; a curved bench along the back holding the
  back row, the front row on the lower level. On selection the back row never moves; only the front
  row makes room. The label stands under the front case. The owner's badge shows the kit's season
  figure of the found artifact (all four when the artifact has no single season) with the owner's
  name. Built: `StageSet.tsx` and `stageSet.css` draw the set from the plan (the old `StudioSet` stays
  the phone's backdrop); `rowsPlan.ts` and `rowsShape.ts` replace the rings and the podiums of D122:
  round(N x 14/30) cases on the bench, the rest in front, evenly spaced on arcs and planned for
  max(N, 30); legs shorten first, then the cases stand bare (36 px least), then they shrink; only where
  even that does not fit does the set give way, first the screen, then the room over the back row for
  the risen artifact, then the plates' ten characters (`level` 1 to 3). With a case at the front the
  front row moves out in its own order, x' = sign(dx) (C + |dx| / L (L - C)). The risen gem is at
  most 0.6 front-case widths; the label and the meaning stand under the case; `OwnerBadge.tsx`
  replaces the lower third at the "Owner" step (the ceremony keeps its caption). The plates drop by
  whole lines. 30 cases keep every rule but the screen at 1920x950 and 1280x720 (the most there: 62
  and 34); at 1024x600 no count does, so the most cases stays 32 (needs the owner's word, the sheet's
  SC-N38 section).

## 2026-12-07, task SC-N39: the stage of design F

- **D126 — The stage of design F (owner, 2026-12-07).** No tables on any size. One composition for
  every PC size, scaled to the arena's box. The prize row is slim: one line of up to 10 prizes, never a
  sideways scroll on a PC; on a phone it swipes sideways. While a case is open nothing moves but the
  front row making room: the back row and the prize row stay. The front case is 1.7 times a row case;
  its lid and artifact may reach into the dimmed back row, its body and label never cover a case. On a
  phone the prize row stays above the stage while the cases scroll down; each plaque shows the dot, the
  number and the state ("in play", "owner next", or the winner's name once revealed), more prizes
  swipe sideways, a tap shows the full name. D125 stays otherwise. Built: `rowsShape.ts` holds the
  composition in fractions of the arena's height H (the screen on the wall to 0.26 H, up to 0.30 H
  where the back row leaves room, at most 0.42 W; the bench's back edge at 0.415 H; the back row's feet
  at 0.44 H, the front row's at 0.64 H; the front case on the spot at 0.72 H; the lit edge at 0.90 H;
  the rows 0.08 H lower at their ends; round(N x 14/30) cases on the bench across 0.84 W, the rest
  across 0.90 W); `rowsPlan.ts` sizes a case as the least of 0.78 of the front pitch, 0.155 H of closed
  height and the widths that keep the front case and the moved-out front row apart, planned for
  max(N, 30); the back row's plates stand over their cases; `caseBox.ts` and `CaseToken.tsx` have no
  tables (a case stands over its shadow). The prize row (`Plaques.tsx`, `usePlaqueFit.ts`) is a grid
  of plaques with a dot in the season colour, the number, the name and the state, balanced lines where
  more do not fit, at most two on a PC (one on a screen under 700 px high), the rest scrolling down in
  the row; a plaque narrower than its text shows the short form; the commitment stays at its end. The
  phone (`phonePlan.ts`) has rows of five on shelves, the screen scrolls, and the front case with the
  owner's badge stands over the dimmed rows in sight (a sticky front layer). The owner's badge on a PC
  follows the stage's height. The most cases is 36 (`CASES_RANGE.max`, measured at every PC sweep size
  with the plan's geometry; 900x800 binds).

## 2026-12-07, task SC-N40: five fixes on the stage of design F

- **D127 — The pill, the spread, the plates (owner, 2026-12-07).** The meaning pill under the front case
  is no larger than the artifact's name label. The case size stays planned for at least 30 cases (D120),
  but the cases always spread over the rows' full spans. Each owner plate stands directly under its own
  case. The name text is at least the kit's small text token, not the floor. Built: `front.css` gives
  the label and the meaning one rule (the body text token, 16 px and 19 px high at 1920x950, 1280x720 and
  1024x600; the meaning was 20 px and 40 px high); `rowsPlan.ts` gives each row the pitch of its own
  count, so the outermost cases stand at the spans' ends (the bench 0.84 W, the front row 0.90 W); a
  plate's top stands at most 0.15 closed-case heights under its case, centred, in both rows
  (`plates.ts`); a plate that meets another case, plate, the front case or a wall grows narrower, never
  moves aside; where a back-row plate would reach a front-row case the back row rises and then the front
  row lowers, each by at most 0.03 H (`rowsShape.ts` `SHIFT_MOST`); the back row is drawn over the front
  row; the name takes `--sk-fit-font-size-small` (14 px at a 16 px root; the kit has no `-sm` token).

## 2026-12-08, task SC-N41: every size proved, lids clear, staggered plates, the player figure

- **D128 — Lids, plates, kit v0.57.0, the player figure (owner, 2026-12-08).** The name text on the owner
  plates stays at `--sk-fit-font-size-small`. Opened lids never cover another case: the rows may move
  apart as far as the lids need (the 0.03 H limit of D127 is lifted for this). Where neighbouring plates
  are too narrow for ten characters, they stand alternately higher and lower (staggered), so each shows at
  least ten characters. Renovate #18 is not merged on master; the range `>=7.1.0 <9` for cross-spawn is
  taken onto master instead. Kit v0.57.0 is adopted now. The player figure from the website (kit v0.57.0,
  K153) is shown wherever Cases shows a player; on the opened case's owner tag the owner's player figure
  replaces the season figure; the small owner plates under the cases on the stage show no figure (name
  only, the ten-character rule stays). Built: `caseBox.ts` holds `LID_HALF` (0.56 picture widths, the
  painted lid's half width) and the widest plate (8.2 em of the small text token); `rowsShift.ts`
  (`heldClear`) lifts the back row, with no limit but the arena's top less the lid's rise and 3 px, and
  lowers the front row until no lid reaches another case; `rowsPlan.ts` picks the first way of making
  room (rise, smaller cases, plates) whose plan for max(N, 30) fits, so the case size stays one for
  every count (D120); `plates.ts` (`platesFor`, `lowPlates`) drops every second plate of a row by a
  line where neighbours leave fewer than ten characters, and `phonePlan.ts` does the same on the phone
  (at most five to a shelf); the plan says `data-fits` on `.arena-scroll`. Master took the cross-spawn
  range in PR #21. The route copies `X-Acting-User-Figure` from the authorize answer and clears a forged
  one (`ops/lib/route.sh`, through the kit's `SK_ROUTE_IDENTITY_HEADERS`); the server keeps the figure the
  kit read with each sign-in (`accounts.figure`, migration 0006), and else draws the member's random
  figure (`randomFigure` of the website user id, of the account id for a standalone account); the views
  carry it exactly where the name is shown (`projection.ts`), the data download holds it; the web draws
  it only with the kit's `Figure` (`lib/PlayerFigure.tsx`): a bust beside the name in the prize row, the
  players, the registration board, the chronicle and the result, the whole figure in the owner tag's medal
  and, laughing, in the ceremony's lower third. `e2e/stageSizes.spec.ts` proves it at six sizes.

## 2026-12-08, task SC-N42: kit v0.57.1, half-open lids, the template kept

- **D129 — Kit v0.57.1, half-open lids, the template at every PC size (owner, 2026-12-08).** Kit v0.57.1
  (the security fix of the route's identity headers, K154) is adopted before any other work. Opened cases
  standing back in their row show their lid only half open, the artifact still visible; only the case at
  the front opens fully. The composition of the approved template (D126) stays at every PC size and is
  never given up to make room. The stage's old dev and preview processes on ports 3970, 5470, 3991, 5486
  and 4420 may be stopped. Built: the route takes the kit's ten identity headers (`ops/lib/route.sh` has
  no list of its own; `ops/test/installer.test.sh` checks the ten on nginx and Caddy); `caseReach.ts`
  computes how far a lid, the lip, the handle and the gem reach above a case's foot from the drawing's
  CSS (half open in the rows, `ROW_LID_DEG`); `rowsPlan.ts` keeps both rows within 0.015 H of their lines
  and the screen's bottom between 0.26 and 0.30 H, and plans the front case at 1.7 row cases; a plate
  stands at most 3 px under its case, a staggered low plate one plate line under its neighbours' plates
  (`plates.ts`); the owner tag (name at the lead size, whole figure in its circle) stands at the lower
  left, else centred below the front case, clear of every case and plate (`ownerTag.ts`, `rowsShift.ts`);
  `e2e/stageSizes.spec.ts` holds all 72 views to every assertion with no exemption.
- **D130 — Ajar lids in the rows, the rows part by what they need, one style for every PC size (owner,
  2026-12-08).** A case that was opened and stands back in its row shows its lid only slightly ajar, with a
  narrow glowing gap, so it is clear at once that it was opened; only the case at the front opens fully.
  This replaces the half-open lid of D129. It holds for every size, with no size-specific rule. On a PC
  there is one style for every size, only scaled; the phone keeps its own layout. Variant b for 1024x600
  (D126) is dropped: at every PC size, opening a case keeps the back row in place and the front row makes
  room (x' = sign(dx)(C + |dx|/L(L-C))), the front case 1.7 times a row case. The template's row lines
  (feet at 0.44 H and 0.64 H) are the least distance between the rows: where the back row's plates and the
  ajar lids need more, the rows part by exactly what they need, by the same rule at every size, the
  screen's bottom staying at least 0.26 H. The all-sizes test allows no overlap at any size. Background
  (fact of 2026-12-08): the template for the smaller PC sizes had been drawn without owner plates and
  opened cases; with half-open lids the band between the rows could not hold the back row's plates at
  1280x720 (24, 30 cases), 1024x600 and 900x800 (SC-N42). Built: a row case's lid stands at 18 degrees
  (`ROW_LID_DEG`, its free edge at most 0.2 case widths up, `caseReach.ts` `lidRise`), the glow in the
  gap, the artifact's gem out of sight; `rowsPlan.ts` `partOf` parts the rows beyond their play by
  exactly the back row's reach into the front row's lids, the back row up as far as the screen keeps
  0.26 H and the front row down by the rest; variant b, the dev ways of SC-N43's first build and the
  low-window gem rules on the PC are gone; `e2e/stageSizes.spec.ts` adds the pill's text size, the kit's
  least text size and the screen's 0.26 H, and allows nothing over anything else.
- **D131 — The owner tag scales with the screen, the front case on the free floor (owner, 2026-12-08).**
  The owner tag scales with the screen like everything else: one size rule for every PC size. It fits on
  the floor beside the front case and never covers a case or plate. When a case is opened, the front case
  (1.7 times a row case) stands centred on the free floor in front of the front row; the rows stay dimmed.
  The front row makes room only where the front case would otherwise cover a front-row case or plate, and
  only as far as needed: x' = sign(dx)(C + |dx|/L(L-C)), with C as small as suffices; where the floor is
  enough, nothing moves. The front case's lid and artifact may lie over the dimmed rows, never over the
  owner tag. Its labels stay on the floor and inside the arena. The phone keeps its own layout.
  Owner decision of 2026-12-08: while a case stands open at the front, the front case (with its lid,
  artifact and labels) and the owner tag may lie over the dimmed rows' cases and plates behind them; nothing
  else may cover anything, and when the case goes back, every plate is free again. One rule for every PC
  size; the plates keep at least ten characters wherever they are not covered by the front case or the
  owner tag.
  Kit rule K155 (owner, 2026-12-08, every game): no game-own rule for a particular window size or text
  size. A game scales with the window and the root font through the kit's fit, tokens and frames; it
  writes no media query, container query, window measure, breakpoint or fixed px of its own for a width,
  height or text size. Allowed are the kit's shared switch points (the phone layout under 900 px or
  portrait and its steps; the low strip under 760 px high; "Signed in as" from 1600 px; the result's two
  columns from 900 px) and the kit's two choices, `foldBelow` and `--sk-dock-low-height` (100 to 190 px);
  a new shared switch point is asked of the kit, never built in a game. Built: the row cases at the
  template's rule (`rowsPlan.ts` `mostFor`) at every PC size, also where no plan fits (`rowsSearch.ts`);
  the front case's body on the floor (`frontBox.ts` `FRONT_FACE`, `rowsShift.ts` `frontOf`), the front row
  moved by the least C (`rowsShift.ts` `roomFor`); the tag beside the front case's labels
  (`ownerTag.ts` `tagBeside`, `rowsShift.ts` `tagOf`), its medal a share of the arena's height
  (`tagMedal`), its texts in the kit's fit sizes, the name on one line with an ellipsis (in place of D60's
  wrap); the stage's container query (the medal's `22cqh`) is gone. The game-own size rules that were
  already there stay until the owner decides (SC-N44 report, "K155 findings").
- **D132 — Every repository keeps docs/HOW-TO-CHECK.md (owner, 2026-12-09, every game).** Every
  repository keeps `docs/HOW-TO-CHECK.md` with the exact, copyable way to run each check. Claude Code
  reads it before the first check of a task and writes into it, in the same commit, every check it had
  to search for, guess or retry.
- **D133 — The front case stands up into the front row; plates keep ten characters on up to three levels (owner, 2026-12-09).**
  Following the owner's yes of 2026-12-08 (the front case and the owner tag may lie over the dimmed rows while
  a case is open): the front case's body no longer has to stand in front of the front row's feet line. It may
  stand up into the dimmed front row, as far as needed so that the front case at 1.7 times a row case and
  its labels ("Fallen Leaf", "No prize") fit inside the arena. This replaces that part of D131. Every owner
  plate in the rows shows at least ten characters, always; plates are never shortened below that. Plates
  stagger on up to three levels (alternating) to make room; where three levels are still not enough, the row
  cases shrink below the template's rule, only by what the plates need. One rule for every PC size; the
  plate stays directly under its own case (D127), each level at most one plate line lower than the one above.
- **D134 — More height for the stage; row cases sized for the show's own number of cases (owner, 2026-12-09).**
  The stage screen sets the kit's docked chat strip lower (`--sk-dock-strip-height`, about 120 px; the chat
  stays visible and scrolls), so the stage gains height at every size; the other screens keep the kit's
  default. Row cases are sized for the show's real number of cases (fewer cases, larger cases; 30 cases
  unchanged), by the same rule at every size. This replaces the cap at 30 cases of D120. Ten characters per
  plate stay (D133).
- **D135 — The studio screen yields before the row cases shrink (owner, 2026-12-09).** Where the arena is too
  low for the row cases at the template's rule with their ten-character plates (D133), the studio screen yields
  first: it gets lower, and where that is not enough it is left out (the back wall, its lights and side walls
  stay); only then do the row cases shrink below the rule. The rows' lines move up into the room the screen
  frees; the back row never stands where the screen still is. Where there is room, the screen stays as in the
  template (bottom at 0.26 H, at most 0.30 H). One rule for every PC size; the phone keeps its own layout.
  The order of giving way and the screen's least height are D143's (2026-12-12).
- **D136 — The owner's findings of 2026-12-09 and kit v0.60.0 (owner, 2026-12-09).**
  1. The light cones always stand in front of the studio screen.
  2. An opened case shows a brighter glow past its lid and a small artifact symbol on the case front beside
     the number.
  3. The prize row always shows each prize's name; on phones it may be swiped.
  4. Plates show as many characters as fit, at least ten.
  5. The owner tag shows no "Rank 0".
  6. 1920x950 with 24 cases: the empty floor stays.
  7. The cause of the scrollbar at about 1920x990 with the preview bar is to be found.
  8. An empty players panel says "No players have joined yet".
  9. The start screen fits a PC window without scroll or oversized text; while the show is live it shows the
     show's name with "Live now", not "The next show".
  10. Kit v0.60.0: every screen meant to fit shows everything in one view, without a scrollbar, at every
      desktop window from 1024x600 up, at any browser zoom and display scale; text never below 14 px; the
      docked strip stays 100 to 190 px; a screen scrolls only in the phone layout or below 1024x600
      (`data-sk-fit="scroll"`). After v0.60.0 the kit's sizes and layout are frozen until production: new size
      or layout wishes are collected, not built; a real defect is still fixed. Until v0.60.0 is released the
      game builds no size fix of its own (point 7 and the fit part of point 9 wait for it).
- **D137 — The show's name, no rank 0, the artifact sign and the front's labels (owner, 2026-12-10); the kit's
  answers of 2026-12-10.**
  1. Every show gets an optional name in the admin form (at most 40 characters); where it is empty the screens
     keep the season name ("Winter show"). The name stands on the start card, the stage's top line, the
     opening's title, the admin's list, the chronicle and the result.
  2. No "rank 0" anywhere for a player without a rank, the header's signed-in line included.
  3. The artifact sign on an opened case stands clear of the case number.
  4. The phone's front labels show each fact once.
  5. Kit answer: the start screen with the registration board (1386 px of content in 664 px) does not fit with
     v0.60.0 either (832 px even at the 0.6 floor); it is Cases' layout: the list that grows with the number of
     players goes into its own box that scrolls inside, the kit's ScrollBox, so the screen itself fits. This is
     no game-own size rule (K155): the box takes the space left, no breakpoint.
  6. Kit answer: the start card cut by the docked strip at 1280x720 is covered by v0.60.0's guarantee; checked
     again after the adoption.
  7. Kit answer: the sk-preview's 56 px bar stays a kit finding for the kit's tools; until it is fixed "fits" is
     judged at the window size the game gets inside the preview (934 px high at a 990 px browser window).
  8. Kit v0.60.0 is released (tag `v0.60.0`, seasonal-kit master `4b6eadf`; its proof passes all 23 cases,
     1280x630 and 1279x663 at Windows 150 % included). v0.60.1 follows (the app header grows on large windows
     too); games adopt v0.60.1, not v0.60.0. After v0.60.1 the kit's sizes and layout are frozen until a game is
     in production; new size or layout wishes go out as "Kit finding (after the freeze)", a real defect is still
     fixed. A screen the probe reports as `fitScrolls` is a finding for the game's own screen design.
  9. Every game (owner, 2026-12-10): the two 150 % windows (1280x630 and 1279x663 at devicePixelRatio 1.5) run only
     in the nightly sweep and in the one full sweep at the end of a large rebuild or an adoption, never on every
     push or pull request; every other run keeps to the few standard check sizes. The kit's fit proof covers the
     windows in between once for every game; no game scans more sizes. In Cases they are in `e2e/windows.ts` only
     with `SK_WINDOWS_150=1`, and the nightly job `windows-150` (`.github/workflows/browsers.yml`) sets it.
     This task stays on kit v0.60.1; v0.60.2 follows in the next task.
- **D138 — The "All shows" panel and the contact sheets (owner, 2026-12-10).** The "All shows" panel on the start
  screen may show only part of its list, with the kit's "More below" fade, and scroll inside its box, so that the
  start screen fits its window. The look-through is reviewed through contact sheets (`pnpm sheets`, HOW-TO-CHECK),
  so that every picture is seen.
- **D139 — The 600 px window, the phone prize row, the kit's next release (owner, 2026-12-11).** The 3.6 px of
  the invisible box above the top row at 1024x600 with 30 cases stays; nothing visible is cut (BACKLOG 113
  closed). The docked strip on the stage stays at 120 px and the screen yields on low windows (BACKLOG 108
  closed). On phones the prize row is swiped sideways (D136 point 3) and shows a visible cue that there is
  more. Kit v0.60.3 is being built (kit note of 2026-12-11): the kit tests it against all three games' sweeps,
  fixes every finding whose cause is in the kit and then sends each game one complete list of the findings whose
  cause is in the game. Until v0.60.3 is released no game sends single kit findings about the fit, the probe, the
  scroll box or the preview; v0.60.3 is adopted in the task after SC-N51, with the kit's list.
- **D140 — Kit v0.60.3 adopted, the phone plaques (2026-12-11).** Kit v0.60.3 (`5b31c3e`) is adopted. The kit's
  trace of a collapsed `.plaque-body` (14 x 747 px at a 32 px root font on 320x568 and 390x844) does not occur on
  this tree: at both phone windows, both root fonts, with 12 and 30 cases, on the idle, selected, open and owner
  screens the least plaque is 119.7 px, none is wider than 85 % of its row, none has text cut, and the narrowed
  probe sweep of those screens passes. The plaque rules (`plaques.css`) are unchanged; `e2e/phonePlaques.spec.ts`
  holds the numbers (at least 40 px, at most 85 % of the row, text whole, no word broken mid-letters at the
  default font). The kit's strip has a line of its own at the end of a scroll box only; at rest it still lies over what stands at the
  box's foot, so the two phone layout rules of SC-N51 (the ceremony's one-line rows, the front layer's side-by-side
  caption) stay: without them "See the result" lay wholly under the strip at 320x568 and the owner's badge left the
  stage (all-sizes finding "front badge").
- **D141 — "All shows" keeps room for two rows (2026-12-11).** On the start page of a desktop window the lobby's
  panel is never lower than its heading, its padding and the room for two list rows, and, where three or more
  shows are listed, the kit's "More below" line; a list of two rows asks for two rows, of one for one. The room is
  counted in rem from the row's own height (two lines of its text, the gap and the rule under it: 55 px at a 16 px
  root font), never from the window. The show card gives way first through the kit's fit (smaller title, never under
  the kit's floors); where the card is at its floor and still over its box (the kit's fit mark `scroll`), it is as
  high as its words and the page scrolls as a whole (the kit's last resort, K168), on the board's screen as well as
  without it. The windows where the page scrolls are listed in the SC-N53 report. `e2e/lobbyRoom.spec.ts` holds the
  room (two whole rows at rest, or all of a shorter list) at every window, root font and start state; the
  `startFits` spec allows the page to scroll only where the card is at its floor. Since kit v0.60.5 (2026-12-12) the
  room follows the kit's strip (the small text's size plus one `--sk-space-1`, 1.375rem at a 16 px root font); the
  lobby no longer sets its own strip height. At 1024x600 the start page may scroll as a whole when the card
  and "All shows" (two rows) do not both fit: this is the last step above, not a fault (owner, 2026-12-14);
  the sweep's expectations declare it (`e2e/screens.spec.ts`).
- **D142 — Words stay whole at a large root font (2026-12-12).** At a 16 px and a 32 px root font, at 1920x950, 1280x720, 1024x600, 390x844 and 320x568, a word is broken inside only where that single word is wider than its whole box, and nothing runs over its box sideways. The game uses `overflow-wrap: break-word` (never `anywhere`, which lowers a box's least width to one letter and lets its neighbours take the room), gives boxes the least width they need in rem (`min(Nrem, 100%)`) or lets their rows wrap, and uses no media or container query, no window measure and no fixed pixel for a width, height or font size (K155). A phone plaque row that is at least half of the stage's scroll area is not pinned (`data-plaques="free"`), so the board can be reached by scrolling. A commitment string that cannot wrap is cut with an ellipsis and its full value stays in the title of its line. The "All shows" room of D141 is unchanged and no room is made for the kit's "More below" strip beyond it.
- **D143 — The order of giving way on the stage, the screen's floor (owner, 2026-12-12; extends D134 and D135).**
  Where the PC stage lacks height, each step is used up before the next: the docked chat strip gets lower, never
  under the kit's least height (100 px; the stage's set height stays 120 px where there is room, D134); the studio
  screen gets lower in its own proportions, down to half its full height (its height where the stage has room);
  below half it is not shown and its space goes to the cases; only then do the row cases get smaller (D135). The
  screen is at least half its full height or absent.
- **D144 — No front edge, no reserve under the rows, a small gap to the chat (owner, 2026-12-12).** The PC stage
  has no front edge (rim and lip under the cases) and runs to its box's bottom; nothing is kept free under the
  lowest name line: the rows stand on the stage's bottom. The gap between the host bar (for a player, the stage)
  and the chat strip is the kit's smallest spacing token (`--sk-space-1`). The front case keeps its spot and may
  lie over the dimmed rows and plates.
- **D145 — The stage's fit does not grow (owner, 2026-12-12).** The stage screen's fit passes the kit's
  `grow: false`, for every role: a player's stage, which has no host bar, is not drawn larger than at scale 1.
  Only the stage; every other screen keeps the kit's default. Shrinking, the floors, the reader's root font and
  the 44 px targets are unchanged, and D143 and D144 stand.
- **D146 — A played match proves a change of a screen (kit K171, adopted 2026-12-13).** Kit v0.61.0 is
  adopted: the played demo show (`pnpm play`) with its hard cases, the stop-point rule for every part that
  shrinks or grows (HOW-TO-CHECK 24), and the nightly played match.
- **D147 — A list box shows whole rows only (kit K173, adopted 2026-12-13).** Kit v0.62.0 is adopted:
  `wholeRows` on the registration board's and the lobby's scroll boxes. No rule of its own here.
- **D148 — The winners stand whole on the result page's first part (2026-12-13).** One layout for every
  window, no size rule: in the grid of cases the number stands beside the gem and a prize's name under
  both; a prize row has its case in the first line and the owner on a line of their own. The kit's fit is
  not switched on for this frame: with "All cases" below the first part it goes to its floor at every size.
- **D149 — The demo show waits for the played match (2026-12-13).** Before its registration closes, before
  its first opening and before the show ends, the demo stays until its state has been asked for twice
  during that part. Only the played match asks; for a person who pressed the button nothing waits.
- **D150 — The prize plaques follow the ceremony (2026-12-13).** During the ceremony a prize's plaque shows
  its case and owner (or "not won") from the step that reveals the prize, and "in play" until then, for
  every role and window. A prize found during the show keeps its plaque; where the show ended on an open
  case before its "Owner" step, that plaque says "owner next" until the ceremony shows the prize.
- **D151 — Each size and behaviour is set in one place (2026-12-13).** The repair audit's places are
  rebuilt at their cause, with the look unchanged: the PC placement of the front case, the opening, the
  ceremony, the lower third and the arena is marked for the desktop view; a phone's plaques are short by
  the script's mark; the result's reveal lays out its own cells; one rule breaks over-long words; the show
  row's panel lies in the stage's grid row and is at most as high as the stage, and no header height is
  measured; the stage's strip height stands once (`CHAT_FULL`).
- **D152 — "All shows" counts its two rows from the rows (2026-12-13; changes the counting of D141).**
  The panel's least height is its chrome, its first two rows as they are drawn and, where more follow, the
  kit's "More below" line; before, a row was counted as 3.5 rem. The kit has no least rows for a list box,
  so the measure is the game's, under `packages/ui/src/pending/` (BACKLOG 126).
- **D153 — Owner plates are placed by the real names (owner, 2026-12-13).** A plate is placed when its owner
  is revealed: it takes the highest level at which its real width meets no plate already standing, and plates
  that stand keep their places. Nothing is placed or reserved per case before that. The rows' room for the
  levels is planned as before, so no case or row moves (a level no plate stands on stays empty, and the
  lowest name line that much above the stage's bottom; D144 holds for the planned lines); where no level is
  free, D133's last step applies and the show is planned once more with one level more. A plate takes at most
  the width that leaves its row's neighbours a level each (two case places less the gap, one on a row of one
  level), so that an owner revealed later, in any order, finds one.
- **D154 — "Auto" in the host bar (owner, 2026-12-13).** A checkbox left of the status text, off by
  default, set until the host unticks it; a new host after "Hand over" starts with it off. While it is set,
  the Owner step follows Open and "Back to stage" follows the Owner step, each after the show's pause (a
  setting in seconds, default 3, 1 to 15, one value for both); the client sends the buttons' commands.
  Pressing a step early goes on at once and drops its timer, unticking drops the waiting step, and leaving
  the stage or the show's end stops the timers.
- **D155 — Ten characters of a name always show (owner, 2026-12-14).** Where a player's name is shortened
  for lack of room, at least its first ten characters are visible; a name of ten characters or fewer is
  always whole. What follows may end in an ellipsis, the full name as tooltip and accessible name. One
  shared part does it (`apps/web/src/lib/PlayerName.tsx`), and a place that sizes its room by a name asks
  that part for its least width.
- **D156 — Stop points of the prize plaques and the owner medal (owner, 2026-12-13).** A prize plaque shows
  at least the first ten characters of its winner's name. The owner badge's medal is never smaller than the
  largest text of a case's number.
- **D157 — An opened case is clearly opened (owner, 2026-12-13; widens D130's gap, changes D136's light).**
  An opened case in its row is grey and a little dimmer, its number readable; only closed cases glow. Its
  lid stands further open (24 degrees, before 18), never reaching the plate line or the row above, and the
  artifact's symbol on its front is larger, inside the front. The case at the front, the ceremony and the
  result keep their look.
- **D158 — The owner badge's medal follows the badge (owner, 2026-12-14; replaces D131's share of the arena
  for the medal).** The medal's size comes from the badge's own text, between two stops: never smaller than
  the largest text of a case's number, never larger than the name line. Built as the height of the name
  plate (its two lines, gap and padding) at every window and on a phone; the name line is read as that plate.
- **D159 — Nothing tells an opened case's outcome before its artifact has risen (owner, 2026-12-14).**
  From "Open" until the front case's artifact has risen, the counts of cases and prizes left, the prize
  plaques, the confetti, the prize's cue, the name and the meaning are as before "Open"; then all change
  together, for every role and window, by hand or with "Auto". The moment is the end of the artifact's own
  rise (`apps/web/src/stage/reveal.ts`); with motion off it is at once. The opening's meaning phase (0.85
  to 1 of the duration) ends with it. The screen reader still hears the artifact at "Open" (D52).
- **D160 — The working routine (owner, 2026-12-14).** A fault found during the work is fixed right away, not
  reported; a report is made only when no known fault is left. Cosmetic faults are faults and are fixed too.
  A new fault is first checked against the last change; if that caused it, the change is reworked so that the
  old fault stays fixed and the new one is gone, never patched over. Before a spot is repaired its git history
  is read: repaired more than once, it is reworked at its cause (known: the registration page, the ceremony
  name plates). After each change the small test is what changed: the unit tests of the touched files and that
  screen at the three windows (1280x630 and 1279x663 at 150 %, 390x844). One larger test comes at the end, with
  every listed screen opened directly. No played matches and no long runs; one game's test at a time on the
  owner's PC, cores left free. What needs the owner (whether something is meant, or a change of how a screen
  looks by design) does not stop the work: it is left and listed at the end with picture and proposal.
- **D161 — Kit v0.64.0 and version 1.3.0 (2026-12-15).** Kit v0.64.0 is adopted in place of v0.63.2. The
  game's own `overflow-y` on the kit's docked main part and its `overflow-wrap` for the reveal's names are gone:
  the kit does both. The branch `kit/v0.44-adoption` is merged as `1.3.0`. What Cases still shows that lies in
  a kit part goes to the kit; Cases adds no rule against it.
- **D162 — What stays, as it is (owner, 2026-12-15).** The owner plate ("Case N belongs to …") may lie over
  names and cases and stays as it is. At the end of the ceremony the names stay on two levels as today and a
  prize card may cover a name plate; nothing changes there. The stage screen's emblem stays as it is.
- **D163 — The result grid's cells are all the same height (owner, 2026-12-15).** Every cell carries the
  number, the gem and, for a winner, the gold ring. A prize's name is not inside a grid cell.
- **D164 — Loading shows "Loading…" (owner, 2026-12-15).** The stage, while it loads, shows "Loading…"
  centred on the stage area in place of a blank page.
- **D165 — The guest's sign-in box shows all its content (owner, 2026-12-15).** Fields, button, "Create an
  account" and "Forgotten password" are all visible, with no scrolling and no "More below", at 1280x630 and
  1279x663 at 150 % and at 390x844.
- **D166 — The glide stutter is measured first (owner, 2026-12-15).** It is measured on an unloaded machine
  before anything is changed; the numbers go to `docs/notes`.
- **D167 — The front case may stand over another case's number (owner, 2026-12-15).** The case that comes to
  the front when opened may stand over another case's number (case 18 at 24 cases, 1280x630) for as long as it
  stands in front, as the owner plate does (D162). No planner rule changes.
- **D168 — A guest's column beside the board (owner, 2026-12-15).** On a PC with a board, a guest's column holds
  the sign-in box and the lobby; the current show's card is not drawn there, because the lobby's first row names
  the same show. The card and the development form are not rendered there (React knows the view), not drawn and then hidden
  by CSS. The header's development
  sign-in stays.
- **D169 — Covers that show only for a while stay (owner, 2026-12-15).** These covers stay as they are, because they
  show only for a while: an opened case's artifact beside and touching its own number; the opened lid's lip over a
  number while it moves; the "See the result" button over a name while it appears; the prize band "Prize N · case N
  · name" over numbers and names during play. Of the covers, before D169 only the owner plate and the prize cards
  at the ceremony's end were decided (D162). BACKLOG 143 is closed for these kinds.
- **D170 — The development guest page stays (owner, 2026-12-15).** In the development build, a guest's start page at
  1280x630 without the board scrolls under the development sign-in form; it stays as it is. A production build has
  no such form. BACKLOG 144 is closed.
- **D171 — Nightly runs check the current state, and every task starts with them (owner, 2026-12-15).** (Numbered
  D171 because the open branch `fix/sc-n67` already holds D162 to D170; master has none between.)
  (a) Every nightly workflow (the browser suite in every supported browser, the played match, the layout sweep, the
  security and quality jobs) runs on `master` with the kit version `master` uses. A change of the kit version moves
  every workflow pin that names a kit version (`play.yml`'s and `ci.yml`'s reusable workflows of
  `weudlll-cyber/seasonal-kit`) in the same change; Renovate keeps those pins current together with the package pin.
  (b) Every task starts with the last nightly runs: before any other work `gh run list` per scheduled workflow;
  anything red, or a finding a nightly run lists, goes on that task's fault list and is fixed under the working
  routine (D160); a run that could not run at all (install, timeout, runner) is an obstacle and is removed.
  Built with it: the sweep runs nightly on master as well (it keeps D123's "on GitHub, never on the PC"; D123's "the
  nightly run on master is gone" no longer holds), `ci.yml` runs every job nightly (the dependency audit, osv-scanner and
  gitleaks among them), `static.yml` is the kit's nightly static analysis; CodeQL stays weekly as the kit's own is.
- **D172 — The opening card's "Begin" may lie over a case's number (owner, 2026-12-16).** At the show's opening the card's
  "Begin" button may lie over a case's number (case 18 at 1920x950); the card is a veil that goes away when the show
  begins. The sweep declares it in `e2e/sweepKnown.ts`.
- **D173 — A confetti piece may lie over a case's number (owner, 2026-12-16).** At the end of the ceremony a confetti piece
  may lie for a moment over a case's number (case 13). The sweep declares it in `e2e/sweepKnown.ts`.
- **D174 — The test rule (owner, 2026-12-16).** After a change only a small test of exactly what changed: the unit tests of
  the touched files and the changed part on one screen in one window. Once, at the end of a task, the screens it touched at
  the owner's three windows, every picture in full size; a fault seen only in another browser or size is checked once there.
  Other sizes and browsers are the nightly runs' job. No second runs, no comparison measurements, no manual re-run of a
  nightly workflow after a merge. This replaces the full sweep started by hand at the end of a chain (D123's run stays on
  GitHub, by schedule).
- **D175 — No image is pulled from Docker Hub (2026-12-16).** GitHub's runners
  share addresses and hit its anonymous pull limit. The same tags and digests come from `mirror.gcr.io` (Postgres, Node,
  ShellCheck, lychee) and `ghcr.io/axllent/mailpit`; no registry account. Renovate looks their versions up under the
  original names (`renovate.json`). Corrected the same day (planner rule, 2026-12-16): what the owner's server pulls
  stays on Docker Hub by default. The Dockerfile's `SC_BASE_REGISTRY` and `ops/compose.yml`'s `SC_PG_REGISTRY` default
  to `docker.io/library`; only GitHub's runners pass `mirror.gcr.io/library`; the backup drill's image is Docker Hub's
  again. Workflow service containers and tool images stay on the mirrors.
- **D176 — The kit decides the docked screen's height (owner, 2026-12-17).** Cases sets no rule of its own on the
  height of the kit's docked screen or its parts, as Mini Games since 2026-12-16. Where a screen needs more than the
  window, the page scrolls as the kit lays it out.
- **D177 — The stage's chat strip keeps the kit's own setting (owner, 2026-12-17).** Cases goes on setting the strip's
  height on the stage through the kit's `--sk-dock-strip-height` (D134, D143); it is the kit's setting, not a game rule
  on the docked screen (D176).
- **D178 — Fixed hard data for comparisons, one random case a night (owner, 2026-12-17).** A comparison after a change
  uses fixed test data, the hardest there is: for Cases the most cases with the longest names, the Quick Test seeds
  `sc-n32-30` and `sc-n40-24`, and `sc-n1-01` for 12 cases. The nightly runs play one random case per game a night; a
  case they find goes into the fixed data. The fixed set stays small, and a nightly run stays within about one hour.
  The played match's demo show is sealed from a seed of its own each night and names it in its summary
  (`e2e/playSeed.ts`); `SC_PLAY_SEED` plays it again.
- **D179 — A game asks the kit before building what it lacks (owner, 2026-12-17).** Cases changes only what belongs to
  the game; a kit cause is measured and reported, never worked around; what Cases still needs from the kit is reported
  as a kit finding before anything is built for it (kit K179, K194).
- **D180 — The kit reviews its releases in Cases; a kit adoption has no test of its own (owner, 2026-12-18).** Cases
  keeps the section "Review pictures for the kit" in `CLAUDE.md`: the working branch (now `fix/sc-n67`) and one command
  (`pnpm review:pictures`, `docs/HOW-TO-CHECK.md` 29) that writes pictures of named screens at the owner's three windows
  from a local kit build, on its own demo data and ports. Adopting a kit release is the Renovate pull request or a bump
  of the pins on the working branch; CI runs, and nothing is built or checked by hand for the adoption itself. Cases
  tests only where it changes its own code: a small test of that spot, then once that spot at the owner's three
  windows. A kit finding names the screen, the window, the branch and the commit, so the kit reproduces it with the
  command before it fixes anything, and Cases builds nothing around a kit fault.
