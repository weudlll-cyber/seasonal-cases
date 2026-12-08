/**
 * @file   apps/web/src/stage/rowsRoom.ts
 * @brief  The room the PC's rows keep between them (D128): what a row's cases leave under them, how far
 *         that reaches into the opened lids of the row below, into the front case's rise and into the owner
 *         badge's band.
 *
 * Responsibility: pure. A case in a row leaves its closed body down to its foot and its owner plate under
 *                 it (`undersOf`, ./plates.ts places the plates, the low ones of a staggered row included).
 *                 Any case may be opened, so the plan keeps every case's opened lid free: it reaches
 *                 `LID_RISE` picture widths above the picture's box and is at most `LID_HALF` picture widths
 *                 wide each side of its centre (./caseBox.ts). `reachInto` says how far (px) the
 *                 parts of one row reach below the tops of given boxes (the front row's lids, the front case's
 *                 rise, the badge's band): 0 or less where they clear them. ./rowsPlan.ts moves the rows by
 *                 these numbers. Knows no DOM.
 * Depends on:     ./spots.js (types), ./caseBox.js, ./plates.js
 */
import type { Spot } from './spots.js';
import { footOf, LID_HALF, LID_RISE, type Box } from './caseBox.js';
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
 * (as ./plates.ts places it in an arena `width` wide, `lows` its staggered row's low plates) under it. */
export function undersOf(
  spots: readonly Spot[],
  box: Box,
  plate: { width: number; widest: number; lows: readonly boolean[] },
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
    top: footOf(s.y, box) - box.pictureH - LID_RISE * box.picture,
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

/** The lowest edge of all the `unders`, px. */
export const lowestOf = (unders: readonly Under[]): number =>
  unders.reduce((m, u) => Math.max(m, u.bottom), Number.NEGATIVE_INFINITY);
