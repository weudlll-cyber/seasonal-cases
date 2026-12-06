/**
 * @file   apps/web/src/stage/frontBox.ts
 * @brief  The case at the front in numbers: its preferred width, the widths tried when the stage is
 *         tight, and the part of the arena it takes.
 *
 * Responsibility: the pure side of ./front.css for the plan (./stagePlan.ts): a stage that is wide but
 *                 short (at least 900 px wide, at most 800 px high) has a smaller front case and
 *                 stands it lower. Knows no window: the caller says whether the stage is short.
 * Depends on:     ./arc.js (type)
 */
import type { Block } from './arc.js';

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

/** The part of the arena the case at the front takes, in px, for a case width `cw` (./front.css). */
export function frontBlock(arena: Arena, cw: number): Block {
  const { width, height, short, parts } = arena;
  // The case stands 6 % (2 %, at least 0.35 rem, on a short stage: the front of the case reaches below its box) above the bottom. Its real box runs from the label's top
  // to the meaning's end: the body 0.443 widths, 0.16 widths and 2 px between it and the meaning
  // (the front's room below the scene and the tilt), the three text parts (`parts`) and 11 px between
  // them. Measured (SC-N29) at 1280x720 with 160 px: 297 px; at 1920x950 with 230 px: 344 px; at
  // 1024x600 with 160 px: 234 px; the formula gave 298, 346 and 233. At the 32 px root font (fit scale 0.6)
  // the real block is 17 px taller than that (1920x950, front 300 px: 455 against 438), half a label line
  // more: the label then no longer rises above the stage (SC-N33), and a block only fits with its foot.
  // The label and the meaning pill are one line up to 20 rem (./front.css; a longer text wraps): a typical
  // "Name · Prize 1" is about 10.5 line heights wide, so the block is that wide, or one and a half case widths.
  const half = Math.max(cw * 0.8, 5.3 * parts.label);
  // The lower third (./stageParts.css, bottom left) is a brief caption at the "Owner" step over the
  // dimmed stage; it is not kept free: the arc's ends stay clear of the corner instead (./arc.ts).
  return {
    x0: width / 2 - half,
    x1: width / 2 + half,
    bottom: short ? Math.max(0.3 * parts.label, height * 0.02) : height * 0.06,
    height: cw * 0.603 + parts.gem + 1.5 * parts.label + parts.meaning + 13,
  };
}
