# Part webscreens

## Ledger
apps/web/src/screens/AccountsAdmin.tsx | 138 | read: webscreens-01, webscreens-02, webscreens-10
apps/web/src/screens/Admin.test.tsx | 68 | read: no finding
apps/web/src/screens/Admin.tsx | 184 | read: webscreens-03, webscreens-04, webscreens-10, webscreens-14
apps/web/src/screens/BrandLogo.tsx | 61 | read: webscreens-11
apps/web/src/screens/Chronicle.tsx | 70 | read: webscreens-06, webscreens-14
apps/web/src/screens/ImagePicker.test.tsx | 54 | read: no finding
apps/web/src/screens/ImagePicker.tsx | 84 | read: no finding
apps/web/src/screens/Lobby.test.tsx | 65 | read: no finding
apps/web/src/screens/Lobby.tsx | 80 | read: webscreens-10
apps/web/src/screens/OpeningShowcase.test.tsx | 35 | read: no finding
apps/web/src/screens/OpeningShowcase.tsx | 149 | read: webscreens-09
apps/web/src/screens/PrivacyPage.test.tsx | 34 | read: webscreens-13
apps/web/src/screens/PrivacyPage.tsx | 96 | read: webscreens-13
apps/web/src/screens/QuickTestParts.tsx | 81 | read: webscreens-03
apps/web/src/screens/Result.test.tsx | 28 | read: no finding
apps/web/src/screens/Result.tsx | 143 | read: webscreens-06
apps/web/src/screens/SettingsAdmin.tsx | 202 | read: webscreens-07, webscreens-08, webscreens-10
apps/web/src/screens/SettingsParts.tsx | 155 | read: webscreens-07, webscreens-08
apps/web/src/screens/SetupForm.tsx | 163 | read: webscreens-12
apps/web/src/screens/SignIn.tsx | 72 | read: webscreens-02, webscreens-12
apps/web/src/screens/StartPage.test.tsx | 78 | read: no finding
apps/web/src/screens/StartPage.tsx | 214 | read: webscreens-03, webscreens-05, webscreens-14, webscreens-15
apps/web/src/screens/detailPages.css | 123 | read: webscreens-16
apps/web/src/screens/fields.tsx | 108 | read: no finding
apps/web/src/screens/imagePicker.css | 60 | read: no finding
apps/web/src/screens/result.css | 137 | read: webscreens-06, webscreens-16
apps/web/src/screens/screens.css | 227 | read: webscreens-15, webscreens-16, webscreens-17
apps/web/src/screens/showName.ts | 31 | read: webscreens-05
apps/web/src/screens/showcase.css | 47 | read: no finding
apps/web/src/screens/startCard.test.ts | 52 | read: webscreens-18

## Findings
### webscreens-01 — AdminAccounts lives in AccountsAdmin.tsx and also renders the settings
- Where: apps/web/src/screens/AccountsAdmin.tsx:84-104 (and Admin.tsx:181)
- Today: Admin.tsx renders `<AdminAccounts>` for an admin. That component (in a file called AccountsAdmin, next to an inner `AccountsAdmin`) fetches the two-factor status and then renders `SettingsAdmin`, `AccountsAdmin` and `RecoveryReissue`. So the settings form is mounted from the accounts file, behind the two-factor gate, and Admin.tsx's header says "the settings and the accounts (./AccountsAdmin.tsx)". Two components with near-identical names (AdminAccounts, AccountsAdmin) in one file.
- Simpler: Admin.tsx composes the three parts directly (a small `TwoFactorGate` that wraps children); AccountsAdmin.tsx holds only the accounts list.
- Owner sees a difference: no
- Size: small
- Theme: other

