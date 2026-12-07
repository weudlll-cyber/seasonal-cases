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
 *                 the arena; never under the least case. The front case stands on the spot with its body
 *                 clear of the back row (its lid and risen artifact may reach into it); with a case at the
 *                 front the back row stays and the front row moves out from the middle in its own order
 *                 (`spread`): x' = sign(dx) * (C + |dx| / L * (L - C)), L the row's half span, C clear of
 *                 the front case and its label. Knows no DOM: ./useArenaLayout.ts measures, ./StageSet.tsx
 *                 draws the set.
 * Depends on:     ./spots.js (type), ./caseBox.js, ./frontBox.js, ./rowsShape.js
 */
import type { Spot } from './spots.js';
import { boxOf, CLOSED_HIGH, PICTURE_INSET, TOKEN_LEAST, TOKEN_MOST, type Box } from './caseBox.js';
import {
  FRONT_BODY,
  frontShape,
  type Arena,
  type FrontParts,
  type FrontShape,
} from './frontBox.js';
import { AT, footLine, rowCounts, shapeOf, spanOf, type StageShape } from './rowsShape.js';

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
  readonly shape: StageShape;
  // False where the least case is larger than the composition allows (its plan all the same).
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
 * row's feet, never so low that its label and meaning leave the arena), and its shape. */
function frontOf(input: RowsInput, picture: number) {
  const { width: w, height: h, parts } = input;
  const cw = FRONT_TIMES * picture;
  const lowest = h - bottomLeast(h) - underFront(parts);
  const highest = AT.backFoot * h + FRONT_BODY * cw + GAP;
  const foot = Math.min(lowest, Math.max(highest, AT.frontCase * h));
  const bottom = h - foot - underFront(parts);
  const arena: Arena = { width: w, height: h, parts, bottom };
  return { cw, bottom, at: frontShape(arena, cw) };
}

/** The plan for n cases; `sizeFor` is the count every size is planned for at least (30, D120). */
export function planRows(input: RowsInput, n: number, sizeFor = 30): RowsPlan {
  const { width: w, height: h, fontPx, fit, ratio } = input;
  const m = Math.max(n, sizeFor);
  const most = pictureFor(input, m);
  const picture = Math.max(TOKEN_LEAST - PICTURE_INSET, most);
  const size = picture + PICTURE_INSET;
  const box = boxOf(size, fontPx, fit, ratio);
  const cx = w / 2;
  const halfB = spanOf(w, 'back');
  const halfF = spanOf(w, 'front');
  const counts = rowCounts(n);
  const backFoot = footLine(h, AT.backFoot, halfB);
  const frontFoot = footLine(h, AT.frontFoot, halfF);
  // The cases are as large as for max(N, 30), but always spread over their rows' full spans (D127): the
  // outermost stand at the spans' ends, the others evenly between them.
  const back = rowSpots({ count: counts.back, d: pitch(halfB, counts.back), cx }, backFoot, box);
  const front = rowSpots(
    { count: counts.front, d: pitch(halfF, counts.front), cx },
    frontFoot,
    box,
  );
  const f = frontOf(input, picture);
  const c = Math.min(halfF, clearOf(input.parts, picture));
  // Moved out, a case keeps the height of its arc at its new place.
  const held = spread(front, cx, halfF, c).map((s) => ({
    x: s.x,
    y: frontFoot(s.x - cx) - box.pictureH + box.h / 2,
  }));
  const spot = { y: f.at.foot, rx: Math.max(0.75 * f.cw, 40), ry: Math.max(0.1 * f.cw, 8) };
  return {
    size,
    front: f.cw,
    frontBottom: f.bottom,
    frontAt: f.at,
    back: counts.back,
    box,
    idle: [...back, ...front],
    held: [...back, ...held],
    shape: shapeOf({ width: w, height: h }, backFoot(0) - CLOSED_HIGH * picture, spot),
    fits: most >= TOKEN_LEAST - PICTURE_INSET,
  };
}
