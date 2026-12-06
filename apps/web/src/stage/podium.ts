/**
 * @file   apps/web/src/stage/podium.ts
 * @brief  The curved podiums the cases stand on where tables cannot hold them (SC-N32, D122).
 *
 * Responsibility: pure geometry. For each ring of a plan one continuous low riser follows the ring's arc
 *                 under its cases: a smooth path through the points where the cases' feet stand, a box's
 *                 half width further at both ends, and the riser's thickness. A case on a podium has no
 *                 leg (`boxOf`'s `podium`), so its picture's floor is the riser's top. Knows nothing of
 *                 how it is drawn (./Podiums.tsx).
 * Depends on:     ./arc.js (types), ./caseBox.js
 */
import type { Layout, Spot } from './arc.js';
import { PICTURE_LESS, type Box } from './caseBox.js';

// The picture's floor is this many widths above its box's end (./case.css), and the riser reaches 0.14
// widths below the picture (the foot of a table, ./caseBox.ts); it starts a little over the floor.
const FLOOR = 0.09;
const FOOT = 0.14;
const OVER = 0.03;

export interface Riser {
  // The SVG path of the riser's centre line, px from the arena's top left.
  readonly path: string;
}

export interface Podiums {
  readonly risers: readonly Riser[];
  // The riser's thickness, px.
  readonly thickness: number;
}

/** The smooth path through the points, a quadratic curve to each middle between two, the ends straight. */
function smooth(points: readonly Spot[]): string {
  const [first, ...rest] = points;
  if (first === undefined) return '';
  if (rest.length === 0) return `M${String(first.x)} ${String(first.y)}`;
  const parts = [`M${String(first.x)} ${String(first.y)}`];
  rest.forEach((p, i) => {
    const prev = points[i];
    if (prev === undefined) return;
    const mid = { x: (prev.x + p.x) / 2, y: (prev.y + p.y) / 2 };
    parts.push(`Q${String(prev.x)} ${String(prev.y)} ${String(mid.x)} ${String(mid.y)}`);
  });
  const last = points[points.length - 1] ?? first;
  parts.push(`L${String(last.x)} ${String(last.y)}`);
  return parts.join('');
}

/** A ring's feet with its ends reaching half a box further along the line of the two outer points. */
function extended(feet: readonly Spot[], half: number): Spot[] {
  const [a, b] = feet;
  const z = feet[feet.length - 1];
  const y = feet[feet.length - 2];
  if (a === undefined || b === undefined || z === undefined || y === undefined) {
    return a === undefined
      ? []
      : [
          { x: a.x - half, y: a.y },
          { x: a.x + half, y: a.y },
        ];
  }
  const reach = (from: Spot, to: Spot): Spot => {
    const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
    return {
      x: to.x + ((to.x - from.x) / length) * half,
      y: to.y + ((to.y - from.y) / length) * half,
    };
  };
  return [reach(b, a), ...feet, reach(y, z)];
}

/**
 * The podiums of a layout: one riser per ring under that ring's cases; null where the layout has no
 * rings (plain rows) or the cases stand on tables.
 */
export function podiumsOf(layout: Layout, box: Box, ratio: number): Podiums | null {
  const sizes = layout.ringSizes;
  if (sizes === undefined || sizes.length === 0) return null;
  const high = ratio - PICTURE_LESS;
  // The riser's top and bottom, px below the box's top (the box's top is the spot's y less half its height).
  const top = box.pictureH - FLOOR * box.picture - OVER * box.picture;
  const bottom = (high + FOOT) * box.picture + 4;
  const centre = (top + bottom) / 2 - box.h / 2;
  let from = 0;
  const risers = sizes.map((count) => {
    const feet = layout.spots.slice(from, from + count).map((s) => ({ x: s.x, y: s.y + centre }));
    from += count;
    return { path: smooth(extended(feet, box.w / 2)) };
  });
  return { risers, thickness: bottom - top };
}
