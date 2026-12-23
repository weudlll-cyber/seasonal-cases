# Morning sheet SC-N88 (2026-12-23)

Registration board fit, code reduction, Renovate, night audit. Decisions D189 to D195.

## Nightly results at the start (runs of 2026-12-23, master)

| Run                 | Result                                                                                                                                                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Played match (play) | success                                                                                                                                                                                                    |
| Browsers            | success                                                                                                                                                                                                    |
| Sweep               | **failure**: axe, "the game bar is 60 to 66 px high" on the opening and owner screens at 390x844, 480x844, 640x844, 699x844, light and dark (all three parts). The kit's bar; BACKLOG 159, kit block below |
| knip                | success                                                                                                                                                                                                    |
| static analysis     | success                                                                                                                                                                                                    |
| CI (schedule)       | success                                                                                                                                                                                                    |

## Merges

| What                                                                 | Merge commit | CI on the merge commit  |
| -------------------------------------------------------------------- | ------------ | ----------------------- |
| PR #35, part A (registration board, small code reduction, decisions) | `af6709d`    | green (run 51323521034) |
| PR #31, Renovate minor and patch updates                             | `50216cf`    | green (run 51325877209) |
| PR #36, part B (audit fixes)                                         | `bff4b18`    | green (run 51331958930) |

Branches: `git ls-remote --heads origin` shows only `master` when the sheet's own branch is merged.

## Registration board, player, 1280x630@1.5

|                                   | Before                       | After                    |
| --------------------------------- | ---------------------------- | ------------------------ |
| Start page height / scroll height | 450 / 455 px (5 px scroll)   | 450 / 450 px             |
| Cases box                         | 337 px, floor of two rows    | 307 px, floor of one row |
| Prize legend                      | cut (page scrolled under it) | whole, 70 px             |
| "More below" signs                | two                          | one (under the cases)    |

Cause: the board's cases box had a floor of two rows (`useLeastRows(2)`, SC-N87) and the legend could shrink. The spot had
been patched in SC-N46, SC-N49 and SC-N58; the fix is at the cause: a one-row floor and `flex: none` on the legend. At
1279x663 the first row stands whole with the half row of the next under the sign, the legend whole. Nothing of it needed
the kit: no measurement for the kit from this screen.

## Code lines

|                                          | Before (`80b2f26`) | After (`bff4b18`)                                                 |
| ---------------------------------------- | ------------------ | ----------------------------------------------------------------- |
| Code without tests (changed files only)  | +10 / -16          | net -6                                                            |
| Tests and e2e specs (changed files only) | +52 / -80          | net -28                                                           |
| Live docs                                | not recounted      | DECISIONS +20, CHANGELOG and HANDOVER about even, BACKLOG +6 rows |

Batches (the picture check after each batch is D194):

| Batch                                                                                                                                                        | Touched            | Result                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1: one `Rect`/`meets` for the stage plans (`plates.ts`, `rowsShift.ts`); one `quickTestShow` helper replacing 13 copies of the same request in the e2e specs | stage screens, e2e | **kept**: typecheck, lint, stage unit tests, e2e typecheck pass; stage-player and stage-organiser at both windows unchanged against the baseline |
| 2: `Chronicle` and `Result` winner lists as one component                                                                                                    | screens            | not made: the two lists differ in their classes and cells; a shared component would add about what it removes (jscpd: 8 lines)                   |
| 3: the `sc` admin command line                                                                                                                               | server             | **not removed**, owner's word (D195)                                                                                                             |

Why so little: knip is clean, `tsc --noUnusedLocals --noUnusedParameters` is clean for web, server and e2e, jscpd finds 60
duplicated lines in 292 files, and the audit file's named duplicates (four exports, the alias, the knip hints) were already
gone with SC-N87. `securityPass.test.ts` and `securityPass2.test.ts` share no case (read, so no merge). The next larger
step needs a decision on a feature (BACKLOG, owner).

## Final check

54 review pictures (`pnpm review:pictures`, game mode, three windows, 30 cases) looked at one by one; the folder is
`.local/screens/n88-final/`. No fault from part A. Seen and already known: at 1280x630 and 1279x663 the result pages show
a "More below" over little or nothing under the card (kit, v0.67.1 is meant to cure it); the phone stage shows its shelves
scrolling (the phone view, D193 concerns the desktop). Website mode: no review-picture path exists (HANDOVER, owner's
word); journey 4 (website mode through the stand-in) passed.

## Audit (short)

