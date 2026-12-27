/**
 * @file   apps/web/src/stage/rowsPlan.ts
 * @brief  The PC stage of design F (D126, D129, D131): two rows of cases scaled to the arena's box, the back
 *         row on the bench, the front row on the lower level, apart as the template's lines set them, standing
 *         on the stage's bottom (D144); with a case at the front it stands on the floor in front of them.
 *
 * Responsibility: pure. One composition for every PC size (./rowsShape.ts), never given up to make room
 *                 (D129) but for the studio screen, which yields first: lower, then left out (D135, `ScreenStep`);
 *                 one rule for every PC size with no branch by size (D130, D131). A case's size is
 *                 planned for the show's N cases (D134; D120's cap at 30 cases is gone), and the N cases stand evenly across their rows' full
 *                 spans, the outermost at the spans' ends (D127). A case is as wide as the template's rule
 *                 allows (`mostFor`: the least of 0.78 of either row's pitch and the width whose closed
 *                 height is 0.155 H), less only where that is the only way to keep everything apart; never
 *                 under the least case. Any case may be opened, and nothing of one case covers another case or
 *                 plate (D128): every case's ajar lid (./caseReach.ts, D130) stays clear of the plates and
 *                 cases above it, each plate starts right under its case (./plates.ts, staggered where a row
 *                 is tight). The template's lines are the least distance between the rows (D130): where the
 *                 back row's plates and the front row's ajar lids need more, the rows part by exactly what they
 *                 need (`partOf`). The rows then move as a whole until the lowest name line stands on the
 *                 stage's bottom (D144), the screen taking what room that leaves over the back row. With a case
 *                 at the front (./rowsShift.ts, D131) the back row and the front row stay; the front case keeps
 *                 its spot, on the floor in front of the front row's line, or, where that floor is too
 *                 low for it, up into the dimmed front row as far as its labels need to stay inside the arena
 *                 (D133), which makes room only where the front case would cover one of its cases or plates, and
 *                 only as far as needed, else stays under it; the owner tag stands beside the front case; both
 *                 may lie over the dimmed rows (D131, 2026-12-08). `planWith` plans one case size and play and says whether all of that
 *                 holds (`fits`), the idle view alone (`rests`), the screen, front case and tag alone
 *                 (`stands`); ./rowsSearch.ts looks for the largest case that fits. Knows no
 *                 DOM: ./useArenaLayout.ts measures, ./StageSet.tsx draws the set.
 * Depends on:     ./spots.js (type), ./caseBox.js, ./frontBox.js (types), ./plates.js, ./rowsShape.js,
 *                 ./rowsRoom.js, ./rowsScreen.js, ./rowsShift.js, ./ownerTag.js (type)
 */
import type { Spot } from './spots.js';
import { boxOf, CLOSED_HIGH, PICTURE_INSET, TOKEN_MOST, widestPlate, type Box } from './caseBox.js';
import type { FrontParts, FrontShape } from './frontBox.js';
import { PC_LEVELS, plateLevels } from './plateLevels.js';
import { AT, footLine, rowCounts, shapeOf, spanOf, type StageShape } from './rowsShape.js';
import { floorLeft, lidsOf, reachInto, undersOf } from './rowsRoom.js';
import { backTop, screenLeast, screenRoom, type Limit, type ScreenStep } from './rowsScreen.js';
import { frontOf, roomFor, tagOf, wholePlates, type FrontRow } from './rowsShift.js';
import type { TagBox } from './ownerTag.js';

// A case in a row is at most this share of its row's pitch wide, its closed height at most this share
// of the arena's height (D126).
const PITCH_SHARE = 0.78;
const ROW_HIGH = 0.155;

/** What the plan needs of the screen, px. */
export interface RowsInput {
  readonly width: number;
  readonly height: number;
  readonly fontPx: number;
  readonly fit: number;
  readonly ratio: number;
  // The front case's text parts and the owner tag's box (./frontGhost.ts measures them).
  readonly parts: FrontParts;
  // How far the screen has yielded in this plan (D135, ./rowsSearch.ts tries them in turn); 'full' where absent.
  readonly step?: ScreenStep;
  // Levels more for a staggered row: the one re-plan where a plate found none free (./plateStand.ts).
  readonly extra?: number;
}

const stepOf = (input: RowsInput): ScreenStep => input.step ?? 'full';

