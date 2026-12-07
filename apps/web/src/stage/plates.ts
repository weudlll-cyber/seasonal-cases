/**
 * @file   apps/web/src/stage/plates.ts
 * @brief  Where each case's owner plate stands and how wide it may be, so no plate lies over a case,
 *         its number, another plate, the front case or the arena's edge.
 *
 * Responsibility: pure (D119). A plate is wide enough for ten characters at the text floor and may be
 *                 wider than its case, centred under it, or over it for the cases the plan names
 *                 (`Room.above`: the PC's back row, whose room under it is the front row's, D126); never
 *                 over a case's picture (its lid's room included), its number, another plate, the front
 *                 case or the arena's edge. Cases are taken row by row, left to right; each plate is at the
 *                 full width on the line next to its case where nothing is in its way; where it would meet
 *                 another plate or a picture it moves away from the case by whole lines (a line and
 *                 `PLATE_SLACK`, at most `PLATE_DROP_LINES`); where it still would, it is as wide as the
 *                 room allows, all plates being cut together a step at a time until none is squeezed. The
 *                 answer is for every plate shown at once, so it never changes while the show goes on.
 * Depends on:     ./spots.js (types), ./caseBox.js
 */
import type { Block, Spot } from './spots.js';
import { PLATE_DROP_LINES, PLATE_SLACK, type Box } from './caseBox.js';

/** One plate: its widest width in px and how far down from its place under the stand it stands (whole
 * lines; negative over the case). */
export interface PlateSlot {
  readonly width: number;
  readonly dy: number;
}

const SHRINK_STEP = 4;
// How far an open lid or risen artifact reaches above a case's picture, in picture widths (a margin
// found by e2e/stageOverlap.spec.ts at 31 cases, SC-N30).
const LID_RISE = 0.08;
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

/** What every plate has to keep clear of: the arena's walls and the parts the front case takes; the first
 * `above` cases have their plates over them. */
export interface Room {
  readonly width: number;
  readonly height: number;
  readonly blocks: readonly Block[];
  readonly above?: number | undefined;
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
    const laid = layPlates(spots, box, room, cap);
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
  widest: number,
): { slots: PlateSlot[]; stuck: boolean } {
  let stuck = false;
  // What a plate must keep clear of is a case's picture (with its number); a plate may lie over a
  // neighbour's table, which is only drawn behind it.
  const stands: Rect[] = spots.map((s) => ({
    x0: s.x - box.picture / 2,
    x1: s.x + box.picture / 2,
    // An opened case's lid and risen artifact reach above its picture: keep that headroom clear too.
    y0: s.y - box.h / 2 - LID_RISE * box.picture,
    y1: s.y - box.h / 2 + box.pictureH,
  }));
  const front: Rect[] = room.blocks
    .filter((b) => b.height > 0)
    .map((b) => ({
      x0: b.x0,
      x1: b.x1,
      y0: room.height - b.bottom - b.height,
      y1: room.height - b.bottom,
    }));
  const order = readingOrder(spots, box.h / 2);
  const placed: Rect[] = [];
  const out: PlateSlot[] = spots.map(() => ({ width: widest, dy: 0 }));
  for (const i of order) {
    const s = spots[i];
    if (s === undefined) continue;
    const free = (r: Rect): boolean =>
      r.x0 >= 0 &&
      r.x1 <= room.width &&
      r.y0 >= 0 &&
      r.y1 <= room.height &&
      !placed.some((p) => meets(p, r)) &&
      !stands.some((c, j) => j !== i && meets(c, r)) &&
      !front.some((b) => meets(b, r));
    const best = bestPlate({ s, box, widest, free, over: i < (room.above ?? 0) });
    if (best.stuck) stuck = true;
    out[i] = best.slot;
    placed.push(best.rect);
  }
  return { slots: out, stuck };
}

/**
 * The cases row by row, top to bottom, left to right in each row: a row is the spots less than `step`
 * below the one before (a row on an arc stands a few px higher in its middle than at its ends).
 */
function readingOrder(spots: readonly Spot[], step: number): number[] {
  const byY = spots.map((_, i) => i).sort((a, b) => (spots[a]?.y ?? 0) - (spots[b]?.y ?? 0));
  const rows: number[][] = [];
  let last = Number.NEGATIVE_INFINITY;
  for (const i of byY) {
    const y = spots[i]?.y ?? 0;
    if (y - last >= step || rows.length === 0) rows.push([]);
    rows[rows.length - 1]?.push(i);
    last = y;
  }
  return rows.flatMap((row) => row.sort((a, b) => (spots[a]?.x ?? 0) - (spots[b]?.x ?? 0)));
}

/**
 * The widest plate at the least shift away from its case by whole lines, and where that is. A line is a
 * plate and `PLATE_SLACK`: neighbours on an arc, a few px apart in height, then never meet on adjacent
 * lines (SC-N38). Over its case (`over`) the first line ends `LID_RISE` above the picture's top.
 */
function bestPlate(c: {
  s: Spot;
  box: Box;
  widest: number;
  free: (r: Rect) => boolean;
  over: boolean;
}): {
  slot: PlateSlot;
  rect: Rect;
  stuck: boolean;
} {
  const { s, box, widest, free, over } = c;
  const top = s.y - box.h / 2 + box.stand;
  const rectOf = (dy: number, width: number): Rect => ({
    x0: s.x - width / 2,
    x1: s.x + width / 2,
    y0: top + dy,
    y1: top + dy + box.plate,
  });
  const line = box.plate + PLATE_SLACK;
  // Over the case: the first line's top, as a shift from the place under the stand.
  const first = over ? s.y - box.h / 2 - LID_RISE * box.picture - 2 - box.plate - top : 0;
  const shifts = Array.from(
    { length: PLATE_DROP_LINES + 1 },
    (_, k) => first + (over ? -k : k) * line,
  );
  for (let width = widest; width > MIN_WIDTH; width -= SHRINK_STEP) {
    for (const dy of shifts) {
      if (free(rectOf(dy, width))) {
        return { slot: { width, dy }, rect: rectOf(dy, width), stuck: false };
      }
    }
  }
  // Nothing is free at any width (a dense stage): the dot alone, on the first line.
  return { slot: { width: MIN_WIDTH, dy: first }, rect: rectOf(first, MIN_WIDTH), stuck: true };
}
