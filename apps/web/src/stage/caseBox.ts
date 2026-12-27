/**
 * @file   apps/web/src/stage/caseBox.ts
 * @brief  The box one case takes on the stage, from its size alone: the measures every plan shares.
 *
 * Responsibility: pure. A case stands on the stage without a table (D126), over a low shadow. Its box
 *                 follows from its stand width: the case's picture (the room an opened lid needs included,
 *                 the picture's height-to-width ratio less 0.12 widths), the shadow under it, and one line
 *                 for the owner's plate at the kit's small text token (D119, D127). The closed case itself,
 *                 its handle included, is the lower `CLOSED_HIGH` widths of the picture; an opened one
 *                 reaches `reach` px over its foot, as ./caseReach.ts draws it (D129). The least size is
 *                 `TOKEN_LEAST`: the PC's rows shrink below the template's rule only as far as the
 *                 ten-character plates need (D133). `widestPlate` is how wide a plate is (ten characters, D128). The plans
 *                 (./rowsPlan.ts the PC's rows, ./phonePlan.ts the phone's shelves) and the plates
 *                 (./plates.ts) read these boxes.
 * Depends on:     ./caseReach.js
 */
import { rowReach } from './caseReach.js';

// The picture's height-to-width ratio (./case.css `--ratio`); the picture is the ratio less 0.12 widths
// high: the body, the lid's and the risen artifact's room over it and the front reaching below.
export const CASE_RATIO = 1.15;
const PICTURE_LESS = 0.12;
// A closed case, its handle included, is this many widths high (./case.css: the body `--ratio` less 0.65,
// 0.16 above it and 0.09 below); it stands at the picture's bottom.
export const CLOSED_HIGH = CASE_RATIO - 0.4;
// The shadow under the case (./studio.css `.case-shadow`).
const SHADOW = 0.06;
// The case's picture is its stand's width less this much (./stage.css `--cw`).
export const PICTURE_INSET = 8;
// An opened case's half width, in picture widths: its front face, the widest part, comes 8 % towards the
// viewer under the perspective (./case.css). Two neighbours' opened cases and their plates keep clear of it
// (./rowsPlan.ts, ./plates.ts).
export const LID_HALF = 0.56;

// The narrowest case and the widest (px, the case's stand, fit scale included).
export const TOKEN_LEAST = 20;
export const TOKEN_MOST = 128;

export interface Box {
  // The case's width and the whole height: stand, then one line for the plate.
  readonly w: number;
  readonly h: number;
  // The picture's width and height, and the stand's height (picture, shadow and 4 px of padding) and one
  // plate line's.
  readonly picture: number;
  readonly pictureH: number;
  readonly stand: number;
  readonly plate: number;
  // How far an opened case reaches above its foot, px: its ajar lid (./caseReach.ts, D130).
  readonly reach: number;
}

// The widest an owner plate is, in em of the text: ten characters of a name and the ellipsis after them
// (./studio.css: 1.3 em and the border for the dot, its gap and the padding; ten letters of a name about 5.6
// em, the ellipsis about 1 em; measured with the all-sizes test's names, e2e/stageSizes.spec.ts, D128: ten
// characters and the ellipsis at most 6.4 em, 89.9 px at 14 px). Their sum, without the 0.3 em of slack it
// had before SC-N44, which kept the rows' cases smaller than the template's rule.
const WIDEST_EM = 7.9;

/** The plate's text size, px: the kit's small text token as the fit scale makes it (`--sk-fit-font-size-
 * small`: 0.875 rem scaled, never under the text floor of 14 px and 0.875 rem; ./stage.css, D127). */
const plateText = (fontPx: number, fit: number): number =>
  Math.max(14, 0.875 * fontPx, fit * 0.875 * fontPx);

/** The widest a plate may be, px, at the plate's own text size `text` px. */
export const widestOf = (text: number): number => Math.round(WIDEST_EM * text);

/** The widest a plate may be, px, at the text size the plate has. */
export const widestPlate = (fontPx: number, fit: number): number =>
  widestOf(plateText(fontPx, fit));

/** A plate's line and its border, px, at its text size `text` px. */
export const plateLine = (text: number): number => Math.ceil(text * 1.4) + 2;

/** The box one case takes at stand width `size`: its picture, its shadow and the owner's plate. */
export function boxOf(size: number, fontPx: number, fit: number, ratio = CASE_RATIO): Box {
  const picture = Math.max(0, size - PICTURE_INSET);
  const plate = plateLine(plateText(fontPx, fit));
  const high = ratio - PICTURE_LESS;
  // The case body's padding (2 px above) and its 2 px gap between the stand and the plate.
  const stand = (high + SHADOW) * picture + 4;
  return {
    w: size,
    h: stand + plate + 2,
    picture,
    pictureH: high * picture + 2,
    stand,
    plate,
    reach: rowReach(picture, ratio),
  };
}

/** Where a case's foot is (the closed case's bottom), from the centre `y` of its box. */
export const footOf = (y: number, box: Box): number => y - box.h / 2 + box.pictureH;
