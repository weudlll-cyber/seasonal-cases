/**
 * @file   apps/web/src/stage/rowsShift.ts
 * @brief  The case at the front between the PC's rows, the front row's make-room around it, and the owner
 *         tag's place (D126, D128, D129).
 *
 * Responsibility: pure. From the rows as placed (./rowsPlan.ts, on the template's lines within their play)
 *                 and what each leaves under it (./rowsRoom.ts): the front case, 1.7 row cases, stands on the
 *                 spot at 0.72 H, never so high that its rise meets the back row's parts above it or its body
 *                 the back row's feet, never so low that its label and meaning (and the tag, where it stands
 *                 below them) leave the arena (`frontOf`). With a case at the front, `heldClear` says whether
 *                 the front row moved out keeps clear of it and every plate keeps its ten characters; `tagOf`
 *                 puts the owner tag at the lower left where nothing of the rows is in its way, else directly
 *                 below the front case (./ownerTag.ts). Knows no DOM.
 * Depends on:     ./spots.js (type), ./caseBox.js, ./frontBox.js, ./plates.js, ./rowsShape.js,
 *                 ./rowsRoom.js, ./ownerTag.js
 */
import type { Spot } from './spots.js';
import { footOf, LID_HALF, type Box } from './caseBox.js';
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
import { lidsOf, lowestOf, type Under } from './rowsRoom.js';
import { tagBelow, tagLeft, type TagBox, type TagPlace } from './ownerTag.js';

// The front case is this many times as wide as a case in a row (D126).
export const FRONT_TIMES = 1.7;
// Between boxes, px.
export const GAP = 6;

/** What the front case needs of the screen: the arena, the root font and the front case's parts. */
export interface ShiftInput {
  readonly width: number;
  readonly height: number;
  readonly fontPx: number;
  readonly parts: FrontParts;
}

/** The rows as placed: the back row's foot in the middle, and what the back row leaves under it; `inLine`
 * where the front case stands in the front row's line (variant b of the dev ways, ./stageWay.ts): that
 * line's foot in the middle, px. */
export interface RowsAt {
  readonly box: Box;
  readonly backFoot: number;
  readonly backUnder: readonly Under[];
  readonly inLine?: number;
}

/** The text under the front case's foot: the label, the meaning and their gaps (./frontBox.ts). */
export const underFront = (parts: FrontParts): number => parts.meaning + 1.5 * parts.label + 8;

/** The least room under the front case's column, px. */
export const bottomLeast = (h: number): number => Math.max(4, 0.02 * h);

/** The front case at a row case's picture width, its column `under` px higher for the tag below it: its
 * width, its column's bottom above the arena's bottom, its shape; `clear` false where no foot keeps its rise
 * under the back row's parts and its label inside the arena. */
export function frontOf(input: ShiftInput, rows: RowsAt, picture: number, under = 0) {
  const { width: w, height: h, parts } = input;
  const cw = FRONT_TIMES * picture;
  const least = bottomLeast(h) + under;
  const lowest = h - least - underFront(parts);
  if (rows.inLine !== undefined) {
    // Variant b: in the front row's line, its lid and artifact free to lie over the dimmed back row.
    const foot = Math.min(lowest, rows.inLine);
    const bottom = h - foot - underFront(parts);
    const at = frontShape({ width: w, height: h, parts, bottom }, cw);
    return { cw, bottom, at, clear: lowest >= rows.inLine - 1e-9 };
  }
  const above = rows.backUnder.filter((u) => Math.abs(u.x - w / 2) < u.half + 0.6 * cw);
  const highest = Math.max(
    lowestOf(above) + 1 + riseOf(parts, cw),
    rows.backFoot + FRONT_BODY * cw + GAP,
  );
  const foot = Math.min(lowest, Math.max(highest, AT.frontCase * h));
  const bottom = h - foot - underFront(parts);
  const arena: Arena = { width: w, height: h, parts, bottom };
  return { cw, bottom, at: frontShape(arena, cw), clear: highest <= lowest + 1e-9 };
}

/** A box another part must clear, px from the arena's top left. */
interface Rect {
  readonly x0: number;
  readonly x1: number;
  readonly y0: number;
  readonly y1: number;
}

const meets = (a: Rect, b: Rect): boolean =>
  a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;

const blockRect = (b: FrontShape['upper'], h: number): Rect => ({
  x0: b.x0,
  x1: b.x1,
  y0: h - b.bottom - b.height,
  y1: h - b.bottom,
});

/** The held plan as drawn: each case opened (its lid's top to its foot, as wide as its front), each plate. */
function heldRects(
  input: ShiftInput,
  plan: { held: Spot[]; box: Box; lows: boolean[]; ups: boolean[]; at: FrontShape },
  widest: number,
): Rect[] {
  const { box, at } = plan;
  const room = { width: input.width, height: input.height, blocks: [at.upper, at.lower] };
  const plates = platesFor(plan.held, box, room, { widest, lows: plan.lows, ups: plan.ups });
  return plan.held.flatMap((s, i) => {
    const foot = footOf(s.y, box);
    const half = LID_HALF * box.picture;
    const p = plates[i];
    const lid = { x0: s.x - half, x1: s.x + half, y0: foot - box.reach, y1: foot };
    if (p === undefined) return [lid];
    const top = s.y - box.h / 2 + box.stand + p.dy;
    return [lid, { x0: s.x - p.width / 2, x1: s.x + p.width / 2, y0: top, y1: top + box.plate }];
  });
}

/**
 * Where the owner tag stands with a case at the front (D129): at the lower left where no case, plate or part
 * of the front case is in its way; else below the front case, whose column then stands over it. Null where
 * neither place is free.
 */
export function tagOf(
  input: ShiftInput,
  rows: RowsAt,
  plan: { held: Spot[]; box: Box; lows: boolean[]; ups: boolean[]; picture: number },
  widest: number,
): { place: TagPlace; tag: TagBox; front: ReturnType<typeof frontOf> } | null {
  const { height: h } = input;
  const free = (tag: TagBox, front: ReturnType<typeof frontOf>): boolean =>
    tag.y0 >= 0 &&
    !heldRects(input, { ...plan, at: front.at }, widest).some((r) => meets(r, tag)) &&
    ![front.at.upper, front.at.lower].some((b) => meets(blockRect(b, h), tag));
  const atFoot = frontOf(input, rows, plan.picture);
  const left = tagLeft(input, atFoot.cw);
  if (atFoot.clear && free(left, atFoot)) return { place: 'left', tag: left, front: atFoot };
  const below = frontOf(input, rows, plan.picture, input.parts.badge + GAP);
  const tag = tagBelow(input, below.cw, bottomLeast(h));
  if (below.clear && free(tag, below)) return { place: 'below', tag, front: below };
  return null;
}

/** Whether nothing of the front row lies over the front case beside it, and every plate keeps its ten
 * characters, idle and held (D128). */
export function heldClear(
  input: ShiftInput,
  plan: {
    idle: Spot[];
    held: Spot[];
    front: Spot[];
    box: Box;
    lows: boolean[];
    ups: boolean[];
    at: FrontShape;
  },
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
      { widest, lows: plan.lows, ups: plan.ups },
    ).every((p) => p.width >= widest);
  // The front row's cases moved out stay a gap apart, as wide as the perspective paints them.
  const apart = plan.front.every(
    (s, i) =>
      i === 0 || s.x - (plan.front[i - 1]?.x ?? 0) >= 2 * LID_HALF * box.picture + GAP - 0.5,
  );
  return apart && !covered && whole(plan.idle, []) && whole(plan.held, blocks);
}
