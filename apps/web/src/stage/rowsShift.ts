/**
 * @file   apps/web/src/stage/rowsShift.ts
 * @brief  How far the PC's rows move apart (D128) and where the front case stands between them.
 *
 * Responsibility: pure. From the rows at their fractions (./rowsPlan.ts) and what each leaves under it
 *                 (./rowsRoom.ts): the back row stands higher as far as the front row's opened lids and the
 *                 front case's rise need, at most until its own opened lids reach the arena's top (the screen
 *                 on the wall shrinks, ./rowsShape.ts); then the front row lower, its plates inside the arena;
 *                 where the owner badge's band at the bottom left (./ownerBadge.css: from 3 % of the width to
 *                 before the front case's label, its height over 4 % of the height) needs the front row
 *                 higher, both rows higher together as far as the back row may go (`shiftOf`). The front case
 *                 stands on the spot at 0.72 H, never so high that its rise meets the back row's parts above
 *                 it or its body the back row's feet, never so low that its label and meaning leave the arena
 *                 (`frontOf`). With a case at the front, `heldClear` says whether the front row moved out
 *                 keeps clear of it and every plate keeps its ten characters. Knows no DOM.
 * Depends on:     ./spots.js (type), ./caseBox.js, ./frontBox.js, ./plates.js, ./rowsShape.js,
 *                 ./rowsRoom.js
 */
import type { Spot } from './spots.js';
import { footOf, LID_HALF, LID_RISE, type Box } from './caseBox.js';
import {
  FRONT_BODY,
  frontShape,
  riseOf,
  type Arena,
  type FrontParts,
  type FrontShape,
} from './frontBox.js';
import { platesFor } from './plates.js';
import { AT } from './rowsShape.js';
import { lidsOf, lowestOf, reachInto, type Under } from './rowsRoom.js';

// The front case is this many times as wide as a case in a row (D126).
export const FRONT_TIMES = 1.7;
// Between boxes, px.
export const GAP = 6;
// The back row's opened lids and risen artifacts keep this far (px) under the arena's top: as painted they
// reach up to 2 px over the plan's lid line (measured by e2e/stageSizes.spec.ts, SC-N41).
const TOP_GAP = 3;

/** What the shift needs of the screen: the arena, the root font, the front case's parts and the badge. */
export interface ShiftInput {
  readonly width: number;
  readonly height: number;
  readonly fontPx: number;
  readonly parts: FrontParts;
}

/** The rows at their fractions: the front row idle and moved out (`held`), and what each row leaves under
 * it (the front row's idle and held parts together in `frontUnder`). */
export interface RowsAt {
  readonly box: Box;
  readonly front: readonly Spot[];
  readonly held: readonly Spot[];
  readonly backUnder: readonly Under[];
  readonly frontUnder: readonly Under[];
  readonly heldUnder: readonly Under[];
}

/** The text under the front case's foot: the label, the meaning and their gaps (./frontBox.ts). */
export const underFront = (parts: FrontParts): number => parts.meaning + 1.5 * parts.label + 8;

/** The least room under the front case's column, px. */
export const bottomLeast = (h: number): number => Math.max(4, 0.02 * h);

/** The front case for a row case's picture width: its width, its rise over its foot, the lowest its foot may
 * stand (its label and meaning above the arena's bottom), and the back row's parts above it. */
function frontRoom(input: ShiftInput, rows: RowsAt, picture: number) {
  const cw = FRONT_TIMES * picture;
  const lowest = input.height - bottomLeast(input.height) - underFront(input.parts);
  const above = rows.backUnder.filter((u) => Math.abs(u.x - input.width / 2) < u.half + 0.6 * cw);
  return { cw, rise: riseOf(input.parts, cw), lowest, above };
}

/** The highest the front case's foot may stand at a lift: its rise under the back row's parts, its body
 * under the back row's feet. */
function highestFoot(input: ShiftInput, room: ReturnType<typeof frontRoom>, lift: number): number {
  return Math.max(
    lowestOf(room.above) - lift + 1 + room.rise,
    AT.backFoot * input.height - lift + FRONT_BODY * room.cw + GAP,
  );
}

