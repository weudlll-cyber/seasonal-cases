/**
 * @file   apps/web/src/stage/rowsPlan.ts
 * @brief  The PC stage of design F (D126, D129): two rows of cases scaled to the arena's box, the back row on
 *         the bench, the front row on the lower level, both on the template's lines; with a case at the
 *         front only the front row makes room.
 *
 * Responsibility: pure. One composition for every PC size (./rowsShape.ts), never given up to make room
 *                 (D129): each row stands on its line, at most `LINE_PLAY` H off it, and the screen ends
 *                 between 0.26 H and 0.30 H, clear of the back row. A case's size is planned for max(N, 30)
 *                 cases (D120), and the N cases stand evenly across their rows' full spans, the outermost at
 *                 the spans' ends (D127). A case is as wide as the template allows (the least of 0.78 of
 *                 either row's pitch and the width whose closed height is 0.155 H), less where that is the
 *                 only way to keep everything apart; never under the least case. Any case may be opened, and
 *                 nothing of one case covers another case or plate (D128): every case's half-open lid
 *                 (./caseReach.ts) stays clear of the plates and cases above it, each plate starts right
 *                 under its case (./plates.ts, staggered where a row is tight), the front case's rise
 *                 clears the back row, and the owner tag stands at the lower left or below the front case
 *                 (./rowsShift.ts `tagOf`). `planRows` looks for the largest case at which all of that holds
 *                 over the rows' plays (`largest`); where even the least case does not, `fits` is false (its
 *                 plan all the same). With a case at the front the back row stays and the front row moves
 *                 out from the middle in its own order (./rowsShape.ts `spread`), C from the middle clear of
 *                 the front case. Knows no DOM: ./useArenaLayout.ts measures, ./StageSet.tsx draws the set.
 * Depends on:     ./spots.js (type), ./caseBox.js, ./frontBox.js, ./plates.js, ./rowsShape.js, ./rowsRoom.js,
 *                 ./rowsShift.js, ./ownerTag.js (type)
 */
import type { Spot } from './spots.js';
import {
  boxOf,
  CLOSED_HIGH,
  footOf,
  LID_HALF,
  PICTURE_INSET,
  TOKEN_LEAST,
  TOKEN_MOST,
  widestPlate,
  type Box,
} from './caseBox.js';
import type { FrontParts, FrontShape } from './frontBox.js';
import { lowPlates } from './plates.js';
import {
  AT,
  footLine,
  LINE_PLAY,
  rowCounts,
  screenHalf,
  shapeOf,
  spanOf,
  spread,
  type StageShape,
} from './rowsShape.js';
import { lidsOf, reachInto, undersOf } from './rowsRoom.js';
import { FRONT_TIMES, frontOf, GAP, heldClear, tagOf } from './rowsShift.js';
import type { TagPlace } from './ownerTag.js';

// A case in a row is at most this share of its row's pitch wide, its closed height at most this share
// of the arena's height (D126).
const PITCH_SHARE = 0.78;
const ROW_HIGH = 0.155;
// The screen keeps this far (px) over the back row's opened lids.
const SCREEN_GAP = 4;
// The plays tried, as shares of `LINE_PLAY`: the back row up, the front row down (up where negative).
const LIFTS = [0, 0.5, 1];
const DROPS = [0, -0.5, 0.5, -1, 1];

/** What the plan needs of the screen, px. */
export interface RowsInput {
  readonly width: number;
  readonly height: number;
  readonly fontPx: number;
  readonly fit: number;
  readonly ratio: number;
  // The front case's text parts and the owner tag's box (./frontGhost.ts measures them).
  readonly parts: FrontParts;
}

/** How far the back row stands above its line and the front row below its own (above where negative), px. */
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
  // Where the owner tag stands with a case at the front (./ownerTag.ts), its bottom px over the arena's.
  readonly tag: TagPlace;
  readonly tagBottom: number;
  // False where even the least case leaves something over another case or plate (its plan all the same).
  readonly fits: boolean;
}

const pitch = (half: number, count: number): number =>
  count > 1 ? (2 * half) / (count - 1) : Number.POSITIVE_INFINITY;

/** What the front row moved out keeps clear of: only the front case's rise (where the row stands above its
 * label and meaning), its cases also the label, or its cases and plates both; tried in this order. */
