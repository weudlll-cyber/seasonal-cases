/**
 * @file   apps/web/src/stage/ownerTag.ts
 * @brief  Where the owner tag stands on a PC and how large its medal is (D131): on the floor beside the case
 *         at the front, the medal a share of the arena's height.
 *
 * Responsibility: pure. One size rule for every PC size (D131, K155): the medal of the tag (./OwnerBadge.tsx,
 *                 ./ownerBadge.css) is `tagMedal`, a share of the measured arena's height; its texts are in
 *                 the kit's fit sizes. ./frontGhost.ts measures it at that size with the longest name.
 *                 Its box ends a gap left of the front case's label and meaning (`tagBeside`), starts no
 *                 nearer the left wall than 3 % of the width (a longer name ends in an ellipsis), and its
 *                 bottom stands at the floor's least room over the arena's bottom. ./rowsShift.ts `tagOf`
 *                 checks it clear of every case, plate and part of the front case and at least as wide as
 *                 its medal and ten characters of a name. Knows no DOM.
 * Depends on:     ./frontBox.js (type)
 */
import type { FrontParts } from './frontBox.js';

/** A box in the arena, px from its top left. */
export interface TagBox {
  readonly x0: number;
  readonly x1: number;
  readonly y0: number;
  readonly y1: number;
}

// The medal's share of the arena's height: 72 px in the template's 1920x950 arena (490 px high, D126, D131).
const MEDAL_SHARE = 0.147;
// The tag starts no nearer the left wall than this share of the width; it ends this far (px) from the front
// case's label and meaning.
const LEFT = 0.03;
const TAG_GAP = 12;

/** The medal's size in px (`--tag-medal`, ./ownerBadge.css): a share of the arena's height, no bound (K155). */
export const tagMedal = (height: number): number => MEDAL_SHARE * height;

/**
 * The tag's box beside the front case: its right end `TAG_GAP` left of the front case's widest part (`lowerX0`,
 * px from the arena's left), as wide as measured but never past 3 % of the width, its bottom `bottom` px over
 * the arena's bottom.
 */
export function tagBeside(
  arena: { width: number; height: number; parts: FrontParts },
  at: { lowerX0: number; bottom: number },
): TagBox {
  const { width: w, height: h, parts } = arena;
  const x1 = at.lowerX0 - TAG_GAP;
  const width = Math.max(0, Math.min(parts.badgeW, x1 - LEFT * w));
  const y1 = h - at.bottom;
  return { x0: x1 - width, x1, y0: y1 - parts.badge, y1 };
}
