/**
 * @file   apps/web/src/stage/plateLevels.ts
 * @brief  A plan's rows and the levels its plates would stagger on if every case had a whole plate.
 *
 * Responsibility: pure (D128, D133). `rowsOf` finds each spot's row and place; `plateLevels` says which level
 *                 each plate stands on where every one is ten characters wide: the room the plans keep
 *                 (./rowsPlan.ts, ./phonePlan.ts); the standing plates take what of it they need (./plateStand.ts).
 * Depends on:     ./spots.js (types)
 */
import type { Spot } from './spots.js';

// Two plates of one row stay this far apart, px.
export const PLATE_APART = 2;
// How many levels a row's plates stagger on at most: a PC's rows three (D133), a phone's shelves two (D128).
export const PC_LEVELS = 3;
export const PHONE_LEVELS = 2;

/** The rows of a plan's spots: both plans give them row by row, left to right, so a row is a run of growing
 * x. Returns each spot's row and its place in it. */
export function rowsOf(spots: readonly Spot[]): { row: number; at: number }[] {
  let row = 0;
  let at = 0;
  return spots.map((s, i) => {
    const before = spots[i - 1];
    if (before !== undefined && s.x <= before.x) {
      row += 1;
      at = 0;
    } else if (before !== undefined) at += 1;
    return { row, at };
  });
}

/** The least distance between two neighbours of each row, over the plans given. */
export function closestInRows(plans: readonly (readonly Spot[])[]): Map<number, number> {
  const places = rowsOf(plans[0] ?? []);
  const closest = new Map<number, number>();
  for (const spots of plans) {
    spots.forEach((s, i) => {
      const next = spots[i + 1];
      const place = places[i];
      if (next === undefined || place === undefined || places[i + 1]?.row !== place.row) return;
      closest.set(
        place.row,
        Math.min(closest.get(place.row) ?? Number.POSITIVE_INFINITY, next.x - s.x),
      );
    });
  }
  return closest;
}

/**
 * The level each plate stands on (D128, D133): in a row where two neighbours, in any of the plans given (the
 * idle and the held one, so a plate never changes its height between them), stand closer than a whole plate
 * and its gap, the plates alternate on as many levels (at most `most`) as it takes for two plates of one
 * level to be a whole plate and its gap apart, level 0 the highest; a row with room has them all on level 0.
 * The plans give the same cases in the same rows. `extra`: levels more in a row that staggers at all (the re-plan
 * where a plate found no free level, ./plateStand.ts).
 */
export function plateLevels(
  plans: readonly (readonly Spot[])[],
  widest: number,
  most: number = PHONE_LEVELS,
  extra = 0,
): number[] {
  const places = rowsOf(plans[0] ?? []);
  const closest = closestInRows(plans);
  return places.map((p) => {
    const apart = closest.get(p.row) ?? Number.POSITIVE_INFINITY;
    const need = Math.ceil((widest + PLATE_APART) / apart - 1e-9);
    return p.at % Math.min(most, need > 1 ? need + extra : 1);
  });
}
