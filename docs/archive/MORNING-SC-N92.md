# Morning sheet SC-N92 (2026-12-24)

Branch `chore/sc-n92`, merged to `master` by PR (merge commit and its CI are in the task report).

## Nightly runs (2026-12-24 UTC, on master 3129296, kit v0.67.1)

Played match success 01:41; **Browsers failure 02:31**; **Sweep failure 03:18**; knip success; static analysis success.
CI of 05:30 had not run yet.

- Browsers (`firefox-webkit`, `Every browser and size`): journeys 1 and 2 fail in firefox-mobile, webkit and
  webkit-mobile (journey 7 in chromium-mobile): the ceremony stays on "Prize 3" and does not reach "Prize 1" within 20 s
  (`e2e/journey1.spec.ts:130`). Passed the night before; the first night on kit v0.67.1 (BACKLOG 160).
- Sweep: the kit's game-bar finding as before (BACKLOG 159).

## Kit versions

Adopted, pins only (D180): **v0.67.2** (K227), **v0.67.3** (K233 to K237), **v0.67.4** (K238 to K240), **v0.67.5**
(K241 to K246). Finished on **v0.67.5**; every awaited tag (v0.67.3, v0.67.4, v0.67.5) appeared; none named a cause in
Cases. `fix/sc-n67` does not exist on origin.

## What is visible (v0.67.5, game mode, 30 cases)

- Registration, player: at 1280x630@1.5 one row of cards shows, the half row below is faded out entirely and a blank band
  of about 120 px stands over "More below"; the prize legend stands whole. At 1279x663@1.5 two rows show, the second
  faded half way, one sign. At 390x844 the page's first card is faded out entirely: a blank band of about 100 px
  over the sign.
- Result: at 1280x630 and 1279x663 the sign stands under the whole first part, real content (the lists) lies below. At
  390x844 prize 3 is faded out and a band of about 130 px stands between prize 2 and the case numbers.

No fault of Cases' own: the blank bands are the kit's fade (K243, K246) wiping a whole item that sits half under the
sign (new in v0.67.4/5; the SC-N90 pictures showed the half card or row).

### Block for the kit (copy)

```
Measurement, Cases, branch chore/sc-n92, commit a94fd3b (kit v0.67.5), game mode, 30 cases:
The fade of an item half under "More below" wipes the whole item and leaves a blank band over the sign.
- registration-player 1280x630@1.5: row 2 of the case cards (4 cards, 160 px high) is gone, ~120 px blank above the sign.
- registration-player 390x844: card 1 of the board is gone, ~100 px blank above the sign.
- result 390x844: the prize 3 plaque is gone, ~130 px blank between prize 2 and the case numbers.
At 1279x663@1.5 the second card row fades half way and reads well. Proposal: fade an item that is more than half
visible only partly, or let the box end on the last whole item.
```

## Preview

Link list and badge are in the task report.

## Questions

1. The Browsers failure (BACKLOG 160): proposal: read the trace of the first failing night run before changing the
   ceremony spec's 20 s; if the kit's v0.67.1 change slowed the ceremony in Firefox/WebKit it goes to the kit.
2. The blank bands: send the block above to the kit? Proposal: yes.
3. Registration names (SC-N90): still waiting for your word on the demo names (whole word, or clamp with "…").
