/**
 * @file   apps/web/src/stage/rowsPlan.ts
 * @brief  The PC stage of design F (D126): two rows of cases scaled to the arena's box, the back row on
 *         the bench, the front row on the lower level; with a case at the front only the front row makes
 *         room.
 *
 * Responsibility: pure. One composition for every PC size (./rowsShape.ts): a case's size is planned
 *                 for max(N, 30) cases (D120), and the N cases stand evenly across their rows' full spans,
 *                 the outermost at the spans' ends (D127), which keep half an owner plate from the walls. A
 *                 case is as wide as the least of: 0.78 of the front row's pitch (and the back row's), the
 *                 width that keeps a closed case with its handle within 0.155 H, and the width at which the
 *                 front case (1.7 times a row case) stands below the back row's feet with its label and
 *                 meaning under it inside the arena; never under the least case. Any case may be opened, and
 *                 nothing of one case covers another case or plate (D128, ./rowsRoom.ts): every front-row
 *                 case's opened lid stays clear of the back row's cases and plates (each plate right under
 *                 its case, ./plates.ts, staggered where a row is tight), and the front case's rise clears
 *                 the back row's. The rows move apart as far as that needs (./rowsShift.ts: the back row
 *                 first, the screen on the wall shrinking, then the front row; both higher for the owner
 *                 badge's band). Only where that is not room enough are the cases smaller; where even the
 *                 least case leaves a lid, the front case or a plate without its room, `fits` is false. With
 *                 a case at the front the back row stays and the front row moves out from the middle in its
 *                 own order (./rowsShape.ts `spread`), C from the middle clear of the front case's label and
 *                 meaning and of its rise with a whole plate. Knows no
 *                 DOM: ./useArenaLayout.ts measures, ./StageSet.tsx draws the set.
 * Depends on:     ./spots.js (type), ./caseBox.js, ./frontBox.js, ./plates.js, ./rowsShape.js, ./rowsRoom.js,
 *                 ./rowsShift.js
 */
import type { Spot } from './spots.js';
import {
  boxOf,
  CLOSED_HIGH,
  PICTURE_INSET,
  TOKEN_LEAST,
  TOKEN_MOST,
  LID_HALF,
  widestPlate,
  type Box,
} from './caseBox.js';
import { FRONT_BODY, type FrontParts, type FrontShape } from './frontBox.js';
import { lowPlates } from './plates.js';
import { AT, footLine, rowCounts, shapeOf, spanOf, spread, type StageShape } from './rowsShape.js';
import { undersOf, type Under } from './rowsRoom.js';
import {
  bottomLeast,
  frontOf,
  FRONT_TIMES,
  GAP,
  heldClear,
  shiftOf,
  underFront,
  type RowsAt,
} from './rowsShift.js';

// A case in a row is at most this share of its row's pitch wide, its closed height at most this share
// of the arena's height.
const PITCH_SHARE = 0.78;
const ROW_HIGH = 0.155;

/** What the plan needs of the screen, px. */
export interface RowsInput {
  readonly width: number;
  readonly height: number;
  readonly fontPx: number;
  readonly fit: number;
  readonly ratio: number;
  // The front case's text parts and the owner badge's height (./frontGhost.ts measures them).
  readonly parts: FrontParts;
}

/** How far the back row stands above its fraction and the front row below its own (above where negative),
 * px (D127, D128). */
export interface Shift {
  readonly lift: number;
  readonly drop: number;
}

export interface RowsPlan {
  // The case's stand width (`--token` before the fit scale) and the front case's width.
  readonly size: number;
  readonly front: number;
  // The front case's place: its column's bottom above the arena's bottom (`--front-bottom`), its shape.
  readonly frontAt: FrontShape;
  readonly frontBottom: number;
  // How many of the cases stand in the back row (the first ones, left to right).
  readonly back: number;
  readonly box: Box;
  readonly idle: readonly Spot[];
  readonly held: readonly Spot[];
  // Which plates stand low in their staggered rows (./plates.ts `lowPlates`), the same in both plans.
  readonly lows: readonly boolean[];
  readonly shift: Shift;
  readonly shape: StageShape;
  // False where the least case is larger than the composition allows, its lids and plates included (its
  // plan all the same); `badge` false where the owner's badge's band could not be kept free.
  readonly fits: boolean;
  readonly badge: boolean;
}

