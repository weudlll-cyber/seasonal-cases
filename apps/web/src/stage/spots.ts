/**
 * @file   apps/web/src/stage/spots.ts
 * @brief  The shapes every stage plan shares: a case's spot, a part of the arena kept free, a layout.
 *
 * Responsibility: types and the gaps between boxes only; the PC's rows are ./rowsPlan.ts, the phone's
 *                 grid ./phonePlan.ts, the plates ./plates.ts. A presentation helper; it knows nothing of
 *                 the show's rules.
 * Depends on:     nothing
 */

export interface Spot {
  // The centre of the case's box, in px from the arena's top left.
  readonly x: number;
  readonly y: number;
}

/** A part of the arena that stays free of cases and plates: a part of the case at the front. */
export interface Block {
  readonly x0: number;
  readonly x1: number;
  // The block's lower edge, in px above the arena's bottom, and its height.
  readonly bottom: number;
  readonly height: number;
}

export interface Layout {
  readonly spots: readonly Spot[];
  // The arena's height: the visible height, or more where a phone's grid does not fit it (it scrolls).
  readonly height: number;
}

// Between two boxes across and down (the phone's grid).
export const GAP_X = 6;
export const GAP_Y = 2;