Fixed on `fix/audit-1223` (PR #36):

- zizmor `artipacked`: ten `actions/checkout` steps stored the job token; `persist-credentials: false` now (no step pushes).
- Nightly `static.yml`: gitleaks over the history (redacted) and osv-scanner added, Semgrep with the TypeScript, React,
  Node.js and secrets rule sets as well. knip keeps its own nightly run.
- `tools/reviewPictures.ts`: the Semgrep `spawn shell: true` note answered (fixed arguments, Windows `.cmd`).

Clean: knip; jscpd (60 duplicated lines); `tsc` with unused locals and parameters; actionlint; osv-scanner (512 packages);
`pnpm audit` at every level; gitleaks over 491 commits (no leak); Trivy on the built production image (no finding of
medium or higher with a fix); production licences (MIT, ISC, BSD-3-Clause, BlueOak, MIT-0; the kit itself AGPL-3.0-or-later);
axe: the required `access` check passes on every PR and the nightly sweep's only finding is the kit's bar (above).

Open, in BACKLOG 59 and 154 to 159: four open CodeQL alerts that read as false positives; the `vulnerability-alerts`
call was refused by the permission rules; pnpm hardening settings (Semgrep); three type-only import cycles
(dependency-cruiser); the kit's workflow calls pinned by tag (zizmor `unpinned-uses`, deliberate, D171). GitHub's secret
scanning, push protection and Dependabot security updates are on; `sha_pinning_required` is off. The token has no
`security_events` scope (two requests, not confirmed): code-scanning alerts could be read, not changed.
Trivy on the file system: the whole-tree scan never finished through Docker's Windows bind mount (twice, once stopped by me
after 30 minutes); the lockfile, `Dockerfile`, `ops/` and `.github/` scanned clean (vulnerabilities and misconfigurations,
medium and up). Source files are covered by Semgrep and gitleaks.
Docs against code: every `pnpm` command the docs name exists; BACKLOG 59 was out of date and is corrected.

## Kit measurements (copyable)

```
Kit finding from Cases (master bff4b18, kit v0.67.0), 2026-12-23
1) Nightly sweep (e2e/screens.spec.ts, project screens), screens "opening" and "owner", windows 390x844, 480x844,
   640x844, 699x844 at 16 px, light and dark: axe reports "the game bar is 60 px high" (390, 480: 62, 640: 65, 699: 66).
   Run 51236256176 on master 80b2f26 (red on all three parts).
2) Screen "result" (and result-organiser, result-viewer), windows 1280x630@1.5 and 1279x663@1.5, master af6709d:
   the kit's "More below" sign stands under the result card although the card ends well above it and nothing visible lies
   below. Expected after v0.67.1: no sign when nothing is below.
```

## Kit v0.67.1

Polled with `git ls-remote --tags` several times during the day and the audit: not tagged. Adoption waits for the tag (pins only,
D180, result screens to look at).

## Preview (website mode, on master `bff4b18`)

Badge: `{"status":"ok","game":"cases","version":"1.3.0","commit":"bff4b183b115ea9c7056ddba9ac7b524d9d697e9"}`
(`http://127.0.0.1:3991/games/cases/healthz`).

- Start: http://127.0.0.1:4420/preview/
- As Preview Player: http://127.0.0.1:4420/login?next=%2Fgames%2Fcases%2Fauth%2Fwebsite&as=1002
- As Preview Host (stage, direction): http://127.0.0.1:4420/login?next=%2Fgames%2Fcases%2Fauth%2Fwebsite&as=1001
- The preview database holds one old live show (12 cases, from 2026-12-05): the start page and the stage show it; there is
  no open registration and no result in it. A show for those two (Quick Test in the admin area as Preview Host) is made
  on the owner's word.

## Questions to the owner

1. Dismiss the four CodeQL alerts as false positives (BACKLOG 154)? Proposal: yes; it needs a token with the
   `security_events` scope (`gh auth refresh -h github.com -s security_events`, once, with you at the PC).
2. Enable Dependabot alerts in the repository settings (BACKLOG 155)? Proposal: yes.
3. Try pnpm's `minimumReleaseAge` and `blockExoticSubdeps` (BACKLOG 156)? Proposal: yes, in a task of its own.
4. Remove a feature to shrink the code further? The largest candidates stay the standalone accounts' second factor and
   recovery (they need the `sc` admin line you kept, D195) and `apps/web/devSite.ts` (stand-in website). Proposal: none
   now; the code is already close to its floor for what it does.
5. Website-mode review pictures (HANDOVER): wanted? Proposal: yes, if the kit's review can take a website-mode server;
   the demo show has no website-mode path today.
