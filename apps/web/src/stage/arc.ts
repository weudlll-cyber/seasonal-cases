/**
 * @file   apps/web/src/stage/arc.ts
 * @brief  Where each case sits on the stage's half circle: pure layout geometry, in pixels.
 *
 * Responsibility: concentric half ellipses (CONCEPT §7), the outer ring first, left to right. For one
 *                 size of the case's box a ring count k and a step d between the rings give a set of
 *                 slots: along every ring as many boxes as its length holds (one box apart at the
 *                 least, gaps included), minus those the case at the front covers, and only where no
 *                 two boxes of any rings touch. The capacity of a size is the most slots any k and d
 *                 give; it depends on the size, never on how many cases a show has, which is what
 *                 makes the layout monotone (SC-N29): where n cases fit, n - 1 fit at the same size.
 *                 The points of a ring run from one end of its arc to the other, both ends included, so
 *                 the arc's feet stand on the arena's floor (D119); `from` is how far from each foot
 *                 the arc starts (`ARC_FROM`, or less while no case is at the front and no lower third
 *                 shows). `placeCases` then takes n of the slots of the fewest rings that hold n, in
 *                 proportion to each ring's slots and evenly along each. A presentation helper
 *                 only; it knows nothing of the show's rules.
 * Depends on:     nothing
 */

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
}

/** One ring count's best slots: `rings[r]` are ring r's slots, left to right. */
export interface Config {
  readonly rings: readonly (readonly Spot[])[];
  readonly count: number;
}

const MAX_RINGS = 5;
// The arc runs from 8 % to 92 % of the half turn, so its ends stay clear of the bottom corners,
// where the lower third appears at the "Owner" step.
export const ARC_FROM = 0.08;
export const GAP_X = 6;
export const GAP_Y = 4;
const MARGIN = 8;
// How many steps between the rings are tried.
const STEPS = 6;
// The inner ring keeps at least this share of the outer one's size.
const INNER_LEAST = 0.3;
const SAMPLES = 120;

interface Ring {
  readonly rx: number;
  readonly ry: number;
}

/** The angle of the point u (0 to 1) along the arc, from its left end to its right end. */
const angleAt = (u: number, from: number): number => Math.PI * (1 - from - u * (1 - 2 * from));

/**
 * The ring's arc measured in boxes: how many case boxes (w by h) it takes to follow it, where a
 * step counts as much as the box's larger relative move. Where the arc runs steep a case needs a
 * box's height, where it runs flat its width. Entry i is the length up to sample i.
 */
function boxLength(ring: Ring, w: number, h: number, from: number): number[] {
  const cumulative: number[] = [0];
  for (let i = 1; i <= SAMPLES; i += 1) {
    const a = angleAt((i - 0.5) / SAMPLES, from);
    const step = Math.max(
      (ring.rx * Math.abs(Math.sin(a))) / w,
      (ring.ry * Math.abs(Math.cos(a))) / h,
    );
    cumulative.push((cumulative[i - 1] ?? 0) + (step * Math.PI * (1 - 2 * from)) / SAMPLES);
  }
  return cumulative;
}

/** u at which each of `count` points lies, evenly along the arc in boxes, the arc's ends included. */
function evenAlong(cumulative: readonly number[], count: number): number[] {
  const length = cumulative[SAMPLES] ?? 1;
  const out: number[] = [];
  let at = 1;
  for (let c = 0; c < count; c += 1) {
    // From the first end to the other, both ends included (one point stands in the middle).
    const want = count === 1 ? length / 2 : (c / (count - 1)) * length;
    while (at < SAMPLES && (cumulative[at] ?? 0) < want) at += 1;
    const lo = cumulative[at - 1] ?? 0;
    const hi = cumulative[at] ?? lo + 1;
    out.push((at - 1 + (want - lo) / Math.max(1e-9, hi - lo)) / SAMPLES);
  }
  return out;
}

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

/** Whether every two boxes are clear of each other, gaps included (compared by cells of one box). */
function allClear(spots: readonly Spot[], g: Geometry): boolean {
  const w = g.tokenW + GAP_X;
  const h = g.rowH + GAP_Y;
  const cells = new Map<string, Spot[]>();
  for (const a of spots) {
    const cx = Math.floor(a.x / w);
    const cy = Math.floor(a.y / h);
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        for (const b of cells.get(`${String(cx + dx)}:${String(cy + dy)}`) ?? []) {
          if (Math.abs(a.x - b.x) < w - 1e-6 && Math.abs(a.y - b.y) < h - 1e-6) return false;
        }
      }
    }
    const key = `${String(cx)}:${String(cy)}`;
    cells.set(key, [...(cells.get(key) ?? []), a]);
  }
  return true;
}

/** The slots of k rings stepping in by d of the outer one's size each, or null where two boxes touch. */
function slotsOf(k: number, d: number, g: Geometry, height: number): Spot[][] | null {
  const cx = g.width / 2;
  const baseY = height - MARGIN - g.rowH / 2;
  const rx = (g.width - g.tokenW) / 2;
  const ry = baseY - MARGIN - g.rowH / 2;
  const rings: Spot[][] = [];
  for (let r = 0; r < k; r += 1) {
    const ring = { rx: rx * (1 - r * d), ry: ry * (1 - r * d) };
    const cumulative = boxLength(ring, g.tokenW + GAP_X, g.rowH + GAP_Y, g.from);
    const spots = clearAlong(
      cumulative,
      Math.floor(cumulative[SAMPLES] ?? 0),
      (u) => {
        const a = angleAt(u, g.from);
        return { x: cx + Math.cos(a) * ring.rx, y: baseY - Math.sin(a) * ring.ry };
      },
      g,
    );
    rings.push(spots.filter((s) => !underFront(s, g, height)));
  }
  return allClear(rings.flat(), g) ? rings : null;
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

/** The best slots on k rings over the steps between them: the most of them, the widest step on a tie. */
function bestOn(k: number, g: Geometry, height: number): Config | null {
  const ry = height - 2 * MARGIN - g.rowH;
  const smallest = k === 1 ? 0 : Math.min((g.rowH + GAP_Y) / Math.max(1, ry), 1 / k);
  const largest = k === 1 ? 0 : (1 - INNER_LEAST) / (k - 1);
  let best: Config | null = null;
  for (let s = 0; s < (k === 1 ? 1 : STEPS); s += 1) {
    const d = smallest + ((largest - smallest) * s) / Math.max(1, STEPS - 1);
    const rings = slotsOf(k, d, g, height);
    const count = rings === null ? 0 : rings.reduce((a, r) => a + r.length, 0);
    if (rings !== null && count > 0 && (best === null || count >= best.count)) {
      best = { rings, count };
    }
  }
  return best;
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

/**
 * n cases on the slots of the fewest rings that hold n: outer ring first, left to right, evenly
 * along each ring. Null where no ring count holds n.
 */
export function placeCases(n: number, configs: readonly (Config | null)[]): Spot[] | null {
  const config = configs.find((c) => c !== null && c.count >= n) ?? null;
  if (config === null) return null;
  const shares = sharesOf(
    n,
    config.rings.map((r) => r.length),
  );
  return config.rings.flatMap((ring, r) => {
    const take = shares[r] ?? 0;
    return Array.from({ length: take }, (_, c) => {
      const slot = ring[Math.floor(((c + 0.5) * ring.length) / take)];
      return slot ?? { x: 0, y: 0 };
    });
  });
}