const pitch = (half: number, count: number): number =>
  count > 1 ? (2 * half) / (count - 1) : Number.POSITIVE_INFINITY;

/** The front label and meaning's half width (./frontBox.ts `frontBlock`, wider than its open lid's 0.6
 * widths). */
const frontHalf = (parts: FrontParts, picture: number): number =>
  Math.max(0.8 * FRONT_TIMES * picture, 5.3 * parts.label);

/** What the front row moved out keeps clear of: only the front case's rise (where the row stands above its
 * label and meaning), its cases also the label, or its cases and plates both. `planRows` tries them in this
 * order and takes the first that fits. */
const CLEARS = ['rise', 'cases', 'plates'] as const;
type Clear = (typeof CLEARS)[number];

/** How far from the middle the front row moves out (C): its cases (as wide as the perspective paints them)
 * and its plates clear of the front case's rise (0.6 widths each side), and as `clear` says of its label and
 * meaning; a gap beyond. */
function clearOf(parts: FrontParts, picture: number, widest: number, clear: Clear): number {
  const rise = 0.6 * FRONT_TIMES * picture + Math.max(LID_HALF * picture, widest / 2);
  const label = frontHalf(parts, picture);
  if (clear === 'rise') return rise + GAP;
  if (clear === 'cases') return Math.max(rise, label + LID_HALF * picture) + GAP;
  return Math.max(rise, label + Math.max(LID_HALF * picture, widest / 2)) + GAP;
}

/** The largest picture width (the case without its inset) the composition allows for `m` cases. */
function pictureFor(input: RowsInput, m: number, widest: number, clear: Clear): number {
  const { width: w, height: h, parts } = input;
  const counts = rowCounts(m);
  const halfF = spanOf(w, 'front', widest);
  const df = pitch(halfF, counts.front);
  const byPitch = PITCH_SHARE * Math.min(pitch(spanOf(w, 'back', widest), counts.back), df);
  const byHeight = (ROW_HIGH * h) / CLOSED_HIGH;
  // The front case's body below the back row's feet, its label and meaning above the arena's bottom.
  const free = h - bottomLeast(h) - underFront(parts) - GAP - AT.backFoot * h;
  const byFront = free / (FRONT_TIMES * FRONT_BODY);
  let picture = Math.min(byPitch, byHeight, byFront, TOKEN_MOST - PICTURE_INSET);
  // Moved out around the front case, the front row's cases stay a gap apart (`spread` keeps the order), their
  // fronts as wide as the perspective paints them (./caseBox.ts `LID_HALF`).
  const heldPitch = (p: number): number =>
    (df * Math.max(0, halfF - clearOf(parts, p, widest, clear))) / halfF;
  while (picture > 1 && heldPitch(picture) < 2 * LID_HALF * picture + GAP) picture -= 0.5;
  return picture;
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
    return { x: cx + x, y: foot(x) - box.pictureH + box.h / 2 };
  });
}

/** Spots moved down by `dy` px. */
const moved = (spots: readonly Spot[], dy: number): Spot[] =>
  spots.map((s) => ({ x: s.x, y: s.y + dy }));

/**
 * The two rows at their fractions (D126): their spots (the front row idle and moved out round the front
 * case, `held`), the parts each row leaves under it, and the plates that stand low. The cases are as large
 * as for max(N, 30), but always spread over their rows' full spans (D127).
 */
