/**
 * @file   apps/web/src/stage/plates.ts
 * @brief  Where each case's owner plate stands and how wide it may be: right under its own case.
 *
 * Responsibility: pure (D119, D127). Each plate stands directly under its own case, centred on it, its top
 *                 at most 0.15 closed-case heights under the case's foot (`plateDrop`), in both PC rows and
 *                 on a phone; it never moves away from its case. It is at most ten characters wide at its
 *                 text size (./caseBox.ts `widestPlate`) and at most its row's pitch less `PLATE_APART`
 *                 (`plateCap`), so the plates of one row never meet; where it would still meet another case's
 *                 closed body, another plate, the front case's parts or the arena's walls, it is narrower, a
 *                 step at a time, down to its dot. The PC plan keeps the back row so high that its plates
 *                 clear the front row's cases (./rowsPlan.ts). The answer is for every plate shown at once,
 *                 so it never changes while the show goes on.
 * Depends on:     ./spots.js (types), ./caseBox.js
 */
import type { Block, Spot } from './spots.js';
import { CLOSED_HIGH, footOf, type Box } from './caseBox.js';

/** One plate: its widest width in px and how far it is lifted from its place under the stand (px, never
 * down: 0 or less). */
export interface PlateSlot {
  readonly width: number;
  readonly dy: number;
}

const SHRINK_STEP = 4;
// Where nothing else is free: a dot and its padding.
const MIN_WIDTH = 16;
// Two plates of one row stay this far apart, px.
export const PLATE_APART = 4;
// D127: a plate's top stands at most this share of a closed case's height under the case's foot.
const UNDER_MOST = 0.15;

interface Rect {
  readonly x0: number;
  readonly x1: number;
  readonly y0: number;
  readonly y1: number;
}

const meets = (a: Rect, b: Rect): boolean =>
  a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;

/** What every plate has to keep clear of: the arena's walls and the parts the front case takes. */
export interface Room {
  readonly width: number;
  readonly height: number;
  readonly blocks: readonly Block[];
}

/** The widest a plate may be in a row whose cases stand `pitch` px apart. */
export const plateCap = (pitch: number, widest: number): number =>
  Math.max(MIN_WIDTH, Math.min(widest, pitch - PLATE_APART));

/**
 * Where a plate stands under its case: its top `top` px under the case's foot, and the lift `dy` from its
 * place under the stand (the shadow and 2 px), where that place would be more than 0.15 case heights down.
 */
export function plateDrop(box: Box): { top: number; dy: number } {
  const under = box.stand - box.pictureH;
  const top = Math.min(under, UNDER_MOST * CLOSED_HIGH * box.picture);
  return { top, dy: top - under };
}

/** How far each case stands from its nearest neighbour in its row: both plans give the spots row by row,
 * left to right, so a row is a run of growing x. */
function pitches(spots: readonly Spot[]): number[] {
  const apart = (i: number, j: number): number => {
    const a = spots[i];
    const b = spots[j];
    if (a === undefined || b === undefined) return Number.POSITIVE_INFINITY;
    return i < j ? (b.x > a.x ? b.x - a.x : Number.POSITIVE_INFINITY) : apart(j, i);
  };
  return spots.map((_, i) => Math.min(apart(i, i - 1), apart(i, i + 1)));
}

/** The plates for the cases at `spots` (row by row, left to right), each right under its case. */
export function platesFor(
  spots: readonly Spot[],
  box: Box,
  room: Room,
  widest: number,
): PlateSlot[] {
  const { top, dy } = plateDrop(box);
  // A case's closed body, its handle included: what another case's plate keeps clear of.
  const bodies: Rect[] = spots.map((s) => {
    const foot = footOf(s.y, box);
    const half = box.picture / 2;
    return { x0: s.x - half, x1: s.x + half, y0: foot - CLOSED_HIGH * box.picture, y1: foot };
  });
  const front: Rect[] = room.blocks
    .filter((b) => b.height > 0)
    .map((b) => ({
      x0: b.x0,
      x1: b.x1,
      y0: room.height - b.bottom - b.height,
      y1: room.height - b.bottom,
    }));
  const caps = pitches(spots).map((p) => plateCap(p, widest));
  const placed: Rect[] = [];
  return spots.map((s, i) => {
    const y0 = footOf(s.y, box) + top;
    const rectOf = (width: number): Rect => ({
      x0: s.x - width / 2,
      x1: s.x + width / 2,
      y0,
      y1: y0 + box.plate,
    });
    const free = (r: Rect): boolean =>
      r.x0 >= 0 &&
      r.x1 <= room.width &&
      r.y1 <= room.height &&
      !placed.some((p) => meets(p, r)) &&
      !bodies.some((c, j) => j !== i && meets(c, r)) &&
      !front.some((b) => meets(b, r));
    let width = caps[i] ?? MIN_WIDTH;
    while (width > MIN_WIDTH && !free(rectOf(width)))
      width = Math.max(MIN_WIDTH, width - SHRINK_STEP);
    placed.push(rectOf(width));
    return { width, dy };
  });
}