const CLEARS = ['rise', 'cases', 'plates'] as const;
type Clear = (typeof CLEARS)[number];

/** How far from the middle the front row moves out (C): its cases (as wide as the perspective paints them)
 * and its plates clear of the front case's rise (0.6 widths each side), and as `clear` says of its label and
 * meaning; a gap beyond. */
function clearOf(parts: FrontParts, picture: number, widest: number, clear: Clear): number {
  const rise = 0.6 * FRONT_TIMES * picture + Math.max(LID_HALF * picture, widest / 2);
  const label = Math.max(0.8 * FRONT_TIMES * picture, 5.3 * parts.label);
  if (clear === 'rise') return rise + GAP;
  if (clear === 'cases') return Math.max(rise, label + LID_HALF * picture) + GAP;
  return Math.max(rise, label + Math.max(LID_HALF * picture, widest / 2)) + GAP;
}

/** The largest picture width the template allows for `m` cases (D126). */
function mostFor(input: RowsInput, m: number, widest: number): number {
  const counts = rowCounts(m);
  const byPitch =
    PITCH_SHARE *
    Math.min(
      pitch(spanOf(input.width, 'back', widest), counts.back),
      pitch(spanOf(input.width, 'front', widest), counts.front),
    );
  const byHeight = (ROW_HIGH * input.height) / CLOSED_HIGH;
  return Math.min(byPitch, byHeight, TOKEN_MOST - PICTURE_INSET);
}

/** Where a row of `count` cases stands: evenly `d` apart around the middle `cx`, on its line. */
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

/** The two rows on their lines, shifted by `shift`: their spots (the front row idle and moved out round the
 * front case, `held`), the plates that stand low, and what the back row leaves under it. */
function rowsAt(input: RowsInput, n: number, at: { picture: number; shift: Shift; clear: Clear }) {
  const { picture, shift, clear } = at;
  const { width: w, height: h, fontPx, fit, ratio } = input;
  const widest = widestPlate(fontPx, fit);
  const box = boxOf(picture + PICTURE_INSET, fontPx, fit, ratio);
  const cx = w / 2;
  const halfB = spanOf(w, 'back', widest);
  const halfF = spanOf(w, 'front', widest);
  const counts = rowCounts(n);
  const backLine = footLine(h, AT.backFoot, halfB);
  const frontLine = footLine(h, AT.frontFoot, halfF);
  const backFoot = (x: number): number => backLine(x) - shift.lift;
  const frontFoot = (x: number): number => frontLine(x) + shift.drop;
  const back = rowSpots({ count: counts.back, d: pitch(halfB, counts.back), cx }, backFoot, box);
  const front = rowSpots(
    { count: counts.front, d: pitch(halfF, counts.front), cx },
    frontFoot,
    box,
  );
  const c = Math.min(halfF, clearOf(input.parts, picture, widest, clear));
  // Moved out, a case keeps the height of its line at its new place.
  const held = spread(front, cx, halfF, c).map((s) => ({
    x: s.x,
    y: frontFoot(s.x - cx) - box.pictureH + box.h / 2,
  }));
  const backLows = lowPlates([back], widest);
  const lows = [...backLows, ...lowPlates([front, held], widest)];
  const backUnder = undersOf(back, box, { width: w, widest, lows: backLows });
  return { box, back, front, held, lows, widest, backUnder, backFoot: backFoot(0) };
}

/** The screen's bottom: up to 0.30 H, `SCREEN_GAP` over the back row's opened lids under it. */
function screenOf(input: RowsInput, back: readonly Spot[], box: Box): number {
  const { width: w, height: h } = input;
  const reach = screenHalf(w) + LID_HALF * box.picture;
  const tops = back
    .filter((s) => Math.abs(s.x - w / 2) < reach)
    .map((s) => footOf(s.y, box) - box.reach);
  return Math.min(AT.screenMost * h, Math.min(...tops) - SCREEN_GAP);
}

