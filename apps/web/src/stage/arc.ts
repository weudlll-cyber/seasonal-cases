/**
 * @file   apps/web/src/stage/arc.ts
 * @brief  Where each case sits on the stage: pure layout geometry, in pixels of the arena.
 *
 * Responsibility: lay N cases in rows that spread over the stage's whole height, each row a gentle
 *                 arch, left to right and top row first, so that no case (open lid and name
 *                 included) covers another and none lies under the case at the front or the lower
 *                 third, which keep their places (CONCEPT §7). The fewest rows that hold every case
 *                 are used; when the stage is too low for them the arena grows and scrolls. A
 *                 presentation helper only; it knows nothing of the show's rules.
 * Depends on:     nothing
 */

export interface Spot {
  // The centre of the case's box, in px from the arena's top left.
  readonly x: number;
  readonly y: number;
}

/** A part of the arena that stays free of cases: the case at the front, the lower third. */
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
  // The first block is the case at the front (a whole column where the arena scrolls), the rest
  // are captions.
  readonly blocks: readonly Block[];
}

export interface Layout {
  readonly spots: readonly Spot[];
  // The arena's height: the visible height, or more when the rows need it.
  readonly height: number;
  readonly rows: number;
}

const GAP_X = 10;
const GAP_Y = 6;
// An arch's rise in rows' heights: gentle, so the rows still read as rows.
const SAG = 0.12;
// Rows hold about this many cases at most; few cases still use two rows, so they form an arch.
const PER_ROW = 14;
const MIN_ROWS_FROM = 6;

/** A case's width on the stage before scaling: fewer cases, larger cases. */
export function tokenSize(n: number): number {
  if (n <= 12) return 96;
  if (n <= 24) return 80;
  return n <= 48 ? 64 : 52;
}

interface Segment {
  readonly row: number;
  readonly x0: number;
  readonly x1: number;
  readonly cap: number;
}

/** The runs of x (case centres) one row may use: the width less the blocks its band touches. */
function segmentsOf(row: number, pitchY: number, g: Geometry, height: number): Segment[] {
  const half = g.rowH / 2 + (SAG * g.rowH) / 2;
  const top = (row + 0.5) * pitchY - half;
  const low = (row + 0.5) * pitchY + half;
  const reach = g.tokenW / 2 + GAP_X;
  let runs: [number, number][] = [[g.tokenW / 2, g.width - g.tokenW / 2]];
  for (const b of g.blocks) {
    const y1 = height - b.bottom;
    if (low < y1 - b.height || top > y1) continue;
    runs = runs.flatMap(([a, z]): [number, number][] => {
      const cut: [number, number][] = [];
      if (b.x0 - reach > a) cut.push([a, Math.min(z, b.x0 - reach)]);
      if (b.x1 + reach < z) cut.push([Math.max(a, b.x1 + reach), z]);
      return cut;
    });
  }
  return runs.map(([x0, x1]) => ({
    row,
    x0,
    x1,
    cap: Math.floor((x1 - x0) / (g.tokenW + GAP_X)) + 1,
  }));
}

/** The segments of r rows spread over the stage, and the arena's height they need. */
function rowsOf(r: number, g: Geometry): { segments: Segment[]; height: number; pitch: number } {
  const need = g.rowH * (1 + SAG) + GAP_Y;
  const height = Math.max(g.height, r * need);
  const pitch = height / r;
  // Where the arena scrolls, the case at the front stays at the stage's bottom whatever part of the
  // arena shows, so no row may use its column; the lower third is a brief caption and keeps its
  // place at the arena's foot.
  const scrolls = height > g.height;
  const blocks = scrolls
    ? g.blocks.map((b, i) => (i === 0 ? { ...b, bottom: 0, height } : b))
    : g.blocks;
  const open = { ...g, blocks };
  const segments = Array.from({ length: r }, (_, k) => segmentsOf(k, pitch, open, height)).flat();
  return { segments, height, pitch };
}

/** n shared among the segments in proportion to their room, never more than a segment holds. */
function shares(n: number, segments: readonly Segment[]): number[] {
  const total = segments.reduce((a, s) => a + s.cap, 0);
  const exact = segments.map((s) => (n * s.cap) / total);
  const given = exact.map((e, i) => Math.min(Math.floor(e), segments[i]?.cap ?? 0));
  let left = n - given.reduce((a, b) => a + b, 0);
  const order = exact
    .map((e, i) => ({ i, rest: e - Math.floor(e) }))
    .sort((a, b) => b.rest - a.rest || a.i - b.i);
  for (let pass = 0; left > 0 && pass < n; pass += 1) {
    for (const { i } of order) {
      if (left > 0 && (given[i] ?? 0) < (segments[i]?.cap ?? 0)) {
        given[i] = (given[i] ?? 0) + 1;
        left -= 1;
      }
    }
  }
  return given;
}

/** The spots of every case, in case order: top row first, left to right. */
export function layoutCases(n: number, g: Geometry): Layout {
  const first = Math.max(Math.ceil(n / PER_ROW), n > MIN_ROWS_FROM ? 2 : 1);
  let rows = first;
  let laid = rowsOf(rows, g);
  while (rows < n && laid.segments.reduce((a, s) => a + s.cap, 0) < n) {
    rows += 1;
    laid = rowsOf(rows, g);
  }
  const counts = shares(n, laid.segments);
  const spots: Spot[] = [];
  laid.segments.forEach((s, i) => {
    const m = counts[i] ?? 0;
    const length = s.x1 - s.x0;
    // Evenly across the run, but never further apart than a case and a half, centred in it.
    const step = m > 1 ? Math.min(length / (m - 1), (g.tokenW + GAP_X) * 1.5) : 0;
    const start = s.x0 + (length - step * (m - 1)) / 2;
    for (let c = 0; c < m; c += 1) {
      const x = start + c * step;
      const arch = Math.sin((Math.PI * x) / Math.max(1, g.width));
      spots.push({ x, y: (s.row + 0.5) * laid.pitch - SAG * g.rowH * (arch - 0.5) });
    }
  });
  return { spots, height: laid.height, rows };
}
