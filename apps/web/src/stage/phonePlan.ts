/**
 * @file   apps/web/src/stage/phonePlan.ts
 * @brief  The stage's plan on a phone: straight rows of cases, filling the arena's height.
 *
 * Responsibility: pure (SC-N29). As many columns as fit with each case's button at least the kit's
 *                 touch target wide, the largest size at which the rows fill the visible height, the
 *                 columns sharing the width evenly; where even the least size does not fit the height
 *                 the arena grows and scrolls down, never sideways (D118). The table keeps its full
 *                 leg here: the phone scrolls, so no room is tight.
 * Depends on:     ./arc.js, ./stagePlan.js (boxOf)
 */
import { GAP_X, GAP_Y, type Layout, type Spot } from './arc.js';
import { boxOf, PICTURE_INSET } from './stagePlan.js';

// A phone's case button (the picture, the stand less the picture's inset of 8 px) is at least 44 px
// wide: the kit's touch target (`--sk-floor-target`).
export const PHONE_LEAST = 44 + PICTURE_INSET;
export const PHONE_MOST = 96;

/** What the phone's grid needs: the arena's width, the height it shows and the owner's plate. */
export interface PhoneInput {
  readonly width: number;
  readonly height: number;
  readonly fontPx: number;
  readonly fit: number;
}

export interface PhonePlan {
  readonly size: number;
  readonly layout: Layout;
}

/**
 * Straight rows for n cases: the largest size (at most `PHONE_MOST`) at which the rows fill the
 * visible height without scrolling, as many columns as the width holds at that size; where even the
 * least size does not fit the height the arena grows and scrolls down. The columns share the width
 * evenly, so the gaps are even.
 */
export function planPhone(input: PhoneInput, n: number): PhonePlan {
  const rowsAt = (size: number): { cols: number; rows: number; step: number } => {
    const box = boxOf(size, input.fontPx, input.fit);
    const cols = Math.max(1, Math.floor((input.width + GAP_X) / (box.w + GAP_X)));
    return { cols, rows: Math.ceil(n / cols), step: box.h + GAP_Y };
  };
  let size = PHONE_LEAST;
  for (let s = PHONE_MOST; s >= PHONE_LEAST; s -= 1) {
    const at = rowsAt(s);
    if (at.rows * at.step <= input.height) {
      size = s;
      break;
    }
  }
  const { cols, rows, step } = rowsAt(size);
  // Fewer rows than the height holds: the rows spread (by half a row at the most).
  const each = Math.min(step * 1.5, Math.max(step, input.height / rows));
  const spots: Spot[] = Array.from({ length: n }, (_, i) => ({
    x: ((i % cols) + 0.5) * (input.width / cols),
    y: (Math.floor(i / cols) + 0.5) * each,
  }));
  return { size, layout: { spots, height: Math.max(input.height, rows * each), rings: rows } };
}