function rowsAt(
  input: RowsInput,
  n: number,
  picture: number,
  plate: { widest: number; clear: Clear },
): RowsAt & { back: Spot[]; lows: boolean[] } {
  const { widest } = plate;
  const { width: w, height: h, fontPx, fit, ratio } = input;
  const box = boxOf(picture + PICTURE_INSET, fontPx, fit, ratio);
  const cx = w / 2;
  const halfB = spanOf(w, 'back', widest);
  const halfF = spanOf(w, 'front', widest);
  const counts = rowCounts(n);
  const backFoot = footLine(h, AT.backFoot, halfB);
  const frontFoot = footLine(h, AT.frontFoot, halfF);
  const back = rowSpots({ count: counts.back, d: pitch(halfB, counts.back), cx }, backFoot, box);
  const front = rowSpots(
    { count: counts.front, d: pitch(halfF, counts.front), cx },
    frontFoot,
    box,
  );
  const c = Math.min(halfF, clearOf(input.parts, picture, widest, plate.clear));
  // Moved out, a case keeps the height of its arc at its new place.
  const held = spread(front, cx, halfF, c).map((s) => ({
    x: s.x,
    y: frontFoot(s.x - cx) - box.pictureH + box.h / 2,
  }));
  const backLows = lowPlates([back], widest);
  const frontLows = lowPlates([front, held], widest);
  const under = (spots: readonly Spot[], lows: readonly boolean[]): Under[] =>
    undersOf(spots, box, { width: w, widest, lows });
  return {
    box,
    back,
    front,
    held,
    lows: [...backLows, ...frontLows],
    backUnder: under(back, backLows),
    frontUnder: [...under(front, frontLows), ...under(held, frontLows)],
    heldUnder: under(held, frontLows),
  };
}

/** A plan's rows placed: the largest case the lids and the front case leave room for (smaller cases where
 * moving the rows is not room enough), and how far the rows move. */
function placed(
  input: RowsInput,
  n: number,
  most: number,
  plate: { widest: number; clear: Clear },
) {
  const least = TOKEN_LEAST - PICTURE_INSET;
  let picture = Math.max(least, most);
  let rows = rowsAt(input, n, picture, plate);
  let shift = shiftOf(input, rows, picture);
  while (!shift.clear && picture > least) {
    picture = Math.max(least, picture - 0.5);
    rows = rowsAt(input, n, picture, plate);
    shift = shiftOf(input, rows, picture);
  }
  return { picture, rows, placed: shift };
}

/** The plan for n cases with the front row moved out clear of `clear`. */
function planWith(input: RowsInput, n: number, sizeFor: number, clear: Clear): RowsPlan {
  const { width: w, height: h } = input;
  const widest = widestPlate(input.fontPx, input.fit);
  const most = pictureFor(input, Math.max(n, sizeFor), widest, clear);
  const { picture, rows, placed: p } = placed(input, n, most, { widest, clear });
  const { shift } = p;
  const f = frontOf(input, rows, picture, shift.lift);
  const spot = { y: f.at.foot, rx: Math.max(0.75 * f.cw, 40), ry: Math.max(0.1 * f.cw, 8) };
  const back = moved(rows.back, -shift.lift);
  const front = moved(rows.held, shift.drop);
  const idle = [...back, ...moved(rows.front, shift.drop)];
  const held = [...back, ...front];
  const free = heldClear(
    input,
    { idle, held, front, box: rows.box, lows: rows.lows, at: f.at },
    widest,
  );
  // The back row's top in the middle (its closed cases' handles), which the screen keeps clear of.
  const backTop = AT.backFoot * h - shift.lift - CLOSED_HIGH * picture;
  return {
    size: picture + PICTURE_INSET,
    front: f.cw,
    frontBottom: f.bottom,
    frontAt: f.at,
    back: back.length,
    box: rows.box,
    idle,
    held,
    lows: rows.lows,
    shift,
    shape: shapeOf({ width: w, height: h }, backTop, spot, shift.lift),
    fits: p.clear && free,
    badge: p.badge,
  };
}

/** The plan for n cases; `sizeFor` is the count every size is planned for at least (30, D120). The front
 * row moved out keeps clear of as little as fits (`CLEARS`) for max(n, `sizeFor`) cases, so fewer cases
 * are as large as that many (D120); where none fits that many, of as little as fits n; where none fits n
 * either, of the front case's label with its cases (as before D128). */
export function planRows(input: RowsInput, n: number, sizeFor = 30): RowsPlan {
  const m = Math.max(n, sizeFor);
  const forM = CLEARS.find((clear) => m === n || planWith(input, m, sizeFor, clear).fits);
  for (const clear of forM === undefined ? CLEARS : [forM, ...CLEARS]) {
    const plan = planWith(input, n, sizeFor, clear);
    if (plan.fits) return plan;
  }
  return planWith(input, n, sizeFor, 'cases');
}
