# Part webrest

## Ledger
apps/web/devSite.ts | 53 | read: no finding
apps/web/index.html | 19 | read: no finding
apps/web/package.json | 29 | read: no finding
apps/web/src/App.test.tsx | 90 | read: webrest-14
apps/web/src/App.tsx | 234 | read: webrest-01, webrest-02, webrest-12
apps/web/src/account/AccountEntry.tsx | 247 | read: webrest-03, webrest-04
apps/web/src/account/AccountPage.test.tsx | 118 | read: no finding
apps/web/src/account/AccountPage.tsx | 212 | read: webrest-03, webrest-04, webrest-07
apps/web/src/account/ConfirmPage.tsx | 62 | read: no finding
apps/web/src/account/Matches.tsx | 55 | read: no finding
apps/web/src/account/RecoveryReissue.tsx | 89 | read: webrest-04
apps/web/src/account/ResetPage.tsx | 73 | read: no finding
apps/web/src/account/TwoFactorSetup.tsx | 120 | read: webrest-03, webrest-04
apps/web/src/account/account.css | 49 | read: webrest-05
apps/web/src/board/ArtifactTable.tsx | 40 | read: no finding
apps/web/src/board/RegistrationBoard.test.tsx | 91 | read: no finding
apps/web/src/board/RegistrationBoard.tsx | 214 | read: no finding
apps/web/src/board/board.css | 182 | read: webrest-06
apps/web/src/guards.test.ts | 59 | read: no finding
apps/web/src/lib/PlayerFigure.tsx | 47 | read: no finding
apps/web/src/lib/PlayerName.test.tsx | 38 | read: no finding
apps/web/src/lib/PlayerName.tsx | 48 | read: webrest-09
apps/web/src/lib/base.ts | 36 | read: no finding
apps/web/src/lib/devSignIn.ts | 24 | read: no finding
apps/web/src/lib/feed.test.tsx | 110 | read: no finding
apps/web/src/lib/feed.ts | 139 | read: no finding
apps/web/src/lib/linkToken.test.ts | 32 | read: no finding
apps/web/src/lib/linkToken.ts | 20 | read: no finding
apps/web/src/lib/mode.ts | 35 | read: no finding
apps/web/src/lib/playerFigure.css | 18 | read: no finding
apps/web/src/lib/playerName.css | 28 | read: webrest-09
apps/web/src/lib/router.tsx | 94 | read: no finding
apps/web/src/lib/session.test.tsx | 63 | read: no finding
apps/web/src/lib/session.ts | 55 | read: no finding
apps/web/src/lib/useAction.ts | 50 | read: webrest-03
apps/web/src/main.tsx | 66 | read: no finding
apps/web/src/shell/DevBoundary.test.tsx | 42 | read: no finding
apps/web/src/shell/DevBoundary.tsx | 30 | read: no finding
apps/web/src/shell/DevTools.tsx | 64 | read: no finding
apps/web/src/shell/FocusBar.test.tsx | 103 | read: no finding
apps/web/src/shell/FocusBar.tsx | 161 | read: webrest-08
apps/web/src/shell/ShellBar.test.tsx | 191 | read: no finding
apps/web/src/shell/ShellBar.tsx | 165 | read: webrest-07
apps/web/src/shell/fonts.css | 21 | read: no finding
apps/web/src/shell/shell.css | 263 | read: webrest-05, webrest-10, webrest-11, webrest-12
apps/web/src/testing/StageUnderTest.tsx | 12 | read: no finding
apps/web/src/testing/views.ts | 193 | read: no finding
apps/web/tsconfig.json | 16 | read: no finding
apps/web/vite.config.ts | 70 | read: webrest-13, webrest-15

## Findings

