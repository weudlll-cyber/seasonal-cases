/**
 * @file   apps/web/src/stage/caseBox.ts
 * @brief  The box one case takes on the stage, from its size alone: the measures every plan shares.
 *
 * Responsibility: pure. A case's box follows from its stand width: its picture (the case itself, as high
 *                 as the picture's height-to-width ratio less 0.12), the table's foot and leg (none on a podium,
 *                 D122, where the box is no wider than its case), the room an opened lid needs above it, and
 *                 one line for the owner's plate (D119). The leg shortens before a case shrinks; the least size
 *                 is 40 px, 36 px on podiums. `widestPlate` is the widest a plate may be (ten characters). The plans
 *                 (./stagePlan.ts the rings, ./phonePlan.ts the phone's rows) and the plates (./plates.ts) read these boxes.
 * Depends on:     nothing
 */

// The stand is the picture (1.03 case widths), the table's foot (0.14) and its leg (`leg` widths,
// ./studio.css `--leg`) high; the table is 1.2 widths wide. Where room is tight a leg shortens
// before a case shrinks, down to `LEG_LEAST` widths (D119); top and foot stay.
// The picture's height-to-width ratio (./case.css `--ratio`) less 0.12 is its height in widths.
export const CASE_RATIO = 1.15;
// The picture is the ratio less this high, in widths (the body 0.65 less the lid's room 0.44 and the floor 0.09).
export const PICTURE_LESS = 0.12;
const FOOT_HEIGHT = 0.14;
export const LEG_FULL = 0.62;
export const LEG_LEAST = 0.25;
const TABLE_WIDTH = 1.2;
// The case's picture is its stand's width less this much (./stage.css `--cw`).
export const PICTURE_INSET = 8;
// An opened case's lid and risen artifact reach this many widths above its box (./case.css): the room the
// arc keeps over its top ring so that nothing is cut at the arena's top (SC-N32).
const LID_HEADROOM = 0.45;

// The narrowest case on the half circle and the widest (px, the case's stand, fit scale included).
export const TOKEN_LEAST = 40;
// On podiums, where the cases have no leg and the tables cannot hold them, the narrowest is a little less (D122).
export const PODIUM_LEAST = 36;

/** The narrowest case of this plan: the tables' or, on podiums, the podiums'. */
export const leastOf = (input: { podium?: boolean }): number =>
  input.podium === true ? PODIUM_LEAST : TOKEN_LEAST;
export const TOKEN_MOST = 128;

export interface Box {
  // The widest part (the table) and the whole height: stand, then `PLATE_LINES` line for the plate.
  readonly w: number;
  readonly h: number;
  // The picture's width and height (the case itself, without its table), and the stand's height (picture, table and 4 px of padding) and one plate line's.
  readonly picture: number;
  readonly pictureH: number;
  readonly stand: number;
  readonly plate: number;
  // The room an opened case needs above its box, px.
  readonly rise: number;
}

// Every case reserves one plate line under its stand; a plate that would meet another moves down
// (D119, ./plates.ts), by at most this many lines, over whatever room is free there.
export const PLATE_LINES = 1;
export const PLATE_DROP_LINES = 2;

// The widest an owner plate is, in em of the text: a dot, ten wide letters of a name and the padding.
const WIDEST_EM = 7.6;

/** The widest a plate may be, px, at the text size the plate has (the body font, never under 14 px). */
export function widestPlate(fontPx: number, fit: number): number {
  return Math.round(WIDEST_EM * Math.max(14, fontPx * fit));
}

/** The box one case takes at stand width `size`: its table, its stand and the owner's plate. */
export function boxOf(
  size: number,
  fontPx: number,
  fit: number,
  shape: {
    leg?: number | undefined;
    ratio?: number | undefined;
    podium?: boolean | undefined;
  } = {},
): Box {
  const { ratio = CASE_RATIO, podium = false } = shape;
  // On a podium (D122) there is no leg: the case stands on a low riser along its ring.
  const leg = podium ? 0 : (shape.leg ?? LEG_FULL);
  const picture = Math.max(0, size - PICTURE_INSET);
  const body = Math.max(14, fontPx * fit);
  // 4 px of the case body's padding, the plate's line and its border.
  const plate = Math.ceil(body * 1.4) + 2;
  // The case body's padding (2 px above, 2 px below) and its 2 px gap between the stand and the plate.
  const high = ratio - PICTURE_LESS;
  const stand = (high + FOOT_HEIGHT + leg) * picture + 4;
  // A podium is no wider than the case; a table is 1.2 widths wide.
  const w = podium ? size : Math.max(size, TABLE_WIDTH * picture);
  return {
    w,
    h: stand + PLATE_LINES * plate + 2,
    picture,
    pictureH: high * picture + 2,
    stand,
    plate,
    rise: LID_HEADROOM * picture,
  };
}
