/**
 * @file   apps/web/src/stage/arc.ts
 * @brief  Where each case sits on the stage's half circle: pure layout geometry, in pixels.
 *
 * Responsibility: concentric rings (CONCEPT §7; ./ring.ts: half ellipses, boxier on a low wide stage), up
 *                 to three, the outer ring first, left to right. For one size of the case's box a ring
 *                 count k and the steps across and up between the rings give a set of slots: along every
 *                 ring as many boxes as its length holds (one box apart at the least, gaps included),
 *                 minus those the case at the front covers and those of an inner ring that touch an
 *                 outer ring's. The capacity of a size is the most slots any k and steps give; it
 *                 depends on the size, never on how many cases a show has, which is what makes the layout
 *                 monotone (SC-N29): where n cases fit, n - 1 fit at the same size. The points of a ring
 *                 run from one end of its arc to the other, both ends included, so the arc's feet stand
 *                 on the arena's floor (D119); `from` is how far from each foot the arc starts
 *                 (`ARC_FROM`, or less while no case is at the front and no lower third shows). The top
 *                 ring keeps `rise` px of headroom for an opened case's lid (SC-N32). `placeCases` then
 *                 takes n of the slots of the fewest rings that hold n, in proportion to each ring's
 *                 slots and evenly along each; `ringSizes` says how many each ring took (the podiums
 *                 follow them, ./podium.ts). A presentation helper only; it knows nothing of the show's
 *                 rules.
 * Depends on:     ./ring.js
 */

import { angleAt, boxLength, evenAlong, exponentOf, onRing, SAMPLES } from './ring.js';

export interface Spot {
  // The centre of the case's box, in px from the arena's top left.
  readonly x: number;
  readonly y: number;
}

/** A part of the arena that stays free of cases: the one the case at the front takes. */
export interface Block {
  readonly x0: number;
  readonly x1: number;
  // The block's lower edge, in px above the arena's bottom, and its height.
  readonly bottom: number;
  readonly height: number;
}

/** What the layout needs of the screen, all in px. */
export interface Geometry {
  // The arena's box.
  readonly width: number;
  readonly height: number;
  // One case's box: the widest part (its table) and the whole height (picture, table, name).
  readonly tokenW: number;
  readonly rowH: number;
  // The room over the top ring for an opened case's lid (px, 0 unless given): the arc starts this far down.
  readonly rise?: number;
  // The case at the front, at the arc's foot.
  readonly block: Block;
  // Where the arc starts and ends, as a share of the half turn from each foot (`ARC_FROM`).
  readonly from: number;
}

export interface Layout {
  readonly spots: readonly Spot[];
  // The arena's height: the visible height, or more where no layout fits it (the area scrolls).
  readonly height: number;
  readonly rings: number;
  // How many of the cases each ring takes, outer ring first: what the podiums follow (D122); absent in plain rows.
  readonly ringSizes?: readonly number[];
}

/** One ring count's best slots: `rings[r]` are ring r's slots, left to right. */
export interface Config {
  readonly rings: readonly (readonly Spot[])[];
  readonly count: number;
}

// Up to three rings (SC-N32, D122): more would leave each too short to read as a ring.
const MAX_RINGS = 3;
// The arc runs from 8 % to 92 % of the half turn, so its ends stay clear of the bottom corners,
// where the lower third appears at the "Owner" step.
export const ARC_FROM = 0.08;
export const GAP_X = 6;
export const GAP_Y = 2;
const MARGIN = 6;
// How many steps between the rings are tried.
const STEPS = 4;
/** No case at the front: nothing is kept free (the plan while no case is selected, D119). */
export const NO_BLOCK: Block = { x0: 0, x1: 0, bottom: 0, height: 0 };

/** Whether the case's box at s lies in the part the case at the front takes. */
function underFront(s: Spot, g: Geometry, height: number): boolean {
  const b = g.block;
  if (b.height <= 0) return false;
  const y1 = height - b.bottom;
  return (
    s.x + g.tokenW / 2 > b.x0 &&
    s.x - g.tokenW / 2 < b.x1 &&
    s.y + g.rowH / 2 > y1 - b.height &&
    s.y - g.rowH / 2 < y1
  );
}

/**
 * The rings without the slots of an inner ring that touch a slot of the rings outside it (gaps included):
 * the outer rings keep every slot, so a ring that runs close to another gives up only where they meet.
 */
function dropTouching(rings: readonly (readonly Spot[])[], g: Geometry): Spot[][] {
  const w = g.tokenW + GAP_X;
  const h = g.rowH + GAP_Y;
  const kept: Spot[] = [];
  return rings.map((ring) => {
    const clear = ring.filter(
      (a) => !kept.some((b) => Math.abs(a.x - b.x) < w - 1e-6 && Math.abs(a.y - b.y) < h - 1e-6),
    );
    kept.push(...clear);
    return clear;
  });
}

/** How far each ring lies inside the one outside it: across (the half width) and up (the half height), px. */
interface Step {
  readonly dx: number;
  readonly dy: number;
}

/** The slots of k rings, each stepping in by `step` from the one outside it; null where a ring would be empty of room. */
function slotsOf(k: number, step: Step, g: Geometry, height: number): Spot[][] | null {
  const cx = g.width / 2;
  const baseY = height - MARGIN - g.rowH / 2;
  const rx = (g.width - g.tokenW) / 2;
  const ry = baseY - MARGIN - (g.rise ?? 0) - g.rowH / 2;
  // The lower the stage is against its width, the boxier the rings: more cases stand on the flat part.
  const e = exponentOf(ry / rx);
  const rings: Spot[][] = [];
  for (let r = 0; r < k; r += 1) {
    const ring = { rx: rx - r * step.dx, ry: ry - r * step.dy, e };
    if (ring.rx <= 0 || ring.ry < 0) return null;
    const cumulative = boxLength(ring, g.tokenW + GAP_X, g.rowH + GAP_Y, g.from);
    const spots = clearAlong(
      cumulative,
      Math.floor(cumulative[SAMPLES] ?? 0),
      (u) => {
        const p = onRing(ring, angleAt(u, g.from));
        return { x: cx + p.x, y: baseY - p.y };
      },
      g,
    );
    rings.push(spots.filter((s) => !underFront(s, g, height)));
  }
  return dropTouching(rings, g);
}