/** The plan at one picture width, play and way of making room; `fits` says whether all of it holds. */
function planAt(
  input: RowsInput,
  n: number,
  at: { picture: number; shift: Shift; clear: Clear },
): RowsPlan {
  const { width: w, height: h } = input;
  const rows = rowsAt(input, n, at);
  const { box, back, front, held, lows, widest } = rows;
  const screenBottom = screenOf(input, back, box);
  // The back row's plates and bodies clear every front-row case opened, idle and moved out.
  const lidsClear = reachInto(rows.backUnder, lidsOf([...front, ...held], box)) <= 0;
  const all = { held: [...back, ...held], box, lows, picture: at.picture };
  // The tag's place sets the front case's (below it, the case stands higher); with no place, its own.
  const tag = tagOf(input, rows, all, widest);
  const f = tag?.front ?? frontOf(input, rows, at.picture);
  const idle = [...back, ...front];
  const free = heldClear(input, { idle, held: all.held, front: held, box, lows, at: f.at }, widest);
  const spot = { y: f.at.foot, rx: Math.max(0.75 * f.cw, 40), ry: Math.max(0.1 * f.cw, 8) };
  return {
    size: at.picture + PICTURE_INSET,
    front: f.cw,
    frontBottom: f.bottom,
    frontAt: f.at,
    back: back.length,
    box,
    idle,
    held: all.held,
    lows,
    shift: at.shift,
    shape: shapeOf({ width: w, height: h }, { screenBottom, spot, lift: at.shift.lift }),
    tag: tag?.place ?? 'left',
    tagBottom: tag?.place === 'below' ? h - tag.tag.y1 : 0.04 * h,
    fits: screenBottom >= AT.screenLeast * h - 1e-9 && lidsClear && tag !== null && free,
  };
}

/** The plan at a picture width and play: the first way of making room that fits, else the last one tried. */
function planWith(input: RowsInput, n: number, picture: number, shift: Shift): RowsPlan {
  let plan = planAt(input, n, { picture, shift, clear: CLEARS[0] });
  for (const clear of CLEARS.slice(1)) {
    if (plan.fits) return plan;
    plan = planAt(input, n, { picture, shift, clear });
  }
  return plan;
}

/** The rows' plays, the least first: the back row up, the front row down or up. */
function playsOf(h: number): Shift[] {
  const plays = LIFTS.flatMap((l) =>
    DROPS.map((d) => ({ lift: l * LINE_PLAY * h, drop: d * LINE_PLAY * h })),
  );
  return plays.sort((a, b) => a.lift + Math.abs(a.drop) - (b.lift + Math.abs(b.drop)));
}

/**
 * The plan with the largest case up to `cap` (picture width) that fits n cases, over every play: per play the
 * largest by halving the steps of 0.5 px between the least case and `cap`; null where none fits.
 */
function largest(input: RowsInput, n: number, cap: number): RowsPlan | null {
  const least = TOKEN_LEAST - PICTURE_INSET;
  const steps = Math.max(0, Math.floor((cap - least) / 0.5));
  let best: RowsPlan | null = null;
  for (const shift of playsOf(input.height)) {
    if (best !== null && best.box.picture >= cap - 1e-9) break;
    const at = (k: number): RowsPlan => planWith(input, n, least + 0.5 * k, shift);
    let lo = at(0);
    if (!lo.fits) continue;
    let [low, high] = [0, steps];
    const top = at(high);
    if (top.fits) lo = top;
    else
      while (high - low > 1) {
        const mid = Math.floor((low + high) / 2);
        const plan = at(mid);
        if (plan.fits) [low, lo] = [mid, plan];
        else high = mid;
      }
    if (best === null || lo.box.picture > best.box.picture + 1e-9) best = lo;
  }
  return best;
}

/** The plan for n cases; `sizeFor` is the count every size is planned for at least (30, D120): where
 * max(n, `sizeFor`) cases fit, n cases are no larger than they; where even the least case does not fit n, the
 * least case on the lines, `fits` false. */
export function planRows(input: RowsInput, n: number, sizeFor = 30): RowsPlan {
  const widest = widestPlate(input.fontPx, input.fit);
  const m = Math.max(n, sizeFor);
  const most = mostFor(input, m, widest);
  const forM = m === n ? null : largest(input, m, most);
  const plan = largest(input, n, forM?.box.picture ?? most);
  return plan ?? planWith(input, n, TOKEN_LEAST - PICTURE_INSET, { lift: 0, drop: 0 });
}
