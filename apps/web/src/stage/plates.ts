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
 *                 happening (./rowsPlan.ts, ./phonePlan.ts). The plans prove it for every plate at once; on the
 *                 stage only the revealed owners' plates stand, at their real widths, each placed once and left
 *                 where it is (`Names`, ./plateStand.ts, D153).
 * Depends on:     ./spots.js (types), ./caseBox.js, ./plateLevels.js
 */
import type { Block, Spot } from './spots.js';
import { CLOSED_HIGH, footOf, LID_HALF, type Box } from './caseBox.js';
import { PLATE_APART, rowsOf } from './plateLevels.js';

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
// A staggered row's low plate stands one plate line and this many px lower (D128).
export const LOW_GAP = 2;
// D129: a plate's top stands at most this many px under its case's foot (the all-sizes test allows 6).
export const PLATE_TOP = 3;
// A plate never grows beyond this many times its ten characters: the longest name has 32 (D136).
const NAME_TIMES = 3.2;
const GROW_PLAY = 4;

/** A box another part must clear, px from the arena's top left. */
export interface Rect {
  readonly x0: number;
  readonly x1: number;
  readonly y0: number;
  readonly y1: number;
}

export const meets = (a: Rect, b: Rect): boolean =>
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

/** The bodies of the cases at `spots`, `high` px over their feet, as wide as an opened one's front:
 * what another case's plate keeps clear of. */
const bodiesOf = (spots: readonly Spot[], box: Box, high: number): Rect[] =>
  spots.map((s) => {
    const foot = footOf(s.y, box);
    const half = LID_HALF * box.picture;
    return { x0: s.x - half, x1: s.x + half, y0: foot - high, y1: foot };
  });

/**
 * How much lower than its place each plate stands, px: a plate of level k in a staggered row k plate lines
 * and `LOW_GAP`s under its place, at least one line and `LOW_GAP` under every plate of a higher level that
 * stands there already and that it stands over, and, on a PC's arc, under the foot of a neighbour that hangs
 * lower than its place and whose closed body reaches into the plate's width (D133: a plate keeps its ten
 * characters instead of the case shrinking). Plate by plate in `order`, so a plate already standing keeps its
 * drop. A plate with nothing in its way: none.
 */
function dropsOf(
  spots: readonly Spot[],
  box: Box,
  plate: { need: readonly number[]; levels: readonly number[]; order: readonly number[] },
): number[] {
  const { need, levels, order } = plate;
  const places = rowsOf(spots);
  const feet = spots.map((s) => footOf(s.y, box));
  const { top } = plateDrop(box);
  const downs = spots.map(() => 0);
  const xs = spots.map((s) => s.x);
  const at = (list: readonly number[], i: number): number => list[i] ?? 0;
  const standing = new Set<number>();
  /** What the case and plate at `j` ask of the drop of the plate at `i`: its closed body in the plate's way
   * where it hangs lower, its plate where that stands higher (a lower level) and overlaps. */
  const asked = (i: number, j: number): number => {
    const gap = Math.abs(at(xs, j) - at(xs, i));
    const fall = at(feet, j) - at(feet, i);
    // A `LOW_GAP` of play: the body's painted edge (its shadow and handle) is not its box (D134, measured at
    // 900x800 with 24 cases: a plate lay 1.1 px into its neighbour's body).
    const body = gap < at(need, i) / 2 + LID_HALF * box.picture ? fall - top + LOW_GAP : 0;
    const above =
      standing.has(j) &&
      at(levels, j) < at(levels, i) &&
      gap < (at(need, i) + at(need, j)) / 2 + PLATE_APART;
    return Math.max(body, above ? fall + at(downs, j) + lowDrop(box) : 0);
  };
  for (const i of order) {
    const others = spots
      .map((_, j) => j)
      .filter((j) => j !== i && places[j]?.row === places[i]?.row);
    downs[i] = Math.max(at(levels, i) * lowDrop(box), ...others.map((j) => asked(i, j)));
    standing.add(i);
  }
  return downs;
}

/** The plates that stand: their places in the spots in the order they were placed, and, px, by place, each one's
 * width with its whole name and the least it may have: its name's first ten characters (./plateStand.ts). */
export interface Names {
  readonly order: readonly number[];
  readonly widths: readonly number[];
  readonly least: readonly number[];
}

export interface PlateAsk {
  readonly widest: number;
  readonly levels?: readonly number[];
  readonly names?: Names | undefined;
}

/** The closed bodies, or for standing plates the opened ones (the lid's reach), as `bodiesOf` keeps them clear. */
const heightOf = (box: Box, names: Names | undefined): number =>
  names === undefined ? CLOSED_HIGH * box.picture : box.reach;

/** Each plate's least and most width, px. Unnamed (the planner's proof): ten characters where the row is tight
 * and as many as fit where there is room (D136), up to the distance to the nearest plate of its level, less the
 * gap, and to the arena's walls. A standing plate: what its whole name asks, at least its first ten characters. */
