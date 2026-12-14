/**
 * @file   apps/web/src/stage/frontBox.ts
 * @brief  The case at the front in numbers: the phone's preferred width, and the part of the arena it
 *         takes.
 *
 * Responsibility: the pure side of ./front.css for the plans. On a PC the plan (./rowsPlan.ts) sets the
 *                 front case's width (1.7 row cases, D126) and its column's bottom (`Arena.bottom`); a
 *                 phone's front case is the preferred width where the screen has room. The case takes
 *                 parts of the arena (`frontShape`): the narrow one of the case and its risen artifact over
 *                 its foot, its body alone (what stands on the floor in front of the rows, D131), the wide
 *                 one of the label and the meaning under it (D125).
 * Depends on:     ./spots.js (type)
 */
import type { Block } from './spots.js';

// The phone's front case is never narrower than this (px): its number, lid and artifact stay readable.
export const FRONT_LEAST = 96;

/** The phone's preferred front case width in px (./front.css): 230 at the fit scale, at least 9.375 rem. */
export function preferredFront(fontPx: number, fit: number): number {
  return Math.max(9.375 * fontPx, fit * 230);
}

/** The heights of the front case's parts that follow the text, and the owner tag's height and width on a PC
 * (./frontGhost.ts measures them). */
export interface FrontParts {
  readonly gem: number;
  readonly label: number;
  readonly meaning: number;
  readonly badge: number;
  readonly badgeW: number;
}

/** What they are at the root font of 16 px and no fit scale, where nothing can be measured; the meaning is
 * as high as the label (./front.css, D127); the tag as its plate's two lines (./ownerBadge.css), its medal
 * as high, and a name of the lead size beside it. */
export const DEFAULT_PARTS: FrontParts = {
  gem: 129,
  label: 19,
  meaning: 19,
  badge: 51,
  badgeW: 400,
};

/** The arena the front case stands in: its box, its text parts, and where the plan sets the front case's
 * column (its bottom px above the arena's bottom, ./rowsPlan.ts). */
export interface Arena {
  readonly width: number;
  readonly height: number;
  readonly parts: FrontParts;
  readonly bottom?: number | undefined;
}

/** How far above the arena's bottom the case at the front stands on the stage (its bottom px): where the
 * plan sets it, else 6 % of the arena (./front.css). */
const bottomOf = (arena: Arena): number => arena.bottom ?? arena.height * 0.06;

// The closed front case above its foot, its handle included, in case widths (`frontBlock`: the body 0.443
// and 0.16 over it).
const FRONT_BODY = 0.603;

/**
 * Where the front case's foot stands, px from the arena's top: its label and its meaning stand under it
 * (D125), with the gaps between them; the lit spot of the stage lies there (./rowsPlan.ts).
 */
function frontFoot(arena: Arena): number {
  const { height, parts } = arena;
  return height - bottomOf(arena) - parts.meaning - 1.5 * parts.label - 8;
}

/** The risen gem's height: never more than 0.6 of the front case (./front.css, `.rise`; SC-N38), so a
 * smaller front case leaves the back row room above it. */
const gemOf = (parts: FrontParts, cw: number): number => Math.min(parts.gem, 0.6 * cw);

/** How high the front case with its open lid and risen artifact stands over its foot, px (`frontShape`'s
 * upper part). */
export const riseOf = (parts: FrontParts, cw: number): number =>
  cw * FRONT_BODY + gemOf(parts, cw) + 5;

/** The part of the arena the case at the front takes, in px, for a case width `cw` (./front.css). */
function frontBlock(arena: Arena, cw: number): Block {
  const { width, parts } = arena;
  // The case's column stands `bottomOf` above the arena's bottom. Its real box runs from the risen
  // artifact's top to the meaning's end: the body 0.443 widths, 0.16 widths and 2 px between it and the
  // label (the front's room below the scene and the tilt), the three text parts (`parts`) and 11 px between
  // them; the label and the meaning stand under the case since D125, which leaves the sum as it was. Measured (SC-N29) at 1280x720 with 160 px: 297 px; at 1920x950 with 230 px: 344 px; at
  // 1024x600 with 160 px: 234 px; the formula gave 298, 346 and 233. At the 32 px root font (fit scale 0.6)
  // the real block is 17 px taller than that (1920x950, front 300 px: 455 against 438), half a label line
  // more: the label then no longer rises above the stage (SC-N33), and a block only fits with its foot.
  // The label and the meaning pill are one line up to 20 rem (./front.css; a longer text wraps): a typical
  // "Name · Prize 1" is about 10.5 line heights wide, so the block is that wide, or one and a half case widths.
  const half = Math.max(cw * 0.8, 5.3 * parts.label);
  return {
    x0: width / 2 - half,
    x1: width / 2 + half,
    bottom: bottomOf(arena),
    height: cw * FRONT_BODY + gemOf(parts, cw) + 1.5 * parts.label + parts.meaning + 13,
  };
}

// The front case's body as painted: its front face (0.5 widths, ./case.css `--ch`) and the latches over it,
// in case widths over its foot, and half its width each side (the face comes towards the viewer, 0.56).
export const FRONT_FACE = 0.58;
const FACE_HALF = 0.56;

/** The case at the front in parts: the case with its lid and risen artifact over its foot, as wide as the
 * open lid (0.6 widths each side); its body alone (`FRONT_FACE`), the part that stands on the floor in front
 * of the rows (D131), while the lid and the artifact may lie over the dimmed rows behind it; and its label
 * and meaning under the foot (`frontBlock`'s width); the foot itself, px from the arena's top. */
export interface FrontShape {
  readonly upper: Block;
  readonly body: Block;
  readonly lower: Block;
  readonly foot: number;
}

export function frontShape(arena: Arena, cw: number): FrontShape {
  const whole = frontBlock(arena, cw);
  const foot = frontFoot(arena);
  // Both parts in px above the arena's bottom: the foot splits them.
  const split = arena.height - foot;
  const top = whole.bottom + whole.height;
  const half = 0.6 * cw;
  const mid = arena.width / 2;
  return {
    upper: { x0: mid - half, x1: mid + half, bottom: split, height: top - split },
    body: {
      x0: mid - FACE_HALF * cw,
      x1: mid + FACE_HALF * cw,
      bottom: split,
      height: FRONT_FACE * cw,
    },
    lower: { ...whole, height: split - whole.bottom },
    foot,
  };
}