/** How far the back row stands above its line and the front row below its own (above where negative), px:
 * the play the search tries, and the part `partOf` adds. */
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
  // The level each plate stands on in its staggered row (./plates.ts `plateLevels`), the same in both plans.
  readonly levels: readonly number[];
  readonly shift: Shift;
  // How far (C, px) the front row moves out with a case at the front; 0 where the floor is enough (D131).
  readonly moved: number;
  readonly shape: StageShape;
  // The owner tag's box with a case at the front (./ownerTag.ts), px from the arena's top left.
  readonly tag: TagBox;
  // False where even the least case leaves something over another case or plate (its plan all the same).
  readonly fits: boolean;
  // The idle view holds: the screen keeps 0.26 H, the back row clears the front row's lids, every plate
  // keeps its ten characters (./rowsSearch.ts prefers it where nothing fits).
  readonly rests: boolean;
  // The screen keeps 0.26 H, the front case's body and labels stand on the floor inside the arena and the
  // owner tag is clear (D131): what a plan that does not fit must still keep (./rowsSearch.ts).
  readonly stands: boolean;
  // Why the cases are the size they are (D133): `rule` where they are the template's rule (`mostFor`),
  // `plates` where the ten-character plates, the ajar lids and the screen need more room than the rule leaves
  // and the cases are smaller; ./rowsSearch.ts sets it, `planWith` plans one size and says `rule`.
  readonly limit: Limit;
  // How the studio screen stands in this plan (D135): as in the template, lower, or left out.
  readonly screen: ScreenStep;
}

const pitch = (half: number, count: number): number =>
  count > 1 ? (2 * half) / (count - 1) : Number.POSITIVE_INFINITY;

