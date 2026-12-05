/**
 * @file   apps/web/src/stage/arc.ts
 * @brief  Where each case sits on the stage's half circle: pure layout geometry, in pixels.
 *
 * Responsibility: lay N cases on concentric half ellipses (CONCEPT §7), about 16 to a ring, left to
 *                 right and the outer ring first, each ring holding a share in proportion to its
 *                 length. The rings fill the stage's height and width: the outer one reaches the
 *                 stage's edges, the inner ones step in by the most the boxes allow, and the case
 *                 at the front keeps the hollow at the arc's foot. The fewest rings that keep every
 *                 case's box (number, label and open lid) clear of every other's are used; when no
 *                 ring count fits the stage's height the arena grows and scrolls. A presentation
 *                 helper only; it knows nothing of the show's rules.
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
  // The arena's visible box.
  readonly width: number;
  readonly height: number;
  // The widest case token and the tallest (its picture with the room for the lid, and its name).
  readonly tokenW: number;
  readonly rowH: number;
  // The first block is the case at the front, at the arc's foot.
  readonly blocks: readonly Block[];
}

export interface Layout {
  readonly spots: readonly Spot[];
  // The arena's height: the visible height, or more when the rings need it.
  readonly height: number;
  readonly rings: number;
  // How many cases lie under the case at the front; 0 when the hollow is kept free (the front
  // case's size is chosen on it, ./useArenaLayout.ts).
  readonly hits: number;
}

const PER_RING = 16;
const MAX_RINGS = 4;
// More rings than that only where four cannot keep the boxes apart.
const RING_LIMIT = 8;
// The arc runs from 8 % to 92 % of the half turn, so its ends stay clear of the bottom corners,
// where the lower third appears at the "Owner" step.
const FROM = 0.08;
const SPAN = 0.84;
const GAP_X = 10;
const GAP_Y = 6;
const MARGIN = 8;
// How many inner-ring steps are tried, and how far the arena may grow (in rows' heights).
const STEPS = 14;
const GROWTH = 0.5;
const GROWTH_STEPS = 80;
// The inner ring keeps at least this share of the outer one's size.
const INNER_LEAST = 0.3;

/** A case's width on the stage before scaling: fewer cases, larger cases. */
export function tokenSize(n: number): number {
  if (n <= 12) return 96;
  if (n <= 24) return 80;
  return n <= 48 ? 64 : 52;
}

// The narrowest a case on the half circle gets (px, before the screen's fit scale): the case body
// keeps the kit's 24 px target and its number the text floor; the owner's name is then only a dot
// (./studio.css `is-compact`), so no visible text is smaller than the floor.
export const TOKEN_LEAST = 40;

/**
 * The token size for a stage of a measured box. At least the count's step and larger where the box
 * has room and is high enough (about a third of it goes to the cases), at most 128 px; smaller where
 * many cases need it (each gets a cell of 42 % of the box divided by n), at least `TOKEN_LEAST`. `fit`
 * is the screen's fit scale, which multiplies the size. Depends only on the box, never on the
 * tokens' own size, so measuring it again settles at once.
 */
export function tokenSizeFor(n: number, width: number, height: number, fit = 1): number {
  const base = tokenSize(n);
  const roomy = Math.sqrt((width * height * 0.35) / Math.max(1, n)) / 1.35;
  // A low stage keeps the count's step: its hollow for the front case is tight already; the growth
  // comes in fully from an arena of 700 px (measured, SC-N28).
  const grown = Math.min(1, Math.max(0, (height - 480) / 220));
  const larger = Math.min(128, Math.max(base, base + (roomy - base) * grown));
  const cell = Math.sqrt((width * height * 0.42) / Math.max(1, n)) / 1.5;
  return Math.round(Math.max(TOKEN_LEAST / fit, Math.min(larger, cell / fit)));
}

interface Ring {
  readonly rx: number;
  readonly ry: number;
}

/** The angle of the point u (0 to 1) along the arc, from its left end to its right end. */
const angleAt = (u: number): number => Math.PI * (1 - FROM - u * SPAN);

const SAMPLES = 240;

/**
 * The ring's arc measured in boxes: how many case boxes (w by h) it takes to follow it, where a
 * step counts as much as the box's larger relative move. Where the arc runs steep a case needs a
 * box's height, where it runs flat its width. Entry i is the length up to sample i.
 */
function boxLength(ring: Ring, w: number, h: number): number[] {
  const cumulative: number[] = [0];
  for (let i = 1; i <= SAMPLES; i += 1) {
    const a = angleAt((i - 0.5) / SAMPLES);
    const step = Math.max(
      (ring.rx * Math.abs(Math.sin(a))) / w,
      (ring.ry * Math.abs(Math.cos(a))) / h,
    );
    cumulative.push((cumulative[i - 1] ?? 0) + (step * Math.PI * SPAN) / SAMPLES);
  }
  return cumulative;
}

/** u at which each of `count` points lies, evenly along the arc in boxes. */
function evenAlong(cumulative: readonly number[], count: number): number[] {
  const length = cumulative[SAMPLES] ?? 1;
  const out: number[] = [];
  let at = 1;
  for (let c = 0; c < count; c += 1) {
    const want = ((c + 0.5) / count) * length;
    while (at < SAMPLES && (cumulative[at] ?? 0) < want) at += 1;
    const lo = cumulative[at - 1] ?? 0;
    const hi = cumulative[at] ?? lo + 1;
    out.push((at - 1 + (want - lo) / Math.max(1e-9, hi - lo)) / SAMPLES);
  }
  return out;
}

