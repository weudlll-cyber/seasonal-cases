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

/** The arena the front case stands in: its box, the root font and whether the stage is short. */
export interface Arena {
  readonly width: number;
  readonly height: number;
  readonly fontPx: number;
  readonly short: boolean;
}

/** The part of the arena the case at the front takes, in px, for a case width `cw` (./front.css). */
export function frontBlock(arena: Arena, cw: number): Block {
  const { width, height, fontPx, short } = arena;
  // The case stands 6 % (2 % on a short stage) above the bottom. Its real box, measured at 1280x720
  // with a front width of 160 px (SC-N29): from the label's top to the meaning's end 297 px: the body
  // 0.43 widths, the risen gem 0.8 widths, the label 1.2 and the meaning 2.5 lines of the root font,
  // and 39 px of gaps and tilt; the formula below takes 5 px more.
  // The label and the meaning pill wrap at one and a half case widths (./front.css), so the block is
  // as wide as that and no wider.
  const half = cw * 0.8;
  // The lower third (./stageParts.css, bottom left) is a brief caption at the "Owner" step over the
  // dimmed stage; it is not kept free: the arc's ends stay clear of the corner instead (./arc.ts).
  return {
    x0: width / 2 - half,
    x1: width / 2 + half,
    bottom: height * (short ? 0.02 : 0.06),
    height: cw * 1.23 + fontPx * 3.7 + 44,
  };
}