/** The largest picture width the template allows for `m` cases (D126). */
export function mostFor(
  input: Pick<RowsInput, 'width' | 'height'>,
  m: number,
  widest: number,
): number {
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

/** The two rows on their lines, shifted by `shift`: their spots, the back row's plate levels and what it
 * leaves under it, and the front row as ./rowsShift.ts reads it. */
function rowsAt(input: RowsInput, n: number, at: { picture: number; shift: Shift }) {
  const { picture, shift } = at;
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
  const foot = (x: number): number => frontLine(x) + shift.drop;
  const back = rowSpots({ count: counts.back, d: pitch(halfB, counts.back), cx }, backFoot, box);
  const front = rowSpots({ count: counts.front, d: pitch(halfF, counts.front), cx }, foot, box);
  const backLevels = plateLevels([back], widest, PC_LEVELS, input.extra);
  const row: FrontRow = {
    box,
    spots: front,
    foot,
    half: halfF,
    widest,
    extra: input.extra,
    levels: plateLevels([front], widest, PC_LEVELS, input.extra),
  };
  const backUnder = undersOf(back, box, { width: w, widest, levels: backLevels });
  return { box, back, front, row, backLevels, widest, backUnder };
}

/**
 * How far the rows part beyond the play (D130): by exactly what the back row's plates and bodies reach into
 * the front row's opened lids; the back row rises as far as the screen keeps 0.26 H, the front row drops by
 * the rest. Both rows move as wholes, so the part clears exactly that much.
 */
function partOf(input: RowsInput, rows: ReturnType<typeof rowsAt>): Shift {
  const { box, back, front } = rows;
  const need = reachInto(rows.backUnder, lidsOf(front, box));
  if (!(need > 0)) return { lift: 0, drop: 0 };
  // The freed room (D135): where the screen yields, the back row rises into what it leaves.
  const step = stepOf(input);
  const room = Math.max(
    0,
    screenRoom({ ...input, step }, back, box) - screenLeast(input.height, step),
  );
  const lift = Math.min(need, room);
  return { lift, drop: need - lift };
}

/** The rows at a picture width and play, parted by what they need (`partOf`), and the whole shift. */
function partedRows(input: RowsInput, n: number, picture: number, play: Shift) {
  const first = rowsAt(input, n, { picture, shift: play });
  const part = partOf(input, first);
  const shift = { lift: play.lift + part.lift, drop: play.drop + part.drop };
  const rows = part.lift + part.drop > 0 ? rowsAt(input, n, { picture, shift }) : first;
  return { ...rows, shift };
}

/** How far (px) the rows' lowest owner plate is above the stage's bottom, the front row at `front`. */
const floorUnder = (
  input: RowsInput,
  rows: ReturnType<typeof rowsAt>,
  front: { spots: readonly Spot[]; levels: readonly number[] },
): number =>
  floorLeft(input.height, [
    ...rows.backUnder,
    ...undersOf(front.spots, rows.box, {
      width: input.width,
      widest: rows.widest,
      levels: front.levels,
    }),
  ]);

/** The rows moved as a whole by `by` px, down where positive. */
function movedDown(
  input: RowsInput,
  n: number,
  rows: ReturnType<typeof partedRows>,
  by: number,
): ReturnType<typeof partedRows> {
  const shift = { lift: rows.shift.lift - by, drop: rows.shift.drop + by };
  return { ...rowsAt(input, n, { picture: rows.box.picture, shift }), shift };
}

/**
 * The front row with the case at the front: moved out where that clears the front case and the back row's
 * plates still clear every moved lid; else as it stands, the front case lying over it (D131, 2026-12-08, D133).
 */
function heldRow(input: RowsInput, rows: ReturnType<typeof rowsAt>, at: FrontShape) {
  const { box, front, row } = rows;
  const made = roomFor(input, row, at);
  const clear = (spots: readonly Spot[]): boolean =>
    reachInto(rows.backUnder, lidsOf(spots, box)) <= 1e-6;
  return made !== null && clear(made.held) ? made : { held: front, levels: row.levels, c: 0 };
}

/** The plan at one picture width, play and screen step (D135); `fits` says whether all of it holds. */
export function planWith(input: RowsInput, n: number, picture: number, play: Shift): RowsPlan {
  const step = stepOf(input);
  const { width: w, height: h } = input;
  const template = partedRows(input, n, picture, play);
  // The case at the front keeps its spot: placed from the rows on the template's lines (D144).
  const f = frontOf(input, template.row, picture);
  // The rows stand on the stage's bottom (D144): nothing is kept free under the lowest name line. The
  // moved-out row's plates count too: they may stand a level lower.
  let rows = movedDown(input, n, template, floorUnder(input, template, template.row));
  let made = heldRow(input, rows, f.at);
  const low = floorUnder(input, rows, { spots: made.held, levels: made.levels });
  if (low < -0.5) {
    rows = movedDown(input, n, rows, low);
    made = heldRow(input, rows, f.at);
  }
  const { box, back, front, widest, shift } = rows;
  const { held, levels: frontLevels, c: moved } = made;
  // A screen left out is not drawn: its bottom is its top (./rowsShape.ts). The back row stays in the arena.
  const screenBottom =
    step === 'out'
      ? AT.screenTop * h
      : Math.min(AT.screenMost * h, screenRoom({ ...input, step }, back, box));
  const screenOk =
    backTop(back, box) >= -1e-6 && (step === 'out' || screenBottom >= screenLeast(h, step) - 1e-9);
  const levels = [...rows.backLevels, ...frontLevels];
  // The back row's plates and bodies clear every front-row case opened, as it stands and moved out.
  const lidsClear = reachInto(rows.backUnder, lidsOf([...front, ...held], box)) <= 1e-6;
  const idle = [...back, ...front];
  const all = [...back, ...held];
  const tag = tagOf(input, widest, f.at);
  // Every plate keeps its ten characters, idle and with the case at the front, clear of the other cases,
  // plates and walls; the front case and the owner tag may lie over them (D131, 2026-12-08).
  const plate = { widest, levels };
  const room = { width: w, height: h, blocks: [] };
  const rests = screenOk && lidsClear && wholePlates(idle, box, room, plate);
  const spot = { y: f.at.foot, rx: Math.max(0.75 * f.cw, 40), ry: Math.max(0.1 * f.cw, 8) };
  // The screen, the front case with its labels on the floor and the owner tag clear (D131).
  const stands = screenOk && f.floor && tag.free;
  return {
    size: picture + PICTURE_INSET,
    front: f.cw,
    frontBottom: f.bottom,
    frontAt: f.at,
    back: back.length,
    box,
    idle,
    held: all,
    levels,
    shift,
    moved,
    shape: shapeOf({ width: w, height: h }, { screenBottom, spot, lift: shift.lift }),
    tag: tag.tag,
    fits: rests && stands && wholePlates(all, box, room, plate),
    rests,
    stands,
    limit: 'rule',
    screen: step,
  };
}
