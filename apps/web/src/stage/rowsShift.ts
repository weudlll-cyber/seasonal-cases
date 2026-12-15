/**
 * @file   apps/web/src/stage/rowsShift.ts
 * @brief  The case at the front on the PC's floor, the front row's make-room where the floor is not enough,
 *         and the owner tag beside the front case (D126, D128, D131).
 *
 * Responsibility: pure. From the rows as placed (./rowsPlan.ts, on the template's lines or parted by what
 *                 they need, D130): the front case, 1.7 row cases, stands centred on the free floor in front of
 *                 the front row, its body a gap in front of the front row's feet line, as low as the floor
 *                 lets it, so it clears the front row's plates where it can; where the free floor is too low
 *                 for that, it stands up into the dimmed front row as far as its label and meaning need to
 *                 stay inside the arena, and never makes the row cases smaller for it (`frontOf`, D133). Its
 *                 lid and risen artifact may lie over the dimmed rows behind it. Where the front case's body, label or meaning would still cover a front-row
 *                 case or plate, the front row makes room, the same at every size (`roomFor`): each case moves
 *                 out from the middle, x' = sign(dx) * (C + |dx| / L * (L - C)), with C as small as suffices;
 *                 where nothing is covered, nothing moves. The moved row keeps its cases apart and every plate
 *                 its ten characters; where no such C exists the row stays and the front case lies over it
 *                 (D131, 2026-12-08). The owner tag stands on the floor beside the front case
 *                 (./ownerTag.ts), clear of every part of the front case, and may lie over the dimmed rows
 *                 (`tagOf`). Knows no DOM.
 * Depends on:     ./spots.js (types), ./caseBox.js, ./frontBox.js, ./plates.js, ./rowsShape.js,
 *                 ./rowsRoom.js, ./ownerTag.js
 */
import type { Block, Spot } from './spots.js';
import { footOf, LID_HALF, type Box } from './caseBox.js';
import { FRONT_FACE, frontShape, riseOf, type FrontParts, type FrontShape } from './frontBox.js';
import { PC_LEVELS, plateLevels } from './plateLevels.js';
import { platesFor } from './plates.js';
import { spread } from './rowsShape.js';
import { lowestOf, undersOf } from './rowsRoom.js';
import { tagBeside, type TagBox } from './ownerTag.js';

// The front case is this many times as wide as a case in a row (D126).
export const FRONT_TIMES = 1.7;
// Between boxes, px.
const GAP = 6;

/** What the front case needs of the screen: the arena, the root font and the front case's parts. */
export interface ShiftInput {
  readonly width: number;
  readonly height: number;
  readonly fontPx: number;
  readonly parts: FrontParts;
}

/** The front row as placed: its idle spots, its feet at x from the middle, its half span (L), the case box,
 * the plates' widest width and the level each of the idle row's plates stands on. */
export interface FrontRow {
  readonly box: Box;
  readonly spots: readonly Spot[];
  readonly foot: (x: number) => number;
  readonly half: number;
  readonly widest: number;
  readonly levels: readonly number[];
  // Levels more for a staggered row, as the plan was asked (./rowsPlan.ts `RowsInput.extra`).
  readonly extra?: number | undefined;
}

/** The text under the front case's foot: the label, the meaning and their gaps (./frontBox.ts). */
const underFront = (parts: FrontParts): number => parts.meaning + 1.5 * parts.label + 8;

/** The least room under the front case's column, px. */
export const bottomLeast = (h: number): number => Math.max(4, 0.02 * h);

/** A box another part must clear, px from the arena's top left. */
interface Rect {
  readonly x0: number;
  readonly x1: number;
  readonly y0: number;
  readonly y1: number;
}

const meets = (a: Rect, b: Rect): boolean =>
  a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;

const blockRect = (b: Block, h: number): Rect => ({
  x0: b.x0,
  x1: b.x1,
  y0: h - b.bottom - b.height,
  y1: h - b.bottom,
});

/** The front case at a row case's picture width: its width, its column's bottom above the arena's bottom,
 * its shape; `floor` false where its rise would leave the arena's top. The case never makes the row cases
 * smaller: where the free floor in front of the front row is too low for its body (a gap in front of the
 * row's feet line in the middle), it stands up into the dimmed front row as far as its label and meaning need
 * to stay inside the arena (D133). */
export function frontOf(input: ShiftInput, row: FrontRow, picture: number) {
  const { width: w, height: h, parts } = input;
  const cw = FRONT_TIMES * picture;
  const under = underFront(parts);
  // The lowest its foot may stand: its label and meaning inside the arena, over the least room under them.
  const lowest = h - bottomLeast(h) - under;
  // On the free floor: the body's top a gap in front of the front row's feet line in the middle (D131).
  const least = row.foot(0) + GAP + FRONT_FACE * cw;
  // As low as the floor lets it: under the front row's bodies and plates above its body, its label and
  // meaning under those above them.
  const sized = frontShape({ width: w, height: h, parts, bottom: 0 }, cw);
  const unders = undersOf(row.spots, row.box, { width: w, widest: row.widest, levels: row.levels });
  const over = (b: Block): number =>
    lowestOf(unders.filter((u) => u.x + u.half > b.x0 + 0.5 && u.x - u.half < b.x1 - 0.5));
  const clear = Math.max(over(sized.body) + GAP + FRONT_FACE * cw, over(sized.lower) + GAP);
  const foot = Math.min(lowest, Math.max(least, clear));
  const bottom = h - foot - under;
  const at = frontShape({ width: w, height: h, parts, bottom }, cw);
  return { cw, bottom, at, floor: foot - riseOf(parts, cw) >= 0 };
}