/** How many cases each ring holds, outer first: in proportion to the ring's length in boxes. */
function sharesOf(n: number, lengths: readonly number[]): number[] {
  const total = lengths.reduce((a, b) => a + b, 0);
  const sizes = lengths.map((l) => Math.round((n * l) / total));
  // Rounding may miss by a case or two; the outer ring takes the difference.
  sizes[0] = (sizes[0] ?? 0) + n - sizes.reduce((a, b) => a + b, 0);
  return sizes;
}

interface Frame {
  readonly g: Geometry;
  readonly height: number;
  readonly blocks: readonly Block[];
}

/** The spots of n cases on rings stepping in by d of the outer one's size each. */
function spotsOf(n: number, k: number, d: number, f: Frame): Spot[] | null {
  const cx = f.g.width / 2;
  const baseY = f.height - MARGIN - f.g.rowH / 2;
  const rx = (f.g.width - f.g.tokenW) / 2;
  const ry = baseY - MARGIN - f.g.rowH / 2;
  const rings = Array.from({ length: k }, (_, r) => ({
    rx: rx * (1 - r * d),
    ry: ry * (1 - r * d),
  }));
  const tables = rings.map((ring) => boxLength(ring, f.g.tokenW + GAP_X, f.g.rowH + GAP_Y));
  const shares = sharesOf(
    n,
    tables.map((c) => c[SAMPLES] ?? 0),
  );
  if (shares.some((s) => s < 1)) return null;
  const spots: Spot[] = [];
  rings.forEach((ring, r) => {
    for (const u of evenAlong(tables[r] ?? [], shares[r] ?? 0)) {
      const a = angleAt(u);
      spots.push({ x: cx + Math.cos(a) * ring.rx, y: baseY - Math.sin(a) * ring.ry });
    }
  });
  return spots;
}

/** How far the nearest two cases are apart, in boxes (1 = just clear, with the gaps). */
function clearance(spots: readonly Spot[], f: Frame): number {
  const w = f.g.tokenW + GAP_X;
  const h = f.g.rowH + GAP_Y;
  let least = Infinity;
  for (let i = 0; i < spots.length; i += 1) {
    const a = spots[i] ?? { x: 0, y: 0 };
    for (let j = i + 1; j < spots.length; j += 1) {
      const b = spots[j] ?? a;
      least = Math.min(least, Math.max(Math.abs(a.x - b.x) / w, Math.abs(a.y - b.y) / h));
    }
  }
  return least;
}

/** How many cases lie under the case at the front (while it is there, the rest is dimmed). */
function hitsOf(spots: readonly Spot[], f: Frame): number {
  return spots.filter((s) =>
    f.blocks.some((b) => {
      const y1 = f.height - b.bottom;
      return (
        s.x + f.g.tokenW / 2 > b.x0 &&
        s.x - f.g.tokenW / 2 < b.x1 &&
        s.y + f.g.rowH / 2 > y1 - b.height &&
        s.y - f.g.rowH / 2 < y1
      );
    }),
  ).length;
}

interface Found {
  readonly spots: Spot[];
  readonly hits: number;
  readonly score: number;
}

/** The roomiest spots on k rings with no two boxes touching, the fewest under the front case. */
function bestOn(n: number, k: number, f: Frame): Found | null {
  const ry = f.height - 2 * MARGIN - f.g.rowH;
  const smallest = k === 1 ? 0 : Math.min((f.g.rowH + GAP_Y) / Math.max(1, ry), 1 / k);
  const largest = k === 1 ? 0 : (1 - INNER_LEAST) / (k - 1);
  let best: Found | null = null;
  for (let s = 0; s < (k === 1 ? 1 : STEPS); s += 1) {
    const d = smallest + ((largest - smallest) * s) / Math.max(1, STEPS - 1);
    const spots = spotsOf(n, k, d, f);
    const score = spots === null ? 0 : clearance(spots, f);
    if (spots === null || score < 1) continue;
    const hits = hitsOf(spots, f);
    if (best === null || hits < best.hits || (hits === best.hits && score > best.score)) {
      best = { spots, hits, score };
    }
  }
  return best;
}

/**
 * The spots of every case, in case order: the outer ring first, left to right. The fewest rings
 * that leave the case at the front its hollow; where none does, the ring count with the fewest
 * cases under it (the arena does not grow for that: the front case dims the rest while it is
 * there). The arena grows only where no ring count keeps the cases themselves apart.
 */
export function layoutCases(n: number, g: Geometry): Layout {
  const first = Math.min(MAX_RINGS, Math.max(1, Math.ceil(n / PER_RING)));
  for (let grow = 0; grow <= GROWTH_STEPS; grow += 1) {
    const height = g.height + grow * GROWTH * g.rowH;
    const frame = { g, height, blocks: g.blocks };
    let best: { found: Found; rings: number } | null = null;
    for (let k = first; k <= Math.min(RING_LIMIT, n) && best?.found.hits !== 0; k += 1) {
      const found = bestOn(n, k, frame);
      if (found !== null && (best === null || found.hits < best.found.hits)) {
        best = { found, rings: k };
      }
    }
    if (best !== null)
      return { spots: best.found.spots, height, rings: best.rings, hits: best.found.hits };
  }
  // Nothing keeps every box apart (a stage far too small): the outer ring's even share, so the
  // cases are at least in order and on the arc.
  const height = g.height + GROWTH_STEPS * GROWTH * g.rowH;
  const frame = { g, height, blocks: g.blocks };
  const spots = spotsOf(n, first, 1 / (2 * first), frame) ?? spotsOf(n, 1, 0, frame) ?? [];
  return { spots, height, rings: first, hits: n };
}
