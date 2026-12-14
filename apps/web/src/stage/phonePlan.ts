/**
 * @file   apps/web/src/stage/phonePlan.ts
 * @brief  The stage's plan on a phone: rows of five cases on straight shelves, scrolling down.
 *
 * Responsibility: pure (SC-N29, D126, D128). Five cases a row (fewer where five do not fit), the largest
 *                 size at which they fit, each case's button at least the kit's touch target wide; as many
 *                 rows as the count needs, one under the other, each on its shelf (the line under the cases'
 *                 feet). The outermost columns keep half an owner plate from the walls, so every plate,
 *                 centred under its case, keeps its ten characters (D128); where the columns stand closer
 *                 than a plate, the plates stagger (./plates.ts `plateLevels`) and each row keeps the room of
 *                 a second plate line (a third on the re-plan). The screen scrolls down, never sideways (D118); no tables (D126).
 * Depends on:     ./spots.js, ./caseBox.js, ./plates.js
 */
import { GAP_X, GAP_Y, type Layout, type Spot } from './spots.js';
import { boxOf, footOf, PICTURE_INSET, widestPlate } from './caseBox.js';
import { PLATE_APART } from './plateLevels.js';
import { lowDrop } from './plates.js';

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
  // Levels more for staggered rows: the one re-plan where a plate found none free (./plateStand.ts).
  readonly extra?: number;
}

export interface PhonePlan {
  readonly size: number;
  readonly layout: Layout;
  // Each row's shelf: the y of the cases' feet (px from the arena's top).
  readonly shelves: readonly number[];
}

/** The largest size at which a case's box and the gap fit `pitch`, or null where not even the least does. */
function sizeFor(pitch: number, input: PhoneInput): number | null {
  for (let s = PHONE_MOST; s >= PHONE_LEAST; s -= 1) {
    if (boxOf(s, input.fontPx, input.fit).w + GAP_X <= pitch) return s;
  }
  return null;
}

/**
 * The columns: five, or as many as fit, their outermost centres half a plate from the walls, the cases at
 * the largest size the pitch allows; staggered plates (two pitches apart) must hold a whole plate.
 */
function columnsOf(input: PhoneInput, widest: number) {
  const edge = widest / 2 + 1;
  for (let cols = PER_ROW; cols > 1; cols -= 1) {
    const pitch = (input.width - 2 * edge) / (cols - 1);
    const size = sizeFor(pitch, input);
    if (size !== null && 2 * pitch - PLATE_APART >= widest) return { cols, pitch, size, edge };
  }
  return { cols: 1, pitch: Number.POSITIVE_INFINITY, size: PHONE_LEAST, edge: input.width / 2 };
}

/** Rows of five (or as many as fit) for n cases, on shelves one under the other. */
export function planPhone(input: PhoneInput, n: number): PhonePlan {
  const widest = widestPlate(input.fontPx, input.fit);
  const { cols, pitch, size, edge } = columnsOf(input, widest);
  const box = boxOf(size, input.fontPx, input.fit);
  // An opened case's ajar lid may reach above its box (./caseReach.ts, D130): the rows keep that room,
  // so it never lies over the plates of the row above (D127); a staggered row keeps its low plates' line too
  // (D128).
  const staggered = pitch < widest + PLATE_APART;
  const lid = Math.max(0, Math.ceil(box.reach - box.pictureH));
  const step = lid + box.h + (staggered ? lowDrop(box) * (1 + (input.extra ?? 0)) : 0) + GAP_Y;
  const rows = Math.ceil(n / cols);
  // A row: its lids' room, the cases' boxes, the low plates' line, the gap.
  const centre = (r: number): number => MARGIN + r * step + lid + box.h / 2;
  const spots: Spot[] = Array.from({ length: n }, (_, i) => ({
    x: cols > 1 ? edge + (i % cols) * pitch : input.width / 2,
    y: centre(Math.floor(i / cols)),
  }));
  const shelves = Array.from({ length: rows }, (_, r) => footOf(centre(r), box));
  return { size, layout: { spots, height: rows * step + 2 * MARGIN }, shelves };
}