function widthsOf(spots: readonly Spot[], width: number, plate: PlateAsk) {
  const { widest, levels = [], names } = plate;
  const pitch = pitches(spots, levels);
  const need = spots.map((_, i) => names?.least[i] ?? widest);
  const base = need.map((n, i) =>
    names === undefined ? Math.max(MIN_WIDTH, Math.min(n, (pitch[i] ?? 0) - PLATE_APART)) : n,
  );
  const cap = spots.map((s, i) => {
    const wall = 2 * Math.min(s.x, width - s.x);
    const room = names === undefined ? (pitch[i] ?? 0) - PLATE_APART : (names.widths[i] ?? widest);
    return Math.max(base[i] ?? MIN_WIDTH, Math.min(room, wall, widest * NAME_TIMES));
  });
  return { need, base, cap };
}

/** What one plate's placing reads: the plates before it, the other cases' bodies and the front case's parts. */
interface Around {
  readonly room: Room;
  readonly bodies: readonly Rect[];
  readonly front: readonly Rect[];
  readonly placed: readonly Rect[];
}

/** Whether the plate of the case at `i` may stand at `r`: inside the arena, over no plate placed before it, no
 * other case's body (`play` px kept from it: its painted edge, shadow and handle, is not its box) and no part of
 * the front case. */
function isFree(around: Around, i: number, r: Rect, play: number): boolean {
  const { room, bodies, front, placed } = around;
  const inside = r.x0 >= 0 && r.x1 <= room.width && r.y1 <= room.height;
  const overBody = (c: Rect, j: number): boolean =>
    j !== i && meets({ ...c, y1: c.y1 + play, x1: c.x1 + play, x0: c.x0 - play }, r);
  return (
    inside &&
    !placed.some((p) => meets(p, r)) &&
    !bodies.some(overBody) &&
    !front.some((b) => meets(b, r))
  );
}

/** The widest free width for the plate at `i` and its rect: from `cap` down to `base`, then down to the dot.
 * A plate grown past what it needs keeps `GROW_PLAY` px from every other body: the drops (`dropsOf`) were made
 * for what it needs. */
function fitted(
  around: Around,
  i: number,
  ask: { base: number; cap: number; need: number; rectOf: (width: number) => Rect },
): { width: number; rect: Rect } {
  const { base, cap, need, rectOf } = ask;
  let width = cap;
  while (width > MIN_WIDTH && !isFree(around, i, rectOf(width), width > need ? GROW_PLAY : 0))
    width = Math.max(width > base ? base : MIN_WIDTH, width - SHRINK_STEP);
  return { width, rect: rectOf(width) };
}

/** The order the plates are placed in and the order their drops are worked out in: the standing plates' own;
 * without them every case's, placed left to right and dropped from the top level down. */
function ordersOf(spots: readonly Spot[], levels: readonly number[], names: Names | undefined) {
  if (names !== undefined) return { order: names.order, dropOrder: names.order };
  const order = spots.map((_, i) => i);
  return { order, dropOrder: [...order].sort((a, b) => (levels[a] ?? 0) - (levels[b] ?? 0)) };
}

/** The front case's parts as rects from the arena's top left. */
const rectsOf = (room: Room): Rect[] =>
  room.blocks
    .filter((b) => b.height > 0)
    .map((b) => ({
      x0: b.x0,
      x1: b.x1,
      y0: room.height - b.bottom - b.height,
      y1: room.height - b.bottom,
    }));

/** The plates for the cases at `spots` (row by row, left to right), each right under its case, on the level
 * `levels` gives it (`plateLevels`; none: every plate at the same height), kept clear of the walls, the other
 * cases, the front case's parts and the plates placed before it, narrowed a step at a time where something is
 * in its way. Without `names` every case has a plate (the planner's proof that each can keep its ten
 * characters); with them only the standing ones have, placed in their order (null: no plate). */
export function platesFor(
  spots: readonly Spot[],
  box: Box,
  room: Room,
  plate: PlateAsk & { readonly names?: never },
): PlateSlot[];
export function platesFor(
  spots: readonly Spot[],
  box: Box,
  room: Room,
  plate: PlateAsk,
): (PlateSlot | null)[];
export function platesFor(
  spots: readonly Spot[],
  box: Box,
  room: Room,
  plate: PlateAsk,
): (PlateSlot | null)[] {
  const { levels = [], names } = plate;
  const { top, dy } = plateDrop(box);
  const bodies = bodiesOf(spots, box, heightOf(box, names));
  const front = rectsOf(room);
  const { need, base, cap } = widthsOf(spots, room.width, plate);
  const { order, dropOrder } = ordersOf(spots, levels, names);
  const downs = dropsOf(spots, box, { need, levels, order: dropOrder });
  const placed: Rect[] = [];
  const slots: (PlateSlot | null)[] = spots.map(() => null);
  for (const i of order) {
    const s = spots[i] ?? { x: 0, y: 0 };
    const level = levels[i] ?? 0;
    const down = downs[i] ?? 0;
    const y0 = footOf(s.y, box) + top + down;
    const rectOf = (width: number): Rect => ({
      x0: s.x - width / 2,
      x1: s.x + width / 2,
      y0,
      y1: y0 + box.plate,
    });
    const made = fitted({ room, bodies, front, placed }, i, {
      base: base[i] ?? MIN_WIDTH,
      cap: cap[i] ?? MIN_WIDTH,
      need: need[i] ?? MIN_WIDTH,
      rectOf,
    });
    placed.push(made.rect);
    slots[i] = { width: made.width, dy: dy + down, level, low: level > 0 };
  }
  return slots;
}