/**
 * Up to m points evenly along a ring, the most that keep neighbours a box apart: the arc's length is
 * measured along the curve, so on a bend the straight distance of two neighbours is a little shorter.
 */
function clearAlong(
  cumulative: readonly number[],
  m: number,
  at: (u: number) => Spot,
  g: Geometry,
): Spot[] {
  for (let count = m; count > 0; count -= 1) {
    const spots = evenAlong(cumulative, count).map(at);
    const apart = spots.every((s, i) => {
      const next = spots[i + 1];
      return (
        next === undefined ||
        Math.abs(s.x - next.x) >= g.tokenW + GAP_X - 1e-6 ||
        Math.abs(s.y - next.y) >= g.rowH + GAP_Y - 1e-6
      );
    });
    if (apart) return spots;
  }
  return [];
}

/** The i-th of STEPS values from lo to hi, the last one hi. */
const between = (lo: number, hi: number, i: number): number =>
  lo + ((hi - lo) * i) / Math.max(1, STEPS - 1);

/**
 * The best slots on k rings over the steps between them: the most of them, the widest steps on a tie. A
 * ring steps in by at least one box across and one up (the rings never meet), at most to the arena's
 * middle (across) or its floor (up); across and up are searched apart, so an inner ring may be nearly as
 * wide as the outer one where the rings are only a box apart (SC-N32).
 */
function bestOn(k: number, g: Geometry, height: number): Config | null {
  const rx = (g.width - g.tokenW) / 2;
  const ry = height - 2 * MARGIN - (g.rise ?? 0) - g.rowH;
  const none = { dx: 0, dy: 0 };
  const lo = { dx: g.tokenW + GAP_X, dy: g.rowH + GAP_Y };
  const hi = {
    dx: Math.max(lo.dx, (rx * 0.7) / Math.max(1, k - 1)),
    dy: Math.max(lo.dy, ry / Math.max(1, k - 1)),
  };
  let best: Config | null = null;
  const tries = k === 1 ? [none] : steps(lo, hi);
  for (const step of tries) {
    const rings = slotsOf(k, step, g, height);
    const count = rings === null ? 0 : rings.reduce((a, r) => a + r.length, 0);
    if (rings !== null && count > 0 && (best === null || count >= best.count)) {
      best = { rings, count };
    }
  }
  return best;
}

/** Every pair of steps across and up from `lo` to `hi`, the widest last. */
function steps(lo: Step, hi: Step): Step[] {
  const out: Step[] = [];
  for (let i = 0; i < STEPS; i += 1) {
    for (let j = 0; j < STEPS; j += 1) {
      out.push({ dx: between(lo.dx, hi.dx, i), dy: between(lo.dy, hi.dy, j) });
    }
  }
  return out;
}

/** The best slots for every ring count that has any, index k - 1 for k rings (null: none). */
export function configsOf(g: Geometry, height = g.height): (Config | null)[] {
  return Array.from({ length: MAX_RINGS }, (_, i) => bestOn(i + 1, g, height));
}

/** The most cases the size holds: the largest count of any ring count's slots. */
export function capacityOf(configs: readonly (Config | null)[]): number {
  return Math.max(0, ...configs.map((c) => c?.count ?? 0));
}

/** How many of n cases each ring takes: in proportion to its slots, never more than it has. */
function sharesOf(n: number, slots: readonly number[]): number[] {
  const total = slots.reduce((a, b) => a + b, 0);
  const take = slots.map((s) => Math.min(s, Math.floor((n * s) / total)));
  let left = n - take.reduce((a, b) => a + b, 0);
  // The cases the rounding left go to the rings with room, the outer one first.
  for (let r = 0; left > 0; r = (r + 1) % slots.length) {
    if ((take[r] ?? 0) < (slots[r] ?? 0)) {
      take[r] = (take[r] ?? 0) + 1;
      left -= 1;
    }
  }
  return take;
}

/** The fewest rings' slots that hold n cases, or null where no ring count does. */
function configFor(n: number, configs: readonly (Config | null)[]): Config | null {
  return configs.find((c) => c !== null && c.count >= n) ?? null;
}

/** How many of n cases each ring of the fewest rings that hold n takes, outer ring first; null where none holds n. */
export function ringSizes(n: number, configs: readonly (Config | null)[]): number[] | null {
  const config = configFor(n, configs);
  return config === null
    ? null
    : sharesOf(
        n,
        config.rings.map((r) => r.length),
      );
}

/**
 * n cases on the slots of the fewest rings that hold n: outer ring first, left to right, evenly
 * along each ring. Null where no ring count holds n.
 */
export function placeCases(n: number, configs: readonly (Config | null)[]): Spot[] | null {
  const config = configFor(n, configs);
  const shares = ringSizes(n, configs);
  if (config === null || shares === null) return null;
  return config.rings.flatMap((ring, r) => {
    const take = shares[r] ?? 0;
    return Array.from({ length: take }, (_, c) => {
      const slot = ring[Math.floor(((c + 0.5) * ring.length) / take)];
      return slot ?? { x: 0, y: 0 };
    });
  });
}
