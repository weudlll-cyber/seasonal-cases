/**
 * @file   apps/web/src/stage/rowsRoom.ts
 * @brief  The room the PC's rows keep between them (D128, D129): what a row's cases leave under them, and
 *         how far that reaches into the opened lids of the row below or into the front case's rise.
 *
 * Responsibility: pure. A case in a row leaves its closed body down to its foot and its owner plate under
 *                 it (`undersOf`, ./plates.ts places the plates, those of a staggered row's lower levels included).
 *                 Any case may be opened, so the plan keeps every case's opened lid free: it reaches the
 *                 box's `reach` above its foot, its ajar lid as drawn (./caseReach.ts, D130), and is at most
 *                 `LID_HALF` picture widths wide each side of its centre (./caseBox.ts). `reachInto` says how
 *                 far (px) the parts of one row reach below the tops of given boxes (the front row's lids):
 *                 0 or less where they clear them, which ./rowsPlan.ts keeps; `lowestOf` is how low they
 *                 reach, which the front case's body and label stand under where the floor lets them
 *                 (./rowsShift.ts, D131). Knows no DOM.
 * Depends on:     ./spots.js (types), ./caseBox.js, ./plates.js
 */
import type { Spot } from './spots.js';
import { footOf, LID_HALF, type Box } from './caseBox.js';
import { platesFor } from './plates.js';

/** A part a case leaves under it: centred at `x`, `half` px each side, its lowest edge at `bottom`. */
export interface Under {
  readonly x: number;
  readonly half: number;
  readonly bottom: number;
}

/** A box another row's parts must clear: centred at `x`, `half` px each side, its top at `top`. */
export interface Top {
  readonly x: number;
  readonly half: number;
  readonly top: number;
}

/** The parts of the cases at `spots` (one row, left to right): each body to its foot, each plate
 * (as ./plates.ts places it in an arena `width` wide, `levels` its staggered row's plate levels) under it. */
export function undersOf(
  spots: readonly Spot[],
  box: Box,
  plate: { width: number; widest: number; levels: readonly number[] },
): Under[] {
  const room = { width: plate.width, height: Number.POSITIVE_INFINITY, blocks: [] };
  const plates = platesFor(spots, box, room, plate);
  return spots.flatMap((s, i) => {
    const foot = footOf(s.y, box);
    const p = plates[i];
    // Any case may be opened: its body as wide as an opened one's front.
    const body = { x: s.x, half: LID_HALF * box.picture, bottom: foot };
    if (p === undefined) return [body];
    // The plate's top: the stand's bottom (the box's centre less half its height, plus the stand) and its dy.
    const top = s.y - box.h / 2 + box.stand + p.dy;
    return [body, { x: s.x, half: p.width / 2, bottom: top + box.plate }];
  });
}

/** The opened lids of the cases at `spots`: their tops and half widths. */
export const lidsOf = (spots: readonly Spot[], box: Box): Top[] =>
  spots.map((s) => ({
    x: s.x,
    half: LID_HALF * box.picture,
    top: footOf(s.y, box) - box.reach,
  }));

/** How far (px) the `unders` reach below the tops of the `tops` they stand over; -Infinity where none
 * stands over any. */
export function reachInto(unders: readonly Under[], tops: readonly Top[]): number {
  let reach = Number.NEGATIVE_INFINITY;
  for (const t of tops)
    for (const u of unders) {
      if (Math.abs(u.x - t.x) >= u.half + t.half) continue;
      reach = Math.max(reach, u.bottom - t.top);
    }
  return reach;
}

// Under the lowest name line, px (D144).
export const FLOOR_GAP = 2;

/** How far (px) the `unders` end above the bottom of an arena `height` high; negative where below it. */
export const floorLeft = (height: number, unders: readonly Under[]): number =>
  height - FLOOR_GAP - lowestOf(unders);

/** The lowest edge of all the `unders`, px. */
export const lowestOf = (unders: readonly Under[]): number =>
  unders.reduce((m, u) => Math.max(m, u.bottom), Number.NEGATIVE_INFINITY);
