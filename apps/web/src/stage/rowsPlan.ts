/**
 * @file   apps/web/src/stage/rowsPlan.ts
 * @brief  The PC stage of design F (D126): two rows of cases scaled to the arena's box, the back row on
 *         the bench, the front row on the lower level; with a case at the front only the front row makes
 *         room.
 *
 * Responsibility: pure. One composition for every PC size (./rowsShape.ts): a case's size is planned
 *                 for max(N, 30) cases (D120), and the N cases stand evenly across their rows' full spans,
 *                 the outermost at the spans' ends (D127). A case is as wide as the
 *                 least of: 0.78 of the front row's pitch (and the back row's), the width that keeps a closed
 *                 case with its handle within 0.155 H, and the width at which the front case (1.7 times a
 *                 row case) stands below the back row's feet with its label and meaning under it inside
 *                 the arena; never under the least case. Each owner plate stands right under its case
 *                 (./plates.ts): where the back row's plates would meet the front row's cases, the back row
 *                 with the bench stands higher and then the front row lower, each by at most 0.03 H, and
 *                 only where that is not room enough are the cases smaller (D127). The front case stands on the spot with its body
 *                 clear of the back row (its lid and risen artifact may reach into it); with a case at the
 *                 front the back row stays and the front row moves out from the middle in its own order
 *                 (`spread`): x' = sign(dx) * (C + |dx| / L * (L - C)), L the row's half span, C clear of
 *                 the front case and its label. Knows no DOM: ./useArenaLayout.ts measures, ./StageSet.tsx
 *                 draws the set.
 * Depends on:     ./spots.js (type), ./caseBox.js, ./frontBox.js, ./plates.js, ./rowsShape.js
 */
import type { Spot } from './spots.js';
import {
  boxOf,
  CLOSED_HIGH,
  footOf,
  PICTURE_INSET,
  TOKEN_LEAST,
  TOKEN_MOST,
  widestPlate,
  type Box,
} from './caseBox.js';
import {
  FRONT_BODY,
  frontShape,
  type Arena,
  type FrontParts,
  type FrontShape,
} from './frontBox.js';
import { plateCap, plateDrop } from './plates.js';
import {
  AT,
  footLine,
  rowCounts,
  shapeOf,
  SHIFT_MOST,
  spanOf,
  type StageShape,
} from './rowsShape.js';

// The front case is this many times as wide as a case in a row (D126).
export const FRONT_TIMES = 1.7;
// A case in a row is at most this share of its row's pitch wide, its closed height at most this share
// of the arena's height.
const PITCH_SHARE = 0.78;
const ROW_HIGH = 0.155;
// Between boxes, px.
const GAP = 6;

/** What the plan needs of the screen, px. */
export interface RowsInput {
  readonly width: number;
  readonly height: number;
  readonly fontPx: number;
  readonly fit: number;
  readonly ratio: number;
  // The front case's text parts (./frontGhost.ts measures them).
  readonly parts: FrontParts;
}

export interface RowsPlan {
  // The case's stand width (`--token` before the fit scale) and the front case's width.
  readonly size: number;
  readonly front: number;
  // The front case's place: its column's bottom above the arena's bottom (`--front-bottom`), its shape.
  readonly frontBottom: number;
  readonly frontAt: FrontShape;
  // How many of the cases stand in the back row (the first ones, left to right).
  readonly back: number;
  readonly box: Box;
  readonly idle: readonly Spot[];
  readonly held: readonly Spot[];
  // How far the back row stands above its fraction and the front row below its own, px (D127).
  readonly shift: Shift;
  readonly shape: StageShape;
  // False where the least case is larger than the composition allows, its plates included (its plan all
  // the same).
  readonly fits: boolean;
}

const pitch = (half: number, count: number): number =>
  count > 1 ? (2 * half) / (count - 1) : Number.POSITIVE_INFINITY;

