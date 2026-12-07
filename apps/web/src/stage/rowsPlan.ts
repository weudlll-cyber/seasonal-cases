/**
 * @file   apps/web/src/stage/rowsPlan.ts
 * @brief  The PC stage of design D5/D6 (D125): two rows of cases on a raised stage, the back row on a
 *         curved bench, the front row on the lower level; with a case at the front only the front row
 *         makes room.
 *
 * Responsibility: pure and monotone: the rows are planned for max(N, 30) cases (D120), and a size that
 *                 holds more cases holds fewer. The size is the largest at which the rows fit
 *                 (./rowsShape.ts); where they do not, the tables' legs shorten first, then the cases
 *                 stand bare on the bench and the lower level, then they shrink to their floor
 *                 (`pickRows`), the front case shrinking before them where that keeps them four fifths of
 *                 their size. Only where even that does not fit does the set give way: first the screen
 *                 (level 1), then the room over the back row for the risen artifact (level 2), then the
 *                 plates' ten characters and the room of the front case's label (level 3). With a
 *                 case at the front the back row stays and the front row moves out from the middle in its
 *                 own order (`spread`): x' = sign(dx) * (C + |dx| / L * (L - C)), L the row's planned half
 *                 width, C clear of the front case's label and meaning. Knows no DOM: ./useArenaLayout.ts
 *                 measures, ./StageSet.tsx and ./StudioSet.tsx draw the set.
 * Depends on:     ./spots.js (type), ./caseBox.js, ./rowsShape.js
 */
import type { Spot } from './spots.js';
import { BARE_LEAST, LEG_FULL, LEG_LEAST, TOKEN_LEAST, TOKEN_MOST, type Box } from './caseBox.js';
import {
  measures,
  rowCounts,
  rowsAt,
  type Across,
  type Rows,
  type RowsInput,
  type StageShape,
  type Try,
} from './rowsShape.js';

// The front case is at least this many times as wide as a case in a row; the cases keep this share of the
// size they have beside the narrowest front case (the front case shrinks before them).
const FRONT_OVER_TOKEN = 1.4;
const KEEP = 0.9;
// Tables stay where the cases on them keep this share of the size they would have bare.
const TABLES_KEEP = 0.85;
const LEG_STEPS = 6;
const LEVELS = [0, 1, 2, 3] as const;

export interface RowsPlan {
  // The case's stand width (`--token` before the fit scale), the front case's width, the tables' leg, no
  // tables at all, how far the set gave way (./rowsShape.ts `Try`).
  readonly size: number;
  readonly front: number;
  readonly leg: number;
  readonly bare: boolean;
  readonly level: Try['level'];
  // How many of the cases stand in the back row (the first ones, left to right).
  readonly back: number;
  readonly box: Box;
  readonly idle: readonly Spot[];
  readonly held: readonly Spot[];
  readonly shape: StageShape;
  // False where even the floor size does not hold the cases at the last level (its plan all the same).
  readonly fits: boolean;
}

/** The rows at one try for `m` planned cases, or null where they do not fit. */
function fitsAt(input: RowsInput, at: Try, m: number): Rows | null {
  const a = measures(input, at, m);
  if (!a.ok) return null;
  const rows = rowsAt(input, at, a);
  return rows.ok ? rows : null;
}

/** The largest bare size (to the floor) at which `m` cases fit beside a front case `front`, or null. */
function largestSize(
  input: RowsInput,
  front: number,
  level: Try['level'],
  m: number,
): number | null {
  let low = BARE_LEAST;
  let high = Math.min(TOKEN_MOST, Math.floor(front / FRONT_OVER_TOKEN));
  // Sizes are searched without tables: the tables go before the cases shrink.
  const holds = (size: number): boolean =>
    fitsAt(input, { size, leg: 0, bare: true, front, level }, m) !== null;
  if (high < low || !holds(low)) return null;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (holds(mid)) low = mid;
    else high = mid - 1;
  }
  return low;
}

/**
 * The tables for a bare try: the largest size at which the shortest legs fit, with the longest leg that
 * fits there, where that size keeps `TABLES_KEEP` of the bare one; else the bare try.
 */
function tablesAt(input: RowsInput, bare: Try, m: number): Try {
  const holdsAt = (size: number, leg: number): boolean =>
    fitsAt(input, { ...bare, size, leg, bare: false }, m) !== null;
  let low = Math.max(TOKEN_LEAST, Math.ceil(bare.size * TABLES_KEEP));
  let high = bare.size;
  if (high < low || !holdsAt(low, LEG_LEAST)) return bare;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (holdsAt(mid, LEG_LEAST)) low = mid;
    else high = mid - 1;
  }
  return legAt(input, { ...bare, size: low, bare: false }, m);
}

