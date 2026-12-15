/**
 * @file   apps/web/src/stage/plateStand.ts
 * @brief  Which level each revealed owner's plate takes, at its real width (owner decision 2026-12-13, D153).
 *
 * Responsibility: pure. A plate is placed when its owner is revealed, in the order of revealing: it takes the
 *                 highest level its row's plan keeps room for at which ./plates.ts `platesFor` finds it free, in
 *                 the idle and in the held plan, at what its name asks (at least its ten characters, D133). A plate
 *                 placed earlier is never looked at again, so it never moves. Where no level is free the answer
 *                 says so (`short`), and the stage plans once more with one level more (./useArenaLayout.ts); the
 *                 plate stands on the level that gives it the most width. Nothing is placed for an owner not yet revealed.
 *                 A plate takes no more width than leaves its row's neighbours a level each (`mostAt`), so an owner
 *                 revealed later, in any order, still finds one.
 * Depends on:     ./spots.js (type), ./caseBox.js (type), ./plates.js, ./plateLevels.js
 */
import type { Box } from './caseBox.js';
import { closestInRows, PLATE_APART, rowsOf } from './plateLevels.js';
import { platesFor, type Names, type Room } from './plates.js';
import type { Spot } from './spots.js';

/** The plan the plates stand in: the idle and the held spots, the box, the walls and the planned levels. */
export interface Ground {
  readonly plans: readonly (readonly Spot[])[];
  readonly box: Box;
  readonly room: Room;
  readonly widest: number;
  // The level the plan keeps for each case (./plates.ts `plateLevels`): its row's deepest is the deepest a
  // plate of the row may take.
  readonly planned: readonly number[];
}

/** Each case's level, the names at the widths their plates may take, and whether a plate found none free. */
export interface Stood {
  readonly levels: readonly number[];
  readonly names: Names;
  readonly short: boolean;
}

/** The deepest planned level of the row the case at `i` stands in. */
function deepestOf(ground: Ground, i: number): number {
  const places = rowsOf(ground.plans[0] ?? []);
  const inRow = (j: number): boolean => places[j]?.row === places[i]?.row;
  return Math.max(0, ...ground.planned.filter((_, j) => inRow(j)));
}

/**
 * The most width the plate of the case at `i` may take. Two plates on one level must not meet: where the row has
 * a second and third level, one may reach over the next case (two pitches less the gap), so only its two
 * neighbours can stand in its way and three levels always leave one of them free; a row on one level stops at
 * the next case.
 */
function mostAt(ground: Ground, i: number): number {
  const row = rowsOf(ground.plans[0] ?? [])[i]?.row ?? 0;
  const pitch = closestInRows(ground.plans).get(row) ?? Number.POSITIVE_INFINITY;
  return pitch * Math.min(2, deepestOf(ground, i) + 1) - PLATE_APART;
}

/** The levels for the standing plates, placed one after the other in `names.order`. */
export function standLevels(ground: Ground, asks: Names): Stood {
  // A hole of the sparse list (no plate) stays a hole.
  const names = { ...asks, widths: asks.widths.map((w, i) => Math.min(w, mostAt(ground, i))) };
  const levels = [...ground.planned];
  let short = false;
  names.order.forEach((i, at) => {
    const asked = { ...names, order: names.order.slice(0, at + 1) };
    const need = names.least[i] ?? ground.widest;
    const widthAt = (level: number): number => {
      levels[i] = level;
      const widths = ground.plans.map((spots) => {
        const slots = platesFor(spots, ground.box, ground.room, {
          widest: ground.widest,
          levels,
          names: asked,
        });
        return slots[i]?.width ?? 0;
      });
      return Math.min(...widths);
    };
    const all = Array.from({ length: deepestOf(ground, i) + 1 }, (_, level) => widthAt(level));
    const free = all.findIndex((width) => width >= need - 0.5);
    short ||= free < 0;
    // Where no level has what the name asks (a wall close by), the one that gives the most.
    levels[i] = free < 0 ? all.indexOf(Math.max(...all)) : free;
  });
  return { levels, names, short };
}
