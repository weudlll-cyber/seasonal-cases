/**
 * @file   apps/web/src/stage/plates.ts
 * @brief  Where each case's owner plate stands and how wide it may be: right under its own case.
 *
 * Responsibility: pure (D119, D127, D128, D129). Each plate starts directly under its own case, centred on
 *                 it, its top at most `PLATE_TOP` px under the case's foot (`plateDrop`), in both PC rows and
 *                 on a phone; it never moves aside and never drops along a row's arc. It is at least as wide as
 *                 ten characters of a name at its text size (./caseBox.ts `widestPlate`) and as wide as fits
 *                 under its case beyond that (D136), cut only by what is in its way. Where a row's cases
 *                 stand closer than that and a gap (`PLATE_APART`), the row is staggered (D128, D133): the
 *                 plates alternate on as many levels as it takes (`plateLevels`: two on a phone, up to three
 *                 on a PC's rows), each level one plate line and 2 px under the one above (`LOW_GAP`; on a
 *                 PC's arc under the lower neighbour's plate, which stands lower by the arc's fall between the
 *                 two feet), never more, so two plates of one level are a whole plate and its gap apart and
 *                 each keeps its ten characters. Where a plate
 *                 would still meet another case's closed body, another plate, the front case's parts or the
 *                 arena's walls, it is narrower, a step at a time, down to its dot; the plans keep that from
 *                 happening (./rowsPlan.ts, ./phonePlan.ts). The answer is for every plate shown at once, so
 *                 it never changes while the show goes on.
 * Depends on:     ./spots.js (types), ./caseBox.js
 */
import type { Block, Spot } from './spots.js';
import { CLOSED_HIGH, footOf, LID_HALF, type Box } from './caseBox.js';

/** One plate: its widest width in px, how far it stands from its place under the stand (px: lifted where
 * that place would be more than `PLATE_TOP` px down, lowered by its level's plate lines in a staggered row),
 * its level in the stagger (0: the highest) and whether it stands low (a level above 0). */
export interface PlateSlot {
  readonly width: number;
  readonly dy: number;
  readonly level: number;
  readonly low: boolean;
}

const SHRINK_STEP = 4;
// Where nothing else is free: a dot and its padding.
const MIN_WIDTH = 16;
// Two plates of one row stay this far apart, px.
export const PLATE_APART = 2;
// A staggered row's low plate stands one plate line and this many px lower (D128).
export const LOW_GAP = 2;
// D129: a plate's top stands at most this many px under its case's foot (the all-sizes test allows 6).
export const PLATE_TOP = 3;
// How many levels a row's plates stagger on at most: a PC's rows three (D133), a phone's shelves two (D128).
// A plate never grows beyond this many times its ten characters: the longest name has 32 (D136).
const NAME_TIMES = 3.2;
const GROW_PLAY = 4;
export const PC_LEVELS = 3;
export const PHONE_LEVELS = 2;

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

/**
 * Where a plate stands under its case: its top `top` px under the case's foot, and the lift `dy` from its
 * place under the stand (the shadow and 2 px), where that place would be more than `PLATE_TOP` px down.
 */
export function plateDrop(box: Box): { top: number; dy: number } {
  const under = box.stand - box.pictureH;
  const top = Math.min(under, PLATE_TOP);
  return { top, dy: top - under };
}

/** How much lower a staggered row's low plate stands, px. */
export const lowDrop = (box: Box): number => box.plate + LOW_GAP;

/** The rows of a plan's spots: both plans give them row by row, left to right, so a row is a run of growing
 * x. Returns each spot's row and its place in it. */
