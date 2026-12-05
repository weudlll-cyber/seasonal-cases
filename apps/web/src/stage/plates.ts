/**
 * @file   apps/web/src/stage/plates.ts
 * @brief  Where each case's owner plate stands and how wide it may be, so no plate lies over a case,
 *         its number, another plate, the front case or the arena's edge.
 *
 * Responsibility: pure (D119). A plate is wide enough for ten characters at the text floor and may be
 *                 wider than its case, centred under it; it may lie over a neighbour's table (only drawn
 *                 behind it) but never over a case's picture, its number, another plate, the front case
 *                 or the arena's edge. Cases are taken in reading order; each plate is at the full width
 *                 on the line under its stand where nothing is in its way; where it would meet another
 *                 plate or a picture it moves down (to a free edge, or one line, at most
 *                 `PLATE_DROP_LINES`); where it still would, it is as wide as the room allows, all
 *                 plates being cut together a step at a time until none is squeezed. The answer is for
 *                 every plate shown at once, so it never changes while the show goes on.
 * Depends on:     ./arc.js (types), ./stagePlan.js (Box)
 */
import type { Block, Spot } from './arc.js';
import { PLATE_DROP_LINES, type Box } from './stagePlan.js';

/** One plate: its widest width in px and how far down from the stand it stands (0 or a line). */
export interface PlateSlot {
  readonly width: number;
  readonly dy: number;
}

const SHRINK_STEP = 4;
// A plate narrower than this share of the widest one counts as squeezed.
const SQUEEZED = 0.6;
// Where nothing else is free: a dot and its padding.
const MIN_WIDTH = 16;

interface Rect {
  readonly x0: number;
  readonly x1: number;
  readonly y0: number;
  readonly y1: number;
}

const meets = (a: Rect, b: Rect): boolean =>
  a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;

/** What every plate has to keep clear of: the arena's walls and the front case's block. */
export interface Room {
  readonly width: number;
  readonly height: number;
  readonly block: Block;
}

/**
 * The plates for the cases at `spots`. Where a dense stage leaves a plate no room at any width, every
 * plate's widest width is cut a step and the whole row of plates is laid again, so the plates stay
 * clear of each other whatever the stage (the widest that does it is the answer).
 */
export function platesFor(
  spots: readonly Spot[],
  box: Box,
  room: Room,
  widest: number,
): PlateSlot[] {
  let out: PlateSlot[] = [];
  for (let cap = widest; cap >= MIN_WIDTH; cap -= SHRINK_STEP) {
    const laid = layPlates(spots, box, room, { cap, widest });
    out = laid.slots;
    if (!laid.stuck) break;
  }
  return out;
}

/** One pass of plates in reading order (top to bottom, then left to right) up to width `widest`. */
function layPlates(
  spots: readonly Spot[],
  box: Box,
  room: Room,
  width: { cap: number; widest: number },
): { slots: PlateSlot[]; stuck: boolean } {
  const { cap: widest, widest: widest0 } = width;
  let stuck = false;
  // What a plate must keep clear of is a case's picture (with its number); a plate may lie over a
  // neighbour's table, which is only drawn behind it.
  const stands: Rect[] = spots.map((s) => ({
    x0: s.x - box.picture / 2,
    x1: s.x + box.picture / 2,
    y0: s.y - box.h / 2,
    y1: s.y - box.h / 2 + box.pictureH,
  }));
  const front: Rect = {
    x0: room.block.x0,
    x1: room.block.x1,
    y0: room.height - room.block.bottom - room.block.height,
    y1: room.height - room.block.bottom,
  };
  const order = spots.map((_, i) => i).sort((a, b) => cmp(spots[a], spots[b]));
  const placed: Rect[] = [];
  const out: PlateSlot[] = spots.map(() => ({ width: widest, dy: 0 }));
  for (const i of order) {
    const s = spots[i];
    if (s === undefined) continue;
    const free = (r: Rect): boolean =>
      r.x0 >= 0 &&
      r.x1 <= room.width &&
      r.y1 <= room.height &&
      !placed.some((p) => meets(p, r)) &&
      !stands.some((c, j) => j !== i && meets(c, r)) &&
      !(room.block.height > 0 && meets(front, r));
    const best = bestPlate({ s, i, stands, box, widest, free, ends: placed.map((p) => p.y1) });
    // Squeezed under 60 % of the widest (about six characters), or not placed at all: the pass is stuck.
    if (best.stuck || best.slot.width < Math.min(widest, SQUEEZED * widest0)) stuck = true;
    out[i] = best.slot;
    placed.push(best.rect);
  }
  return { slots: out, stuck };
}

const cmp = (a: Spot | undefined, b: Spot | undefined): number =>
  a === undefined || b === undefined ? 0 : a.y - b.y || a.x - b.x;

/**
 * The widest plate at the least shift down (none, a part of a line where a neighbour's lower edge
 * frees it, or one line), and where that is.
 */
function bestPlate(c: {
  s: Spot;
  i: number;
  stands: readonly Rect[];
  box: Box;
  widest: number;
  free: (r: Rect) => boolean;
  // The lower edges of the plates placed before.
  ends: readonly number[];
}): { slot: PlateSlot; rect: Rect; stuck: boolean } {
  const { s, i, stands, box, widest, free, ends } = c;
  const top = s.y - box.h / 2 + box.stand;
  const rectOf = (dy: number, width: number): Rect => ({
    x0: s.x - width / 2,
    x1: s.x + width / 2,
    y0: top + dy,
    y1: top + dy + box.plate,
  });
  // The shifts to try, least first: where a stand or a plate near by ends, and a whole line.
  const edges = [
    ...stands.flatMap((c, j) => (j === i ? [] : [c.y1 - top])),
    ...ends.map((y) => y - top),
  ];
  const shifts = [0, ...edges, box.plate]
    .filter((d) => d >= 0 && d <= PLATE_DROP_LINES * box.plate)
    .sort((x, y) => x - y);
  for (let width = widest; width > MIN_WIDTH; width -= SHRINK_STEP) {
    for (const dy of shifts) {
      if (free(rectOf(dy, width))) {
        return { slot: { width, dy }, rect: rectOf(dy, width), stuck: false };
      }
    }
  }
  // Nothing is free at any width (a dense stage): the dot alone, on the first line.
  return { slot: { width: MIN_WIDTH, dy: 0 }, rect: rectOf(0, MIN_WIDTH), stuck: true };
}