/** The cases at `spots` as drawn, each opened (its lid's top to its foot, as wide as its front) and each
 * plate at its widest, each on its level (`levels`). */
function rectsOf(
  spots: readonly Spot[],
  box: Box,
  plate: { width: number; widest: number; levels: readonly number[] },
): Rect[] {
  const room = { width: plate.width, height: Number.POSITIVE_INFINITY, blocks: [] };
  const plates = platesFor(spots, box, room, plate);
  return spots.flatMap((s, i) => {
    const foot = footOf(s.y, box);
    const half = LID_HALF * box.picture;
    const lid = { x0: s.x - half, x1: s.x + half, y0: foot - box.reach, y1: foot };
    const p = plates[i];
    if (p === undefined) return [lid];
    const top = s.y - box.h / 2 + box.stand + p.dy;
    return [lid, { x0: s.x - p.width / 2, x1: s.x + p.width / 2, y0: top, y1: top + box.plate }];
  });
}

/** The front row moved out by C, each case on its line at its new place, and its plates' levels. */
interface Moved {
  readonly c: number;
  readonly held: Spot[];
  readonly levels: number[];
}

function movedBy(row: FrontRow, cx: number, c: number): Moved {
  const { box } = row;
  // Unmoved, the row stands exactly as it does idle.
  const held =
    c === 0
      ? [...row.spots]
      : spread(row.spots, cx, row.half, c).map((s) => ({
          x: s.x,
          y: row.foot(s.x - cx) - box.pictureH + box.h / 2,
        }));
  return { c, held, levels: plateLevels([row.spots, held], row.widest, PC_LEVELS, row.extra) };
}

/** Whether every plate at `spots` keeps its ten characters, clear of the parts `blocks`. */
export function wholePlates(
  spots: readonly Spot[],
  box: Box,
  room: { width: number; height: number; blocks: readonly Block[] },
  plate: { widest: number; levels: readonly number[] },
): boolean {
  return platesFor(spots, box, room, plate).every((p) => p.width >= plate.widest);
}

/**
 * The front row with the case at the front (D131): where its body, label and meaning cover no front-row case
 * or plate, the row as it stands (C = 0); else moved out by the least C that clears them (to half a px).
 * Null where no C clears them, or the least one leaves two cases closer than their opened fronts and a gap,
 * or a plate without its ten characters.
 */
export function roomFor(input: ShiftInput, row: FrontRow, front: FrontShape): Moved | null {
  const { width: w, height: h } = input;
  const { box, widest } = row;
  const blocks = [front.body, front.lower];
  const parts = blocks.map((b) => blockRect(b, h));
  const covered = (m: Moved): boolean =>
    rectsOf(m.held, box, { width: w, widest, levels: m.levels }).some((r) =>
      parts.some((p) => meets(r, p)),
    );
  let found = movedBy(row, w / 2, 0);
  if (covered(found)) {
    let [lo, hi] = [0, row.half];
    found = movedBy(row, w / 2, hi);
    if (covered(found)) return null;
    while (hi - lo > 0.5) {
      const mid = (lo + hi) / 2;
      const m = movedBy(row, w / 2, mid);
      if (covered(m)) lo = mid;
      else [hi, found] = [mid, m];
    }
  }
  // The moved cases stay a gap apart, as wide as the perspective paints them opened.
  const apart = found.held.every(
    (s, i) =>
      i === 0 || s.x - (found.held[i - 1]?.x ?? 0) >= 2 * LID_HALF * box.picture + GAP - 0.5,
  );
  const room = { width: w, height: h, blocks };
  return apart && wholePlates(found.held, box, room, { widest, levels: found.levels })
    ? found
    : null;
}

/**
 * The owner tag beside the front case (D131): its box, and whether it stands clear of every part of the
 * front case (its lid and artifact never lie over the tag), inside the arena and at least as wide as its
 * medal and ten characters (`widest`). It may lie over the dimmed rows' cases and plates (D131, 2026-12-08).
 */
export function tagOf(
  input: ShiftInput,
  widest: number,
  front: FrontShape,
): { tag: TagBox; free: boolean } {
  const { height: h, parts } = input;
  const least = parts.badge + widest;
  const tag = tagBeside(input, { lowerX0: front.lower.x0, bottom: bottomLeast(h) });
  const rects = [front.upper, front.body, front.lower].map((b) => blockRect(b, h));
  const free = tag.x1 - tag.x0 >= least && tag.y0 >= 0 && !rects.some((r) => meets(r, tag));
  return { tag, free };
}