/** The front case at a lift: its width, its column's bottom above the arena's bottom, its shape. */
export function frontOf(input: ShiftInput, rows: RowsAt, picture: number, lift: number) {
  const { width: w, height: h, parts } = input;
  const room = frontRoom(input, rows, picture);
  const foot = Math.min(room.lowest, Math.max(highestFoot(input, room, lift), AT.frontCase * h));
  const bottom = h - foot - underFront(parts);
  const arena: Arena = { width: w, height: h, parts, bottom };
  return { cw: room.cw, bottom, at: frontShape(arena, room.cw) };
}

/**
 * How far the rows move: `lift` the back row up, `drop` the front row down (up where negative). `clear` is
 * false where the lids or the front case do not get their room, `badge` false where the badge's band does
 * not.
 */
export function shiftOf(input: ShiftInput, rows: RowsAt, picture: number) {
  const { width: w, height: h, fontPx } = input;
  const { box } = rows;
  const lidNeed = reachInto(rows.backUnder, lidsOf([...rows.front, ...rows.held], box)) + 1;
  const room = frontRoom(input, rows, picture);
  const frontNeed = highestFoot(input, room, 0) - room.lowest;
  const liftMost = Math.max(0, AT.backFoot * h - box.pictureH - LID_RISE * box.picture - TOP_GAP);
  const dropMost = h - 1 - lowestOf(rows.frontUnder);
  const right = w / 2 - Math.max(0.8 * room.cw, 6.5 * fontPx) - 12;
  const band = {
    x: (0.03 * w + right) / 2,
    half: (right - 0.03 * w) / 2,
    top: 0.96 * h - input.parts.badge,
  };
  const badgeRoom = -reachInto(rows.heldUnder, [band]) - 1;
  // The back row first (the screen shrinks), then the front row.
  let lift = Math.min(liftMost, Math.max(0, frontNeed, lidNeed));
  let drop = Math.max(0, lidNeed - lift);
  // Where the front row must stand higher, both rows go up together as far as the back row may.
  const raise = (limit: number): void => {
    if (drop <= limit) return;
    const more = Math.min(liftMost - lift, drop - limit);
    lift += more;
    drop -= more;
  };
  raise(dropMost);
  raise(badgeRoom);
  const eps = 1e-9;
  const clear = lift >= frontNeed - eps && lift + drop >= lidNeed - eps && drop <= dropMost + eps;
  return { shift: { lift, drop }, clear, badge: drop <= badgeRoom + eps };
}

/** Whether nothing of the front row lies over the front case beside it, and every plate keeps its ten
 * characters, idle and held (D128). */
export function heldClear(
  input: ShiftInput,
  plan: { idle: Spot[]; held: Spot[]; front: Spot[]; box: Box; lows: boolean[]; at: FrontShape },
  widest: number,
): boolean {
  const { width: w, height: h } = input;
  const { box, at } = plan;
  const blocks = [at.upper, at.lower];
  // Each opened front-row case, its lid's top to its foot, against each part of the front case.
  const covered = lidsOf(plan.front, box).some((lid, i) =>
    blocks.some((b) => {
      const foot = footOf(plan.front[i]?.y ?? 0, box);
      const across = lid.x + lid.half > b.x0 + 0.5 && lid.x - lid.half < b.x1 - 0.5;
      return across && lid.top < h - b.bottom - 0.5 && foot > h - b.bottom - b.height + 0.5;
    }),
  );
  const whole = (spots: readonly Spot[], parts: FrontShape['upper'][]): boolean =>
    platesFor(
      spots,
      box,
      { width: w, height: h, blocks: parts },
      { widest, lows: plan.lows },
    ).every((p) => p.width >= widest);
  // The front row's cases moved out stay a gap apart, as wide as the perspective paints them.
  const apart = plan.front.every(
    (s, i) =>
      i === 0 || s.x - (plan.front[i - 1]?.x ?? 0) >= 2 * LID_HALF * box.picture + GAP - 0.5,
  );
  return apart && !covered && whole(plan.idle, []) && whole(plan.held, blocks);
}
