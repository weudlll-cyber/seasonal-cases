/**
 * @file   apps/web/src/stage/phonePlan.ts
 * @brief  The stage's plan on a phone: rows of five cases on straight shelves, scrolling down.
 *
 * Responsibility: pure (SC-N29, D126). Five cases a row (fewer where five do not fit at the least
 *                 size), the largest size at which they fit the width, each case's button at least
 *                 the kit's touch target wide; as many rows as the count needs, one under the other,
 *                 each on its shelf (the line under the cases' feet). The screen scrolls down, never
 *                 sideways (D118); no tables (D126).
 * Depends on:     ./spots.js, ./caseBox.js
 */
import { GAP_X, GAP_Y, type Layout, type Spot } from './spots.js';
import { boxOf, footOf, LID_RISE, PICTURE_INSET } from './caseBox.js';

// A phone's case button (the picture, the stand less the picture's inset of 8 px) is at least 44 px
// wide: the kit's touch target (`--sk-floor-target`).
export const PHONE_LEAST = 44 + PICTURE_INSET;
const PHONE_MOST = 96;
// Cases a row (D126).
const PER_ROW = 5;
// Room above the first row and under the last shelf (px).
const MARGIN = 6;

/** What the phone's rows need: the arena's width, the root font and the fit scale. */
export interface PhoneInput {
  readonly width: number;
  readonly fontPx: number;
  readonly fit: number;
}

export interface PhonePlan {
  readonly size: number;
  readonly layout: Layout;
  // Each row's shelf: the y of the cases' feet (px from the arena's top).
  readonly shelves: readonly number[];
}

/** The columns at a size: five, or as many as fit where five do not. */
function columnsAt(size: number, input: PhoneInput): number {
  const box = boxOf(size, input.fontPx, input.fit);
  return Math.max(1, Math.floor((input.width + GAP_X) / (box.w + GAP_X)));
}

/**
 * Rows of five for n cases: the largest size (at most `PHONE_MOST`) at which five fit the width, else
 * the least size with as many as fit; the columns share the width evenly, so the gaps are even.
 */
export function planPhone(input: PhoneInput, n: number): PhonePlan {
  let size = PHONE_LEAST;
  for (let s = PHONE_MOST; s >= PHONE_LEAST; s -= 1) {
    if (columnsAt(s, input) >= PER_ROW) {
      size = s;
      break;
    }
  }
  const cols = Math.min(PER_ROW, columnsAt(size, input));
  const box = boxOf(size, input.fontPx, input.fit);
  // An opened case's lid reaches a little above its box: the rows keep that room, so it never lies over
  // the plates of the row above (D127: each plate stays right under its case).
  const step = box.h + GAP_Y + Math.ceil(LID_RISE * box.picture);
  const rows = Math.ceil(n / cols);
  const spots: Spot[] = Array.from({ length: n }, (_, i) => ({
    x: ((i % cols) + 0.5) * (input.width / cols),
    y: MARGIN + (Math.floor(i / cols) + 0.5) * step,
  }));
  const shelves = Array.from({ length: rows }, (_, r) => footOf(MARGIN + (r + 0.5) * step, box));
  return { size, layout: { spots, height: rows * step + 2 * MARGIN }, shelves };
}
