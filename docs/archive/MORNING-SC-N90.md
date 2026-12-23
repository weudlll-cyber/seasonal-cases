# Morning sheet SC-N90 (2026-12-23)

Branch `fix/sc-n90`, merged to `master` by PR (the merge commit and its CI are in the task report).

## Nightly runs (2026-12-23 UTC)

Played match success 01:41; browsers success 02:31; **sweep failure 03:17** (also 12-22: axe "the game bar is 60 to 66 px
high" at 390 to 699 px wide, BACKLOG 159, the kit's bar; v0.67.1 does not address it); knip success; static analysis
success; CI success.

## The four code-scanning alerts (still open)

The token has no `security_events` scope: the one-time code of `gh auth refresh -s security_events` was never confirmed,
so nothing was dismissed. Each is a false positive (D196):

| #   | Rule                       | Place                                    | Reason                                                                            |
| --- | -------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------- |
| 5   | `js/reflected-xss`         | `apps/server/src/settingsRoutes.ts:30`   | returns a JSON object validated by `SettingsSchema`, admin only, not HTML         |
| 4   | `js/missing-rate-limiting` | `apps/server/src/websiteRoutes.ts:103`   | `/auth/website` takes from `signInLimit` before it answers                        |
| 3   | `js/missing-rate-limiting` | `apps/server/src/websiteRoutes.ts:97`    | `/auth/website/login` takes from `loginLimit` first                               |
| 2   | `js/missing-rate-limiting` | `apps/server/src/twoFactorRoutes.ts:106` | signed-in account only; refused when two-factor is already set up or not required |

## Dependabot alerts

`gh api -X PUT .../vulnerability-alerts` is refused by the deny rule `Bash(gh api -*)`, even after approval in the chat.
Still off.

## pnpm

`minimumReleaseAge: 4320` (3 days) and `blockExoticSubdeps: true`; `pnpm install --frozen-lockfile` passes. A security
release younger than 3 days needs `minimumReleaseAgeExclude`.

## Registration names (D199): before and after

Measured at 1280x630@1.5 with the long-name seed: card 6 name box scroll/client width 136/136, card height unchanged.
Long names already break onto the next line; the card clips nothing. What looks cut ("…Zimmermann-Wun") is the demo
data: `DEMO_OWNERS` slices every name at 32 letters. Before and after are the same; no board code changed.

## Kit v0.67.1 (K219 to K222)

Adopted, pins only (D180); `pnpm kit:check` current. Its notes say "More below" on our result screens is correct (about
760 px lie below), so **finding 2 of the SC-N88 sheet was wrong**. Pictures at the three windows checked: the registration
legend stands whole, one "More below", no page scroll at 1280x630 and 1279x663.

## Questions

1. Dependabot alerts and the four dismissals need your hand. Proposal: run `! gh api -X PUT repos/weudlll-cyber/seasonal-cases/vulnerability-alerts` yourself, and confirm the `security_events` code (or dismiss the four in the Security tab with the reasons above).
2. Names: change the demo names to end on a whole word (proposal), or clamp the name with "…" after two lines (changes card content, needs your word).