/** The longest leg that fits at a try with tables (the shortest is known to). */
function legAt(input: RowsInput, tables: Try, m: number): Try {
  const at = (leg: number): Try => ({ ...tables, leg });
  const holds = (leg: number): boolean => fitsAt(input, at(leg), m) !== null;
  if (holds(LEG_FULL)) return at(LEG_FULL);
  let low = LEG_LEAST;
  let high = LEG_FULL;
  for (let step = 0; step < LEG_STEPS; step += 1) {
    const mid = (low + high) / 2;
    if (holds(mid)) low = mid;
    else high = mid;
  }
  return at(low);
}

/** The widest front case at which `m` cases keep four fifths of the size they have beside the narrowest. */
function pickFor(input: RowsInput, m: number, level: Try['level']): Try | null {
  const least = input.fronts[input.fronts.length - 1];
  if (least === undefined) return null;
  const best = largestSize(input, least, level, m);
  if (best === null) return null;
  const target = Math.max(BARE_LEAST, Math.ceil(best * KEEP));
  for (const front of input.fronts) {
    const size = largestSize(input, front, level, m);
    if (size !== null && size >= target) {
      return tablesAt(input, { size, leg: 0, bare: true, front, level }, m);
    }
  }
  return tablesAt(input, { size: best, leg: 0, bare: true, front: least, level }, m);
}

const PICKS = new Map<string, Try | null>();
const PICKS_LIMIT = 500;

/** The try for `m` planned cases at the first level that holds them (each answer kept: a resize plans again). */
function pickRows(input: RowsInput, m: number): Try | null {
  const key = [
    input.width,
    input.height,
    input.fontPx,
    input.fit,
    input.ratio,
    input.plate,
    input.fronts.join(','),
    ...input.fronts.map((f) => {
      const s = input.frontFor(f);
      return `${String(s.upper.height)}/${String(s.lower.height)}/${String(s.foot)}`;
    }),
    m,
  ].join(':');
  if (PICKS.has(key)) return PICKS.get(key) ?? null;
  let made: Try | null = null;
  for (const level of LEVELS) {
    made = pickFor(input, m, level);
    if (made !== null) break;
  }
  if (PICKS.size > PICKS_LIMIT) PICKS.clear();
  PICKS.set(key, made);
  return made;
}

/** Where a row of `count` cases stands: evenly `d` apart around the middle `cx`, on its arc. */
function rowSpots(
  row: { count: number; d: number; cx: number },
  foot: (x: number) => number,
  box: Box,
): Spot[] {
  const { count, d, cx } = row;
  const step = Number.isFinite(d) ? d : 0;
  return Array.from({ length: count }, (_, i) => {
    const x = (i - (count - 1) / 2) * step;
    // The spot is the centre of the case's box: its stand ends at the foot, a plate line under it.
    return { x: cx + x, y: foot(x) - box.stand + box.h / 2 };
  });
}

/** The front row with a case at the front: each case moved out from the middle in its own order. */
export function spread(spots: readonly Spot[], cx: number, l: number, c: number): Spot[] {
  return spots.map((s) => {
    const dx = s.x - cx;
    const side = dx < 0 ? -1 : 1;
    return { x: cx + side * (c + (Math.min(Math.abs(dx), l) / l) * (l - c)), y: s.y };
  });
}

/** The plan for n cases; `sizeFor` is the count every size is planned for at least (30, D120). */
export function planRows(input: RowsInput, n: number, sizeFor = 30): RowsPlan {
  const m = Math.max(n, sizeFor);
  const least = input.fronts[input.fronts.length - 1] ?? 0;
  // More than `sizeFor` cases never stand larger than that many (a later level gives way for its size).
  const found = pickRows(input, m);
  const most = m > sizeFor ? pickRows(input, sizeFor) : null;
  const pick =
    found !== null && most !== null && found.size > most.size
      ? { ...found, size: most.size }
      : found;
  const at: Try = pick ?? { size: BARE_LEAST, leg: 0, bare: true, front: least, level: 3 };
  const a: Across = measures(input, at, m);
  const rows = rowsAt(input, at, a);
  const cx = input.width / 2;
  const counts = rowCounts(n);
  const back = rowSpots({ count: counts.back, d: a.db, cx }, rows.backFoot, a.box);
  const front = rowSpots({ count: counts.front, d: a.df, cx }, rows.frontFoot, a.box);
  // Moved out, a case keeps the height of its arc at its new place.
  const held = spread(front, cx, a.lf, a.c).map((s) => ({
    x: s.x,
    y: rows.frontFoot(s.x - cx) - a.box.stand + a.box.h / 2,
  }));
  return {
    size: at.size,
    front: at.front,
    leg: at.bare ? 0 : at.leg,
    bare: at.bare,
    level: at.level,
    back: counts.back,
    box: a.box,
    idle: [...back, ...front],
    held: [...back, ...held],
    shape: rows.shape,
    fits: pick !== null,
  };
}