function rowsOf(spots: readonly Spot[]): { row: number; at: number }[] {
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

/**
 * The level each plate stands on (D128, D133): in a row where two neighbours, in any of the plans given (the
 * idle and the held one, so a plate never changes its height between them), stand closer than a whole plate
 * and its gap, the plates alternate on as many levels (at most `most`) as it takes for two plates of one
 * level to be a whole plate and its gap apart, level 0 the highest; a row with room has them all on level 0.
 * The plans give the same cases in the same rows.
 */
export function plateLevels(
  plans: readonly (readonly Spot[])[],
  widest: number,
  most: number = PHONE_LEVELS,
): number[] {
  const first = plans[0] ?? [];
  const places = rowsOf(first);
  // The least distance between two neighbours of each row, over the plans.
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
  return places.map((p) => {
    const apart = closest.get(p.row) ?? Number.POSITIVE_INFINITY;
    const need = Math.ceil((widest + PLATE_APART) / apart - 1e-9);
    return p.at % Math.min(most, Math.max(1, need));
  });
}

/** How far each case stands from the nearest one of its row whose plate stands on the same level. */
function pitches(spots: readonly Spot[], levels: readonly number[]): number[] {
  const places = rowsOf(spots);
  return spots.map((s, i) => {
    let least = Number.POSITIVE_INFINITY;
    for (const j of [i - 3, i - 2, i - 1, i + 1, i + 2, i + 3]) {
      const o = spots[j];
      if (o === undefined || places[j]?.row !== places[i]?.row) continue;
      if ((levels[j] ?? 0) !== (levels[i] ?? 0)) continue;
      least = Math.min(least, Math.abs(o.x - s.x));
    }
    return least;
  });
}

/** The closed bodies of the cases at `spots`, their handles included, as wide as an opened one's front:
 * what another case's plate keeps clear of. */
const bodiesOf = (spots: readonly Spot[], box: Box): Rect[] =>
  spots.map((s) => {
    const foot = footOf(s.y, box);
    const half = LID_HALF * box.picture;
    return { x0: s.x - half, x1: s.x + half, y0: foot - CLOSED_HIGH * box.picture, y1: foot };
  });

/**
 * How much lower than its place each plate stands, px: a plate of level k in a staggered row k plate lines
 * and `LOW_GAP`s under its place, at least one line and `LOW_GAP` under every plate of a higher level that
 * it stands over, and, on a PC's arc, under the foot of a neighbour that hangs lower than its place and whose
 * closed body reaches into the plate's width (D133: a plate keeps its ten characters instead of the case
 * shrinking); plate by plate from the highest level down, so the levels follow each other by one plate line.
 * A plate with nothing in its way: none.
 */
function dropsOf(
  spots: readonly Spot[],
  box: Box,
  plate: { widest: number; levels: readonly number[] },
): number[] {
  const { widest, levels } = plate;
  const places = rowsOf(spots);
  const feet = spots.map((s) => footOf(s.y, box));
  const reach = widest / 2 + LID_HALF * box.picture;
  const { top } = plateDrop(box);
  const downs = spots.map(() => 0);
  /** What the plate at `j` asks of the drop of the plate at `i`: its closed body in the plate's way where it
   * hangs lower, its own plate where that stands higher (a lower level) and overlaps. */
  const xs = spots.map((s) => s.x);
  const at = (list: readonly number[], i: number): number => list[i] ?? 0;
  const asked = (i: number, j: number): number => {
    const gap = Math.abs(at(xs, j) - at(xs, i));
    const fall = at(feet, j) - at(feet, i);
    // A `LOW_GAP` of play: the body's painted edge (its shadow and handle) is not its box (D134, measured at
    // 900x800 with 24 cases: a plate lay 1.1 px into its neighbour's body).
    const body = gap < reach ? fall - top + LOW_GAP : 0;
    const above = at(levels, j) < at(levels, i) && gap < widest + PLATE_APART;
    return Math.max(body, above ? fall + at(downs, j) + lowDrop(box) : 0);
  };
  const most = Math.max(0, ...levels);
  for (let level = 0; level <= most; level += 1)
    spots.forEach((_, i) => {
      if (levels[i] !== level) return;
      const others = spots
        .map((__, j) => j)
        .filter((j) => j !== i && places[j]?.row === places[i]?.row);
      downs[i] = Math.max(level * lowDrop(box), ...others.map((j) => asked(i, j)));
    });
  return downs;
}

/** The plates for the cases at `spots` (row by row, left to right), each right under its case, at least
 * `widest` (ten characters) wide where nothing is in its way and wider where there is room (D136); `levels`
 * from `plateLevels` (none: every plate at the same height). */
export function platesFor(
  spots: readonly Spot[],
  box: Box,
  room: Room,
  plate: { widest: number; levels?: readonly number[] },
): PlateSlot[] {
  const { widest, levels = [] } = plate;
  const { top, dy } = plateDrop(box);
  const bodies = bodiesOf(spots, box);
  const front: Rect[] = room.blocks
    .filter((b) => b.height > 0)
    .map((b) => ({
      x0: b.x0,
      x1: b.x1,
      y0: room.height - b.bottom - b.height,
      y1: room.height - b.bottom,
    }));
  const pitch = pitches(spots, levels);
  // A plate keeps its ten characters where the row is tight (`base`) and takes as many as fit where there is
  // room (D136): up to the distance to the nearest plate of its level, less the gap, and to the arena's walls;
  // what is in its way shortens it a step at a time, but not under `base`.
  const bases = pitch.map((p) => Math.max(MIN_WIDTH, Math.min(widest, p - PLATE_APART)));
  const caps = pitch.map((p, i) => {
    const wall = 2 * Math.min(spots[i]?.x ?? 0, room.width - (spots[i]?.x ?? 0));
    return Math.max(bases[i] ?? MIN_WIDTH, Math.min(p - PLATE_APART, wall, widest * NAME_TIMES));
  });
  const downs = dropsOf(spots, box, { widest, levels });
  const placed: Rect[] = [];
  return spots.map((s, i) => {
    const level = levels[i] ?? 0;
    const down = downs[i] ?? 0;
    const y0 = footOf(s.y, box) + top + down;
    const rectOf = (width: number): Rect => ({
      x0: s.x - width / 2,
      x1: s.x + width / 2,
      y0,
      y1: y0 + box.plate,
    });
    // A plate grown past its ten characters keeps `GROW_PLAY` px from every other body: its painted edge (shadow,
    // handle) is not the body's box, and the drops (`dropsOf`) were made for ten characters.
    const free = (r: Rect, play = 0): boolean =>
      r.x0 >= 0 &&
      r.x1 <= room.width &&
      r.y1 <= room.height &&
      !placed.some((p) => meets(p, r)) &&
      !bodies.some(
        (c, j) => j !== i && meets({ ...c, y1: c.y1 + play, x1: c.x1 + play, x0: c.x0 - play }, r),
      ) &&
      !front.some((b) => meets(b, r));
    const base = bases[i] ?? MIN_WIDTH;
    let width = caps[i] ?? MIN_WIDTH;
    while (width > MIN_WIDTH && !free(rectOf(width), width > base ? GROW_PLAY : 0))
      width = Math.max(width > base ? base : MIN_WIDTH, width - SHRINK_STEP);
    placed.push(rectOf(width));
    return { width, dy: dy + down, level, low: level > 0 };
  });
}
