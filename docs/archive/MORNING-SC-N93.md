# Morning sheet SC-N93 (2026-12-24)

## Nightly runs (2026-12-24 UTC, master 3129296, kit v0.67.1)

- Played match: success (01:41). Browsers: **failure** (02:31), see below. Sweep: **failure** (03:18), the kit's game bar
  (BACKLOG 159). knip: success (03:54). Static analysis: success (04:16). CI (05:30, master beba843): success.

## Browsers failure: the cause (BACKLOG 160, D204)

- **What the trace shows.** In the firefox-mobile, webkit and webkit-mobile runs, journey 1 and 2 stay on "Prize 3"
  and the last snapshot of the second organiser's page is another show's opening ("Mia directs this show", 12 cases left):
  an ended show is the lowest in the "current show" order (live, sealed, registration, setup, ended,
  `apps/server/src/showRoutes.ts`), so a live show left over by an earlier test replaces the ceremony.
- **Who left it.** Journey 7 in chromium-mobile (the run before firefox-mobile) timed out after 90 s on its first
  click, "Begin" (`e2e/journey7.spec.ts:35`), so its closing `endEarly` (line 91) never ran. Firefox desktop ran before
  it and passed.
- **Why the click hangs.** The phone stage never settles: in the screencast two frames 32 ms apart show two different
  layouts, and on the same build locally (kit v0.67.5, chromium-mobile, once) the page stops answering at all
  (`page.evaluate` timed out); a debugger pause lands inside the kit's fit again and again:
  `fitFollow.ts:132-139` (`mutated`, `changed`, `bounded`, `atOnce`, `fit`) then `settle` and `search` of the fit's
  own measuring, and `flushSync` from the kit's `watchDrawingBox`. Cases wrote about 280 elements while this ran and
  no further style property at the loop's rate, so it is the kit's fit asking itself again. It is not Cases' code, so
  nothing is built around it (D179, D204).
- **Kit block (copy as it is):**

  > Seasonal Cases, chromium-mobile (Pixel 7, 412x839), screen `/show` (the stage, opening, 12 cases, 3 prizes), branch
  > fix/sc-n93 (master beba843), kit v0.67.1 (nightly Browsers 2026-12-24) and v0.67.5 (local, same result). The phone stage
  > never settles: Playwright's click on "Begin" waits 90 s ("element is not stable"); two screencast frames 32 ms apart
  > show two layouts; the main thread stops answering `page.evaluate`. A debugger pause lands in `fitFollow.ts` `mutated`,
  > `changed`, `bounded`, `atOnce`, `fit`, `once`, then the fit's `settle`, `search` and `probe`, over and over, and in
  > `watchDrawingBox` `flushSync`. The bound on echoes (`MAX_OWN` 3 within `OWN_MS` 1000 ms) does not stop it when each
  > fitting takes longer than a second. The Cases side writes no style property at that rate. No workaround in Cases.
  > Journey 7 of Cases (`e2e/journey7.spec.ts`) reproduces it.

- **Fallout.** The test hangs leave a live show, which makes the next projects' journeys 1 and 2 fail on the
  ceremony. Fixing the kit's loop removes both; Cases changes nothing.

## Registration names (D203)

- Before: a long name broke onto the next line at a space (D199). After: one line, figure, name, badges; a name that does
  not fit ends with "…" after its first ten characters (`PlayerName`, D155, the same rule as the plaques); the rank
  stays on its own line below. Real names up to 32 characters.

## Kit version

- Finished on **v0.67.6** (pins only, D180; `pnpm kit:check`: current). Tag appeared 2026-12-24; CHANGELOG: K247 the fade
  is a pixel mask, K248 probe, K249 pinned copy; "games change nothing". Nothing for Cases to do.
- Nightly runs of 2026-12-25 had not run when I finished; the list above is the last one read.

## What is visible (final check once, game mode, v0.67.6, every picture viewed at full size)

- **registration-player**, 1280x630@1.5: three rows of cards, the third cut by the sign, no blank band; names end with
  "…" after their first ten characters ("Alma Oberha…"); prize legend whole. 1279x663@1.5: same, the third row half
  faded. 390x844: card 1 half under the sign, its name faded with it, no blank band.
- **result**, 1280x630@1.5 and 1279x663@1.5: the winners card whole, the sign under it over real content. 390x844: three
  prize plaques whole, the case grid cut by the sign at its fourth row, no blank band. The 32-letter demo names wrap
  as before on the result (D203 is the registration card only).
- BACKLOG 161 (blank bands) is closed by v0.67.6. Pictures: `SeasonalPlay\cases\n93\` with `badge.json` (n92 removed).

## Preview

- Start page `http://127.0.0.1:4420/preview/`; registration as player
  `http://127.0.0.1:4420/login?next=%2Fgames%2Fcases%2Fauth%2Fwebsite&as=1002`; stage as host `…&as=1001`. A show is
  in open registration. Build badge and merge SHA with its CI are in the task report (they exist only after the merge).

## Questions

1. Send the kit block (Browsers failure) to the kit? Proposal: yes; it removes BACKLOG 160.
2. Journeys that leave a live show behind when they time out make later projects fail too. Proposal: after the kit
   fix, end leftover live shows in a shared `afterEach`; not done now (D204: fix only at the cause).
3. The result screen's 32-letter names wrap on two lines at 390x844. Proposal: leave (D203 names the registration card).