/** The text under the front case's foot: the label, the meaning and their gaps (./frontBox.ts). */
const underFront = (parts: FrontParts): number => parts.meaning + 1.5 * parts.label + 8;

/** The least room under the front case's column, px. */
const bottomLeast = (h: number): number => Math.max(4, 0.02 * h);

/** How far from the middle the front row moves out (C): clear of the front case's label and meaning
 * (./frontBox.ts `frontBlock`'s half width, wider than its open lid's 0.6 widths), and a case's half and
 * a gap beyond. */
const clearOf = (parts: FrontParts, picture: number): number =>
  Math.max(0.8 * FRONT_TIMES * picture, 5.3 * parts.label) + (picture + PICTURE_INSET) / 2 + GAP;

/** The largest picture width (the case without its inset) the composition allows for `m` cases. */
function pictureFor(input: RowsInput, m: number): number {
  const { width: w, height: h, parts } = input;
  const counts = rowCounts(m);
  const halfF = spanOf(w, 'front');
  const df = pitch(halfF, counts.front);
  const byPitch = PITCH_SHARE * Math.min(pitch(spanOf(w, 'back'), counts.back), df);
  const byHeight = (ROW_HIGH * h) / CLOSED_HIGH;
  // The front case's body below the back row's feet, its label and meaning above the arena's bottom.
  const free = h - bottomLeast(h) - underFront(parts) - GAP - AT.backFoot * h;
  const byFront = free / (FRONT_TIMES * FRONT_BODY);
  let picture = Math.min(byPitch, byHeight, byFront, TOKEN_MOST - PICTURE_INSET);
  // Moved out around the front case, the front row's cases stay a gap apart (`spread` keeps the order).
  const heldPitch = (p: number): number => (df * Math.max(0, halfF - clearOf(parts, p))) / halfF;
  while (picture > 1 && heldPitch(picture) < picture + GAP) picture -= 0.5;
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

/** The front row with a case at the front: each case moved out from the middle in its own order. */
export function spread(spots: readonly Spot[], cx: number, l: number, c: number): Spot[] {
  return spots.map((s) => {
    const dx = s.x - cx;
    const side = dx < 0 ? -1 : 1;
    return { x: cx + side * (c + (Math.min(Math.abs(dx), l) / l) * (l - c)), y: s.y };
  });
}

/** The front case: its width, its foot on the spot at 0.72 H (never so high that its body meets the back
 * row's feet, `lift` px above their fraction; never so low that its label and meaning leave the arena), and
 * its shape. */
function frontOf(input: RowsInput, picture: number, lift: number) {
  const { width: w, height: h, parts } = input;
  const cw = FRONT_TIMES * picture;
  const lowest = h - bottomLeast(h) - underFront(parts);
  const highest = AT.backFoot * h - lift + FRONT_BODY * cw + GAP;
  const foot = Math.min(lowest, Math.max(highest, AT.frontCase * h));
  const bottom = h - foot - underFront(parts);
  const arena: Arena = { width: w, height: h, parts, bottom };
  return { cw, bottom, at: frontShape(arena, cw) };
}

/** How far the back row stands above its fraction and the front row below its own, px (D127). */
interface Shift {
  readonly lift: number;
  readonly drop: number;
}

/**
 * The two rows at a shift: their feet's lines, their spots (the front row idle and moved out round the front
 * case, `held`) and the back row's pitch. The cases are as large as for max(N, 30), but always spread over
 * their rows' full spans (D127): the outermost stand at the spans' ends, the others evenly between them.
 */
function rowsAt(input: RowsInput, n: number, picture: number, shift: Shift) {
  const { width: w, height: h, fontPx, fit, ratio } = input;
  const box = boxOf(picture + PICTURE_INSET, fontPx, fit, ratio);
  const cx = w / 2;
  const halfB = spanOf(w, 'back');
  const halfF = spanOf(w, 'front');
  const counts = rowCounts(n);
  const backFoot = footLine(h, AT.backFoot - shift.lift / h, halfB);
  const frontFoot = footLine(h, AT.frontFoot + shift.drop / h, halfF);
  const backPitch = pitch(halfB, counts.back);
  const back = rowSpots({ count: counts.back, d: backPitch, cx }, backFoot, box);
  const front = rowSpots(
    { count: counts.front, d: pitch(halfF, counts.front), cx },
    frontFoot,
    box,
  );
  const c = Math.min(halfF, clearOf(input.parts, picture));
  // Moved out, a case keeps the height of its arc at its new place.
  const held = spread(front, cx, halfF, c).map((s) => ({
    x: s.x,
    y: frontFoot(s.x - cx) - box.pictureH + box.h / 2,
  }));
  return { box, backFoot, back, front, held, backPitch };
}

/** How far (px) the back row's plates, each right under its case, reach below the tops of the front row's
 * closed cases they stand over, idle or moved out; 0 or less where they clear them all. */
function plateReach(rows: ReturnType<typeof rowsAt>, widest: number): number {
  const { box } = rows;
  const half = (plateCap(rows.backPitch, widest) + box.picture) / 2;
  const { top } = plateDrop(box);
  let reach = Number.NEGATIVE_INFINITY;
  for (const b of rows.back) {
    const bottom = footOf(b.y, box) + top + box.plate;
    for (const f of [...rows.front, ...rows.held]) {
      if (Math.abs(f.x - b.x) >= half) continue;
      reach = Math.max(reach, bottom - (footOf(f.y, box) - CLOSED_HIGH * box.picture));
    }
  }
  return reach;
}

/**
 * The rows at a picture width: the back row (with the bench) lifted, then the front row lowered, each by at
 * most `SHIFT_MOST` H, as far as the back row's plates need to clear the front row's cases (D127). `clear`
 * is false where both together are not room enough.
 */
function placedRows(input: RowsInput, n: number, picture: number) {
  const { fontPx, fit, height: h } = input;
  // One px more than they reach, so a plate and a case never touch.
  const reach = plateReach(
    rowsAt(input, n, picture, { lift: 0, drop: 0 }),
    widestPlate(fontPx, fit),
  );
  const need = Math.max(0, reach + 1);
  const lift = Math.min(SHIFT_MOST * h, need);
  const drop = Math.min(SHIFT_MOST * h, need - lift);
  const shift = { lift, drop };
  return { shift, rows: rowsAt(input, n, picture, shift), clear: need <= lift + drop + 1e-9 };
}

/** The plan for n cases; `sizeFor` is the count every size is planned for at least (30, D120). */
export function planRows(input: RowsInput, n: number, sizeFor = 30): RowsPlan {
  const { width: w, height: h } = input;
  const most = pictureFor(input, Math.max(n, sizeFor));
  const least = TOKEN_LEAST - PICTURE_INSET;
  let picture = Math.max(least, most);
  let placed = placedRows(input, n, picture);
  // Where the rows' shift is not room enough for the back row's plates, the cases are smaller.
  while (!placed.clear && picture > least) {
    picture = Math.max(least, picture - 0.5);
    placed = placedRows(input, n, picture);
  }
  const { shift, rows } = placed;
  const f = frontOf(input, picture, shift.lift);
  const spot = { y: f.at.foot, rx: Math.max(0.75 * f.cw, 40), ry: Math.max(0.1 * f.cw, 8) };
  const backTop = rows.backFoot(0) - CLOSED_HIGH * picture;
  return {
    size: picture + PICTURE_INSET,
    front: f.cw,
    frontBottom: f.bottom,
    frontAt: f.at,
    back: rows.back.length,
    box: rows.box,
    idle: [...rows.back, ...rows.front],
    held: [...rows.back, ...rows.held],
    shift,
    shape: shapeOf({ width: w, height: h }, backTop, spot, shift.lift),
    fits: most >= least && placed.clear,
  };
}
