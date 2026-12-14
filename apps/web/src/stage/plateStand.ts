/**
 * @file   apps/web/src/stage/plateStand.ts
 * @brief  Which level each revealed owner's plate takes, at its real width (owner decision 2026-12-13, D153).
 *
 * Responsibility: pure. A plate is placed when its owner is revealed, in the order of revealing: it takes the
 *                 highest level its row's plan keeps room for at which ./plates.ts `platesFor` finds it free, in
 *                 the idle and in the held plan, at what its name asks (at least its ten characters, D133). A plate
 *                 placed earlier is never looked at again, so it never moves. Where no level is free the answer
 *                 says so (`short`), and the stage plans once more with one level more (./useArenaLayout.ts); the
 *                 plate stands on its planned level meanwhile. Nothing is placed for an owner not yet revealed.
 * Depends on:     ./spots.js (type), ./caseBox.js (type), ./plates.js, ./plateLevels.js
 */
import type { Box } from './caseBox.js';
import { rowsOf } from './plateLevels.js';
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

/** Each case's level and whether a plate found none free. */
export interface Stood {
  readonly levels: readonly number[];
  readonly short: boolean;
}

/** The deepest planned level of the row the case at `i` stands in. */
function deepestOf(ground: Ground, i: number): number {
  const places = rowsOf(ground.plans[0] ?? []);
  const inRow = (j: number): boolean => places[j]?.row === places[i]?.row;
  return Math.max(0, ...ground.planned.filter((_, j) => inRow(j)));
}

/** The levels for the standing plates, placed one after the other in `names.order`. */
export function standLevels(ground: Ground, names: Names): Stood {
  const levels = [...ground.planned];
  let short = false;
  names.order.forEach((i, at) => {
    const asked = { order: names.order.slice(0, at + 1), widths: names.widths };
    const need = Math.min(ground.widest, names.widths[i] ?? ground.widest);
    const freeAt = (level: number): boolean => {
      levels[i] = level;
      return ground.plans.every((spots) => {
        const slots = platesFor(spots, ground.box, ground.room, {
          widest: ground.widest,
          levels,
          names: asked,
        });
        return (slots[i]?.width ?? 0) >= need - 0.5;
      });
    };
    const all = Array.from({ length: deepestOf(ground, i) + 1 }, (_, level) => level);
    if (all.some(freeAt)) return;
    short = true;
    levels[i] = ground.planned[i] ?? 0;
  });
  return { levels, short };
}
