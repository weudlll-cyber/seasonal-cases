/**
 * @file   apps/web/src/stage/ownerTag.ts
 * @brief  Where the owner tag stands on a PC (D129): at the stage's lower left, or, where that place is
 *         taken, directly below the case at the front, on the floor.
 *
 * Responsibility: pure. The tag (./OwnerBadge.tsx, ./ownerBadge.css) is as high and as wide as
 *                 ./frontGhost.ts measures it with the longest name, never wider than up to the front case's
 *                 label (0.8 front widths, at least 6.5 rem, from the middle, and 12 px). Its lower-left box
 *                 starts 3 % of the width from the left wall, its bottom 4 % of the height over the arena's
 *                 bottom; below the front case it is centred, its bottom `bottom` px over the arena's bottom
 *                 (./rowsShift.ts raises the front case's column over it). ./rowsShift.ts picks the first
 *                 place clear of every case, plate and the front case's parts. Knows no DOM.
 * Depends on:     ./frontBox.js (type)
 */
import type { FrontParts } from './frontBox.js';

export type TagPlace = 'left' | 'below';

/** A box in the arena, px from its top left. */
export interface TagBox {
  readonly x0: number;
  readonly x1: number;
  readonly y0: number;
  readonly y1: number;
}

// The lower-left place: this share of the width from the left wall, this share of the height over the bottom.
const LEFT = 0.03;
const BOTTOM = 0.04;

/** The tag's width: as measured, never past the front case's label (./ownerBadge.css `max-width`). */
function widthOf(w: number, parts: FrontParts, frontCw: number, fontPx: number): number {
  return Math.min(parts.badgeW, 0.47 * w - Math.max(0.8 * frontCw, 6.5 * fontPx) - 12);
}

/** The tag's box at its lower-left place. */
export function tagLeft(
  arena: { width: number; height: number; fontPx: number; parts: FrontParts },
  frontCw: number,
): TagBox {
  const { width: w, height: h, parts } = arena;
  const x0 = LEFT * w;
  const y1 = h - BOTTOM * h;
  return { x0, x1: x0 + widthOf(w, parts, frontCw, arena.fontPx), y0: y1 - parts.badge, y1 };
}

/** The tag's box centred below the front case, its bottom `bottom` px over the arena's bottom. */
export function tagBelow(
  arena: { width: number; height: number; fontPx: number; parts: FrontParts },
  frontCw: number,
  bottom: number,
): TagBox {
  const { width: w, height: h, parts } = arena;
  const half = widthOf(w, parts, frontCw, arena.fontPx) / 2;
  const y1 = h - bottom;
  return { x0: w / 2 - half, x1: w / 2 + half, y0: y1 - parts.badge, y1 };
}
