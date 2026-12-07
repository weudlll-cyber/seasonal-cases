/**
 * @file   apps/web/src/stage/frontBox.ts
 * @brief  The case at the front in numbers: its preferred width, the widths tried when the stage is
 *         tight, and the part of the arena it takes.
 *
 * Responsibility: the pure side of ./front.css for the plan (./rowsPlan.ts): a stage that is wide but
 *                 short (at least 900 px wide, at most 800 px high) has a smaller front case and
 *                 stands it lower. The case takes two parts of the arena (`frontShape`): the narrow
 *                 one of the case and its risen artifact over its foot, the wide one of the label and
 *                 the meaning under it (D125). Knows no window: the caller says whether the stage is short.
 * Depends on:     ./spots.js (type)
 */
import type { Block } from './spots.js';

// The front case is never narrower than this (px): its number, lid and artifact stay readable.
export const FRONT_LEAST = 96;
// The shares of the preferred width tried, largest first.
const FRONT_STEPS = [1, 0.88, 0.76, 0.66, 0.56] as const;

/** A stage wide but short: the window is at least 900 px wide and at most 800 px high. */
export const isShort = (innerWidth: number, innerHeight: number): boolean =>
  innerWidth >= 900 && innerHeight <= 800;

/** The front case's preferred width in px (./front.css): 230 wide, or 160 on a wide but short stage. */
export function preferredFront(fontPx: number, fit: number, short: boolean): number {
  return short ? Math.max(130, fit * 160) : Math.max(9.375 * fontPx, fit * 230);
}

/** The widths to try, the widest first, none under `FRONT_LEAST`. */
export function frontWidths(preferred: number): number[] {
  return [...new Set(FRONT_STEPS.map((s) => Math.round(Math.max(FRONT_LEAST, preferred * s))))];
}

/** The heights of the front case's parts that follow the text (./frontGhost.ts measures them). */
export interface FrontParts {
  readonly gem: number;
  readonly label: number;
  readonly meaning: number;
}

/** What they are at the root font of 16 px and no fit scale, where nothing can be measured. */
export const DEFAULT_PARTS: FrontParts = { gem: 129, label: 19, meaning: 40 };

/** The arena the front case stands in: its box, whether the stage is short, and its text parts. */
export interface Arena {
  readonly width: number;
  readonly height: number;
  readonly short: boolean;
  readonly parts: FrontParts;
}

/** How far above the arena's bottom the case at the front stands on the stage (its bottom px). */
const bottomOf = (arena: Arena): number =>
  arena.short ? Math.max(0.3 * arena.parts.label, arena.height * 0.02) : arena.height * 0.06;

/**
 * Where the front case's foot stands, px from the arena's top: its label and its meaning stand under it
 * (D125), with the gaps between them; the lit spot of the stage lies there (./rowsPlan.ts).
 */
export function frontFoot(arena: Arena): number {
  const { height, parts } = arena;
  return height - bottomOf(arena) - parts.meaning - 1.5 * parts.label - 8;
}

/** The risen gem's height: never more than 0.6 of the front case (./front.css, `.rise`; SC-N38), so a
 * smaller front case leaves the back row room above it. */
const gemOf = (parts: FrontParts, cw: number): number => Math.min(parts.gem, 0.6 * cw);

/** The part of the arena the case at the front takes, in px, for a case width `cw` (./front.css). */
export function frontBlock(arena: Arena, cw: number): Block {
  const { width, parts } = arena;
  // The case stands 6 % (2 %, at least 0.35 rem, on a short stage: the front of the case reaches below its box) above the bottom. Its real box runs from the risen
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
    height: cw * 0.603 + gemOf(parts, cw) + 1.5 * parts.label + parts.meaning + 13,
  };
}

/** The case at the front in two parts: the case with its lid and risen artifact over its foot, as
 * wide as the open lid (0.6 widths each side), and its label and meaning under the foot (`frontBlock`'s
 * width); the foot itself, px from the arena's top. */
export interface FrontShape {
  readonly upper: Block;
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
  return {
    upper: {
      x0: arena.width / 2 - half,
      x1: arena.width / 2 + half,
      bottom: split,
      height: top - split,
    },
    lower: { ...whole, height: split - whole.bottom },
    foot,
  };
}