### webrest-01 — App header comment says the development server has no chat origin; the code gives it one
- Where: apps/web/src/App.tsx:23-24 (against App.tsx:73-75, apps/web/vite.config.ts:32-35, apps/web/devSite.ts:1-14)
- Today: the header says "The development server has no chat origin (D105), so it runs as a standalone install." The same file (line 73-75) and vite.config.ts (default `SC_CHAT_ORIGIN` http://localhost:5380, the kit's stand-in website started beside every local client, D121) say the opposite: development docks a chat and a call place.
- Simpler: delete the sentence (D121 replaced D105); the header already says "locally with a chat origin".
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

### webrest-02 — App plumbs the session three ways and tests "no chat" twice
- Where: apps/web/src/App.tsx:99, 104-117, 128, 135-146, 172, 190
- Today: `me` is made `session.me ?? null` in App (99), passed to Routes as `me` and again inside `session`; plainPage re-derives `session.me ?? null` (172); Routes does `me ?? null` on a value that already cannot be undefined (190). `chat === null` is decided in `Screen` (79) and again for `onSharedCall` (128). RoutesProps carries 9 props, 4 of them derived from the same hooks.
- Simpler: pass `session`, `mode`, `feed`, `current` only; derive `me` once. Let `Screen` pick the setter itself (or give `chatOf` a result carrying both).
- Owner sees a difference: no
- Size: small
- Theme: patch-on-patch

### webrest-03 — Account screens, data download and request helpers copied across the three games
- Where: apps/web/src/account/AccountPage.tsx:33-43 and 151-164; apps/web/src/account/TwoFactorSetup.tsx:18-120; apps/web/src/account/AccountEntry.tsx:53-216; apps/web/src/lib/useAction.ts:15-50
- Today: the account page (download as Blob + anchor click, delete with password and second factor), the two-factor setup with its ten recovery codes, the sign-in/register/forgot forms and the `sentenceOf`/`useAction` refusal handling are written here; Bingo has account/AccountPage.tsx, account/TwoFactor.tsx, account/formParts.tsx, and Mini Games has account/AccountPage.tsx, ExportData.tsx (same Blob/anchor save, file name differs only), DeleteAccount.tsx, SignIn.tsx. Each game also wires its own `createApiClient` (lib/base.ts here, shell/http.ts there).
- Simpler: the kit offers the account area once (data export button, delete form, two-factor setup, a `useAction`/`sentenceOf`), the game passes its file name and endpoints. Plan no workaround.
- Owner sees a difference: no (only the three games stop drifting apart)
- Size: large
- Theme: for-the-kit

### webrest-04 — Field lengths written as numbers where a contract limit exists
- Where: apps/web/src/account/AccountEntry.tsx:99 (20), 134 (32); apps/web/src/account/AccountPage.tsx:72 (32); apps/web/src/account/RecoveryReissue.tsx:51 (6); apps/web/src/account/TwoFactorSetup.tsx:78 (6)
- Today: the name field says `maxLength={32}` although `NAME_MAX = 32` is exported from @sc/contracts (packages/contracts/src/api.ts:12) and the other fields use `EMAIL_MAX`/`PASSWORD_LIMIT`; the code field is 20 at sign-in, 32 at deletion, 6 at setup and reissue (contract: `/^\d{6}$/`, accounts.ts:65-70, but a recovery code is also accepted at sign-in and deletion, so the lengths differ for a reason nobody wrote down). TwoFactorSetup.tsx:63 sends the code untrimmed while RecoveryReissue.tsx:24 and AccountEntry.tsx:62 trim (the server schema trims, so harmless).
- Simpler: `NAME_MAX` from the contract; two named constants (`APP_CODE_LENGTH`, `CODE_FIELD_MAX`) in the contract; one trimmed-code habit.
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

### webrest-05 — The account area's styles live in three style sheets, and `.link-button` is defined twice
- Where: apps/web/src/account/account.css:1-49 (13-21 `.link-button`); apps/web/src/shell/shell.css:58-68 (`.tap, .link-button`); apps/web/src/screens/screens.css:102-201 (`.sign-in`, `.account-entry`); apps/web/src/screens/detailPages.css:23-29 (two-factor)
- Today: account.css says "the account area ... and the privacy page" yet holds `.privacy-page` rules for a page in screens/; `.link-button` gets its look in account.css and its 44 px target in shell.css; sign-in/account-entry rules sit in screens.css, two-factor rules in detailPages.css.
- Simpler: one sheet per component group next to its component; `.link-button` in one place.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### webrest-06 — Dead `.lobby-state` rule and a garbled sentence in board.css's header
- Where: apps/web/src/board/board.css:173-176 (dead rule), 5-6 (header)
- Today: `.lobby-state` is used by no component or test in apps/web (only its definition matches). The header reads "it scales down evenly with `--fit`, keeps the takes the box the docked screen leaves it", two edits grown together.
- Simpler: delete the rule; rewrite the header sentence ("... and takes the box the docked screen leaves it").
- Owner sees a difference: no
- Size: small
- Theme: dead-code

### webrest-07 — `roleText` lives in the header module and the account page imports it from there
- Where: apps/web/src/account/AccountPage.tsx:20; apps/web/src/shell/ShellBar.tsx:75-78
- Today: a plain text function ("player · rank 2") is exported from ShellBar.tsx, which also holds the lazy dev-tool imports; AccountPage reaches into the shell for it (also out of import order).
- Simpler: move `roleText` (and `accountOf`'s role use) to lib/ and import from there in both.
- Owner sees a difference: no
- Size: small
- Theme: other

### webrest-08 — The game binds Escape for the kit's panels itself
- Where: apps/web/src/shell/FocusBar.tsx:79-91 (and the comment 19-21)
- Today: `useEscapeCloses` adds a document keydown listener to close the open panel, "as Mini Games' focus shell does from its bar"; the kit's usePanels (seasonal-kit src/react/usePanels.ts) says "Escape and a panel's Close call `close`" but leaves the key to the game. Mini Games has the same code (round/FocusShell.tsx, panels.ts).
- Simpler: usePanels binds Escape while a panel is open. Plan no workaround.
- Owner sees a difference: no
- Size: small
- Theme: for-the-kit

### webrest-09 — The name rule's JS reads a CSS value to size rooms
- Where: apps/web/src/lib/PlayerName.tsx:33-48 (47 `parseFloat(getComputedStyle(tail).minWidth)`); apps/web/src/lib/playerName.css:24-28 (`min-width: 1.2em`)
- Today: `fullWidth`/`leastWidth` measure the drawn name by querying its class names and reading the computed `min-width` of the tail; the two callers (stage/usePlaqueFit.ts:61,76,85; stage/useStandingPlates.ts:65-66) size rooms around it. The rule is split over a TSX (10-character head), a CSS file (1.2em stop) and two stage hooks.
- Simpler: one custom property for the stop, read by both; ideally the kit's fit parts size a room by the least width of their content (this is the known usePlaqueFit item, confirmed below).
- Owner sees a difference: no
- Size: small
- Theme: kit-boundary

### webrest-10 — Start page layout is ~100 lines of selectors tied to the fit's floor mark and `:has`
- Where: apps/web/src/shell/shell.css:145-244 (floor mark at 170-184 and 203-212)
- Today: desktop-only rules prefix every selector with `:root[data-sk-view='desktop'] .shell .start-page`; the card's flex and size rules switch on `[data-sk-fit-floor]`, `contain: size` is applied twice (206-212, 236-240) to keep content from sizing grid rows, and the comments name SC-N49, K168, a CI run at 1366x768 and "journey 5": each a patch for one observed case.
- Simpler: the kit's start card/fit takes a "floor" behaviour option (card as high as its words at the floor) and the game states only the two-column grid; `contain: size` set once on the grid's children.
- Owner sees a difference: no (same layout, D137/D165)
- Size: medium
- Theme: for-the-kit

### webrest-11 — Page base styles of the game's own
- Where: apps/web/src/shell/shell.css:14-96
- Today: box-sizing reset, body background/colour/font, h1/h2 sizes and margins, link colour, the 3 px focus ring, `overflow-wrap`, `min-width: 0` on fields. The kit's CSS (components.css, frames-base.css, plain.css) styles components only and says so: nothing in it styles a bare page; Bingo keeps a reset too (plain.css cites its typeScale.css). Same set in each game.
- Simpler: one kit "page base" stylesheet the games import.
- Owner sees a difference: no
- Size: small
- Theme: for-the-kit

### webrest-12 — The chat strip height is a TS constant turned into a CSS variable on the shell
- Where: apps/web/src/App.tsx:53, 59-60, 119; apps/web/src/shell/shell.css:132-143
- Today: `CHAT_FULL` (stage/chatRoom.ts) becomes `--sc-chat-full` inline on `.shell`, which shell.css copies into the kit's `--sk-dock-strip-height` for `data-screen='stage'`; chatRoom.ts then lowers it again when the stage lacks height (D143). The value travels TS -> inline style -> CSS -> kit property, and is set in two places at runtime.
- Simpler: the kit's dock takes the strip's wanted height and its least as props and gives back what it gave (this is the known chat-room negotiation, confirmed below).
- Owner sees a difference: no
- Size: medium
- Theme: for-the-kit

### webrest-13 — Ports written in several places
- Where: apps/web/vite.config.ts:28-32 (5470, 3970, `http://localhost:5380`); apps/web/devSite.ts:21 (`SITE_PORT = 5380`)
- Today: the website's port is `SITE_PORT` in devSite.ts and again as a literal inside the default chat origin string in vite.config.ts:32; 5470 and 3970 appear in comments of the header, and apps/server/dev.env names the chat origin as well (stated in devSite.ts:20).
- Simpler: build the default origin from `SITE_PORT`.
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

### webrest-14 — The "no domain/application import" test walks the source tree with a regex
- Where: apps/web/src/App.test.tsx:23-36
- Today: a directory walker and a regex over every file stand in for a layer rule; apps/web/package.json lists neither @sc/domain nor @sc/application, so a pnpm workspace cannot resolve them and `tsc` fails first; eslint.config.js has no import rule for it.
- Simpler: an eslint `no-restricted-imports` entry for the web package (one line) replaces the walker; or keep the test and drop `statSync`/`readdirSync` for a glob.
- Owner sees a difference: no
- Size: small
- Theme: test-complexity

### webrest-15 — Development server listens on all interfaces and proxies the password-less development sign-in
- Where: apps/web/vite.config.ts:50-62 (`host: '0.0.0.0'`, proxy of `<base>api`)
- Today: the dev client is reachable from the LAN (by design, the owner's phone, line 6-8) and forwards `/api/dev/sign-in` (devSignIn.ts) to the server; protection is that the server refuses the route outside development. The CSP header (53) is set by the dev server only. The stand-in website itself is loopback (kit websiteStandIn.ts:138).
- Simpler: keep, but say in the header that the LAN can reach the development sign-in, and let `host` be an env switch (default loopback) for runs without a phone.
- Owner sees a difference: no
- Size: small
- Theme: security

## Confirmed/corrected known items
- Stage negotiates room with the kit's chat strip: confirmed at the web end: apps/web/src/App.tsx:59-60 and apps/web/src/shell/shell.css:136-138 (see webrest-12); chatRoom.ts itself is outside this part.
- Start page layout reacts to the fit's own state (data-sk-fit-floor): confirmed, apps/web/src/shell/shell.css:174, 181, 210 (see webrest-10).
- usePlaqueFit fits the prize row itself: the web end confirmed: apps/web/src/lib/PlayerName.tsx:33-48 feeds usePlaqueFit.ts:61,76,85 and useStandingPlates.ts:65-66 (see webrest-09); the hooks are outside this part.
- Page base styles of its own: confirmed, apps/web/src/shell/shell.css:14-96; the kit has no page-level base (css/plain.css: "nothing here styles a bare element but the lists in prose") (see webrest-11).
- Account code duplicated with Bingo and Mini Games: confirmed at the code: AccountPage.tsx:151-164 against Mini Games account/ExportData.tsx:23-45, TwoFactorSetup.tsx against Bingo account/TwoFactor.tsx, useAction.ts against both games' http.ts handling (see webrest-03). Corrected: Bingo and Mini Games call the kit's `createApiClient` too, so the client itself is not copied, only the wiring and the refusal text.
- ops 15 files: no file of this part.

## Completeness
I read 49 of 49 files whole.