### webscreens-02 — Rank choices built twice, "0 (unassigned)" worded twice
- Where: apps/web/src/screens/AccountsAdmin.tsx:29,71-75; apps/web/src/screens/SignIn.tsx:19-22
- Today: `Array.from({ length: RANK_MAX + 1 })` and the text `'0 (unassigned)'` exist in both files, once as a number list, once as `{value,text}` choices. The role select in AccountItem is also hand-written (AccountsAdmin.tsx:45-60) while SignIn uses ChoiceField from fields.tsx.
- Simpler: one `RANK_CHOICES` export (next to the contracts' RANK_MAX or in fields.tsx) and ChoiceField in AccountItem.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### webscreens-03 — Dev-only code is gated two ways, and the lazy-load wrapper is written twice
- Where: apps/web/src/screens/Admin.tsx:37-46,56,148-157; apps/web/src/screens/StartPage.tsx:37-52,183; QuickTestParts.tsx header
- Today: Admin decides "development" twice: by `import.meta.env.DEV` at module load (BOTS, QuickTest const) and by the `dev` prop from the server mode (`dev ? [...BOTS]`, `dev && QuickTest !== null`). StartPage does the same (`import.meta.env.DEV` for DevForm plus `mode.dev`). Each file also writes the same `lazy(...)` + `DevBoundary` + `Suspense fallback={null}` block.
- Simpler: one `DevOnly` helper in ../shell (takes a lazy loader, renders null in production, wraps DevBoundary+Suspense), and one source for "dev" (the build flag decides what is bundled; the server mode only decides whether to show). The `dev` prop in Admin only duplicates `import.meta.env.DEV && mode.dev`.
- Owner sees a difference: no
- Size: small
- Theme: two-mechanisms

### webscreens-04 — Role check written two ways in Admin.tsx
- Where: apps/web/src/screens/Admin.tsx:103 (`canDirect(me.role)`) vs :143 (`me.role !== 'admin' && me.role !== 'organiser'`)
- Today: the same question ("may this account direct a show?") is answered once with the contracts' `canDirect` and once with a literal comparison of two role names.
- Simpler: use `canDirect` at line 143.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### webscreens-05 — Season-to-"Autumn show" wording built twice
- Where: apps/web/src/screens/showName.ts:16; apps/web/src/screens/StartPage.tsx:80-82
- Today: `${s[0]?.toUpperCase() ?? ''}${s.slice(1)} show` is repeated in `showName` and in `titleText`, which differ only in the fallback for no season ('Show' vs 'Live show'). showName.ts's header says the start card has its own words ("no next or last here"), but the season word is shared in spirit and copied in code.
- Simpler: `seasonShow(season)` exported from showName.ts, used by both.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### webscreens-06 — Winner row written in Result and Chronicle; reveal colour is a season token
- Where: apps/web/src/screens/Result.tsx:35-51; apps/web/src/screens/Chronicle.tsx:28-39; result.css:103
- Today: Placings (Result) and the winners list (Chronicle) both render prizeName + ArtifactEmblem + PlayerFigure/winnerText + "case N", the Chronicle one borrowing Result's classes (`result-slot`, `result-owner`) from result.css without saying so, and leaving the case unclassed (`<span>case ...</span>`, Result has `.result-case`). Also result.css:103 marks a prize with `var(--sk-color-autumn)`, a season colour used as "gold" with no comment tying it to D163.
- Simpler: one `WinnerRow` component in the result folder used by both pages; name the gold ring a token/local variable.
- Owner sees a difference: no
- Size: small
- Theme: duplicate-code

### webscreens-07 — Settings form lists each catalogue field by hand; fallbacks for entries that always exist
- Where: apps/web/src/screens/SettingsAdmin.tsx:72-150; apps/web/src/screens/SettingsParts.tsx:18,45-67
- Today: the header says the form shows the catalogue, but `Motion` and `Fields` hand-write six near-identical `<Num name=... value=... onChange=...>` blocks, and `change` closures per field. `Num` falls back to `e?.min ?? 0`, `e?.max ?? 99_999`, `e?.label ?? name`, `e?.description ?? ''` though every name passed exists in the catalogue (the `entry()` lookup returns possibly undefined, so every caller carries `?.`/`?? ''`, e.g. SettingsAdmin.tsx:33,45,116). 99_999 is a magic number that no entry has.
- Simpler: a `NumSetting` bound to a key path (`get/set` by path) driven from the catalogue's numeric entries, and a `requireEntry(key)` that throws at module load; drop the fallbacks and 99_999.
- Owner sees a difference: no
- Size: medium
- Theme: patch-on-patch

### webscreens-08 — "unset optional key" done two ways; preview season magic value
- Where: apps/web/src/screens/SettingsAdmin.tsx:54-65,184-187; apps/web/src/screens/SettingsParts.tsx:27-31,143
- Today: removing an optional image key is `withImage` in SettingsParts (rest-destructure) and a second copy for `blankImage` in SettingsAdmin (`const { blankImage: _old, ...rest }`), which is why `Names` needs a second callback `setBlank`/`replace` besides `change` (change merges and cannot delete a key). Separately `a.season === 'current' ? 'autumn' : a.season` picks 'autumn' for the preview with no stated reason.
- Simpler: one `withoutKey/withOptional(obj, key, value)` helper; let `change` accept a "replace" form so only one callback is passed; name the preview season constant.
- Owner sees a difference: no
- Size: small
- Theme: two-mechanisms

### webscreens-09 — Opening showcase keeps its own SEASONS list and the stage's wording
- Where: apps/web/src/screens/OpeningShowcase.tsx:34,126
- Today: `const SEASONS: readonly Season[] = ['winter','spring','summer','autumn']` repeats the contracts' `SEASONS` (packages/contracts/src/show.ts:26, used by SettingsParts.tsx:12). "Prize 1 · Gold" is typed in by hand next to a sample artifact, copying the stage's meaning text.
- Simpler: import `SEASONS` from @sc/contracts; take the meaning text from the stage's own helper if one exists.
- Owner sees a difference: no (dev page only)
- Size: small
- Theme: duplicate-code

### webscreens-10 — "fetch, set state, swallow error" repeated; errors lost
- Where: AccountsAdmin.tsx:88-92,109-113; Admin.tsx:106-112,129-133; Lobby.tsx:55-57; SettingsAdmin.tsx:157-159 (grep counts 13 uses of `.catch(() => undefined)` under apps/web/src, the grep timed out so the count may be low)
- Today: each screen writes `api<T>(path).then(set).catch(...)` in its own effect, some with `.catch(() => undefined)` which leaves the screen empty or stuck with no message (Settings form silently never appears; accounts list silently empty), others with a fallback value. No shared hook.
- Simpler: a `useApi<T>(path, deps)` hook in ../lib returning `{data, error, reload}`, with the error shown through the same alert as `useAction`.
- Owner sees a difference: yes, small: a failed load shows a message instead of an empty or missing panel.
- Size: medium
- Theme: duplicate-code

### webscreens-11 — Logo sizes split between a constant and inline literals
- Where: apps/web/src/screens/BrandLogo.tsx:17,47-48
- Today: the emblem's size is the `EMBLEM` constant; the logo's `width="320" height="337"` are inline strings. The same image tag is written three times.
- Simpler: a `LOGO` constant like `EMBLEM`, and a small `Pic` helper for the img.
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

### webscreens-12 — Field limits typed in at each use
- Where: SetupForm.tsx:6,60,98; SignIn.tsx:42; QuickTestParts.tsx:34,40; SettingsAdmin.tsx:35,47; SettingsParts.tsx:123
- Today: `maxLength` 60 (prize label), 40 (relic, blank, artifact name), 32 (dev sign-in name), 64 (seed) are literals; SHOW_NAME_MAX and CASES_RANGE come from contracts. SetupForm.tsx:6's header comment hard-codes "2 ≤ N ≤ 36" (equal to CASES_RANGE today, will go stale). The seed default 'sc-n1-01' is a magic string. `slots = Math.max(0, Math.min(winners, CASES_RANGE.max))` clamps winners to the case range though the winners field is already max={cases}.
- Simpler: limits for labels/names exported from contracts next to SHOW_NAME_MAX (the server needs the same numbers); drop the numbers from the header comment.
- Owner sees a difference: no
- Size: small
- Theme: magic-numbers

### webscreens-13 — Privacy page copies the server's retention numbers
- Where: apps/web/src/screens/PrivacyPage.tsx:38-40,47-49,56,77-78; PrivacyPage.test.tsx:28
- Today: "seven days", "one day", "one hour", "14 days" are text; the server has them as SESSION_DAYS = 7 (apps/server/src/auth/sessions.ts:15), PENDING_MS = 24 h (auth/pending.ts:15), and a log retention elsewhere. They match today; nothing ties them together, and the test asserts the "14 days" text rather than a shared value. (The "14 days" was not found as a server constant in my search; it may live in ops config.)
- Simpler: export the numbers from contracts and build the sentences from them, or add a test that fails when SESSION_DAYS changes.
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

### webscreens-14 — Stale / messy comments
- Where: StartPage.tsx:13 ("kit v0.22.0" while package.json:44 pins v0.67.6); Admin.tsx:119 ("fix A of SC-N2"); Chronicle.tsx:5-7 (one run-on header line "owner with their player figure, D128, case")
- Today: a version reference twenty-odd releases behind the pin (the claim "no `opensIn` is passed" may still be true, but its version anchor is not checkable); a task reference that tells a new reader nothing; a header sentence that was patched in place.
- Simpler: state the reason without version or task numbers ("no start time exists, so no opensIn"); reflow the header.
- Owner sees a difference: no
- Size: small
- Theme: stale-comment-doc

### webscreens-15 — Start page layout depends on a condition copied between TSX and CSS; the title is hidden by three rules
- Where: apps/web/src/screens/StartPage.tsx:172-176; apps/web/src/screens/screens.css:26-45,52-57
- Today: `besideBoard = useDockView() === 'desktop' && show?.state === 'registration'` is the same condition as the grid in ../shell/shell.css (the comment says so: "The same condition as the grid in ../shell/shell.css"), so the layout decision exists in JS and in CSS. On desktop the logo and the h1 are removed by `display: contents` + `display: none` + a hand-made 1 px clip box (a copy of the kit's visually-hidden pattern, "the kit's pattern" per the comment) keyed on `:root[data-sk-view='desktop']`, while ImagePicker uses the kit's `sk-visually-hidden` class.
- Simpler: decide once in JS (the hook already exists) and put a `data-` attribute or class on `.start-page` that the CSS reads; render the h1 with `sk-visually-hidden` when the hook says desktop.
- Owner sees a difference: no
- Size: medium
- Theme: two-mechanisms

### webscreens-16 — Spacing in px next to the kit's space tokens
- Where: screens.css:118,156,166; detailPages.css:79,113; result.css:29,39,94,123,124 (`4px`, `6px`, `2px 8px 2px 6px` in imagePicker.css:36-39)
- Today: the files say "colours only from the kit's tokens" and use `--sk-space-*` for most gaps, but 4px/6px gaps and paddings are repeated as literals in a dozen rules.
- Simpler: use `--sk-space-1`/`-2` or name two local tokens.
- Owner sees a difference: yes, tiny: spacing may shift by a pixel or two.
- Size: small
- Theme: magic-numbers

### webscreens-17 — `.sign-in` rules overridden by `.account-entry`
- Where: apps/web/src/screens/screens.css:102-120,169-204; apps/web/src/account/AccountEntry.tsx:222 (`sk-panel sign-in account-entry`)
- Today: the account entry takes `.sign-in` (row, wrap, baseline) and then undoes it: column, nowrap, stretch, `h2 {flex-basis:auto}`, its own label width. Comment on lines 169-171 and 182 explain the override ("the heading's basis would be a height"). Patch on patch.
- Simpler: give `.sign-in` the column layout (the other users, ConfirmPage and ResetPage, are single forms) or drop `sign-in` from the account entry.
- Owner sees a difference: no
- Size: small
- Theme: patch-on-patch

### webscreens-18 — Two test files for the start page
- Where: apps/web/src/screens/startCard.test.ts (52 lines); apps/web/src/screens/StartPage.test.tsx
- Today: both test exports of StartPage.tsx (takenText, factsLine, titleText are exported only for the test); the first has a name from before the card moved into StartPage.
- Simpler: one StartPage.test.tsx, or move the three text functions into showName.ts (with webscreens-05) and test them there.
- Owner sees a difference: no
- Size: small
- Theme: test-complexity

### webscreens-19 — Client gate on the two-factor status fails open
- Where: apps/web/src/screens/AccountsAdmin.tsx:87-93
- Today: if `GET /me/2fa` fails for any reason (not only "website mode has no route", per the comment at line 81) the status becomes `{required:false, enabled:false}` and the settings and accounts forms are shown without the two-factor setup. The server refuses an admin without two-factor where it is required (comment lines 6-9, 81), so this is a UI gate only, but a network error is read as "not required".
- Simpler: treat only a 404 as "not asked" and show an error otherwise.
- Owner sees a difference: no
- Size: small
- Theme: security

## Confirmed/corrected known items
- "Start page layout reacts to the fit's own state (data-sk-fit-floor in shell.css)": shell.css is not in my list. In my files the start page's layout is tied to the kit by `useLeastRows(2)` in Lobby.tsx:53 (the panel's floor) and the besideBoard condition copied between StartPage.tsx:175 and shell.css (see webscreens-15). Confirmed that the lobby's floor and the column layout are decided in the game.
- "Page base styles of its own": none of my CSS files holds reset/body/headings; screens.css only styles page parts. Not touching my files.
- "Account code duplicated with Bingo and Mini Games": not touching my files (the account folder is another part); AccountEntry is only consumed from StartPage.tsx:182.
- "usePlaqueFit": ImagePicker uses `size="plaque"` for previews (ImagePicker.tsx:44) but does no fitting itself.

## Completeness
I read 30 of 30 files whole.
