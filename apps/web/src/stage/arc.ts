/**
 * @file   apps/web/src/stage/arc.ts
 * @brief  Where each case sits on the stage: pure layout geometry, in pixels of the arena.
 *
 * Responsibility: lay N cases in rows that spread edge to edge over the stage's height, each row a
 *                 gentle arch, as many cases in each as the room allows, left to right and top row
 *                 first, so that no case (open lid and name included) covers another and none lies
 *                 under the case at the front, which keeps its place (CONCEPT §7). Rows are as many
 *                 as keep the spacing even across and down; when the stage is too low for the rows
 *                 the cases need, the arena grows and scrolls. A presentation helper only; it knows
 *                 nothing of the show's rules.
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
  // The first block is the case at the front (a whole column where the arena scrolls).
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

// The margin above the top row and below the bottom one.
const MARGIN = 8;

/** The height of one row's box: a case's, and the rise of the arch. */
const boxOf = (g: Geometry): number => g.rowH * (1 + SAG);

/** The arena height r rows need. */
const needOf = (r: number, g: Geometry): number => 2 * MARGIN + r * boxOf(g) + (r - 1) * GAP_Y;

/** The centre of row k of r: the rows spread edge to edge over the height. */
function rowY(k: number, r: number, g: Geometry, height: number): number {
  if (r === 1) return height / 2;
  const pitch = (height - 2 * MARGIN - boxOf(g)) / (r - 1);
  return MARGIN + boxOf(g) / 2 + k * pitch;
}

/** The runs of x (case centres) one row may use: the width less the blocks its band touches. */
function segmentsOf(row: number, y: number, g: Geometry, height: number): Segment[] {
  const half = boxOf(g) / 2;
  const reach = g.tokenW / 2 + GAP_X;
  let runs: [number, number][] = [[g.tokenW / 2, g.width - g.tokenW / 2]];
  for (const b of g.blocks) {
    const y1 = height - b.bottom;
    if (y + half < y1 - b.height || y - half > y1) continue;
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

interface Rows {
  readonly segments: Segment[];
  readonly height: number;
  readonly ys: number[];
}

/** The segments of r rows spread over the stage, and the arena's height they need. */
function rowsOf(r: number, g: Geometry): Rows {
  const height = Math.max(g.height, needOf(r, g));
  // Where the arena scrolls, the case at the front stays at the stage's bottom whatever part of the
  // arena shows, so no row may use its column.
  const blocks =
    height > g.height
      ? g.blocks.map((b, i) => (i === 0 ? { ...b, bottom: 0, height } : b))
      : g.blocks;
  const open = { ...g, blocks };
  const ys = Array.from({ length: r }, (_, k) => rowY(k, r, g, height));
  const segments = ys.flatMap((y, k) => segmentsOf(k, y, open, height));
  return { segments, height, ys };
}

/** Total shared out one by one in turn, none past its cap: as even as the caps allow. */
function evenly(total: number, caps: readonly number[]): number[] {
  const given = caps.map(() => 0);
  let left = total;
  while (left > 0 && given.some((g, i) => g < (caps[i] ?? 0))) {
    caps.forEach((cap, i) => {
      if (left > 0 && (given[i] ?? 0) < cap) {
        given[i] = (given[i] ?? 0) + 1;
        left -= 1;
      }
    });
  }
  return given;
}

/** The spots of every case, in case order: top row first, left to right. */
export function layoutCases(n: number, g: Geometry): Layout {
  const holds = (laid: Rows): boolean => laid.segments.reduce((a, s) => a + s.cap, 0) >= n;
  // The fewest rows that hold every case; fewer cases than that and the rows spread.
  let rows = Math.max(Math.ceil(n / PER_ROW), n > MIN_ROWS_FROM ? 2 : 1);
  while (rows < n && !holds(rowsOf(rows, g))) rows += 1;
  // As many rows as keep the spacing between cases about the same across as down, as long as they
  // fit the stage's height: the rows then fill the stage instead of hugging its edges.
  const even = Math.round(Math.sqrt((n * g.height) / Math.max(1, g.width)));
  const fit = Math.floor((g.height - 2 * MARGIN + GAP_Y) / (boxOf(g) + GAP_Y));
  rows = Math.max(rows, Math.min(even, fit));
  let laid = rowsOf(rows, g);
  while (rows < n && !holds(laid)) {
    rows += 1;
    laid = rowsOf(rows, g);
  }
  const rowCaps = laid.ys.map((_, k) =>
    laid.segments.filter((s) => s.row === k).reduce((a, s) => a + s.cap, 0),
  );
  const perRow = evenly(n, rowCaps);
  const spots: Spot[] = [];
  laid.ys.forEach((y, k) => {
    const segments = laid.segments.filter((s) => s.row === k);
    const counts = evenly(
      perRow[k] ?? 0,
      segments.map((s) => s.cap),
    );
    segments.forEach((s, i) => {
      const m = counts[i] ?? 0;
      const length = s.x1 - s.x0;
      // Evenly across the run, but never further apart than a case and a half, centred in it.
      const step = m > 1 ? Math.min(length / (m - 1), (g.tokenW + GAP_X) * 1.5) : 0;
      const start = s.x0 + (length - step * (m - 1)) / 2;
      for (let c = 0; c < m; c += 1) {
        const x = start + c * step;
        const arch = Math.sin((Math.PI * x) / Math.max(1, g.width));
        spots.push({ x, y: y - SAG * g.rowH * (arch - 0.5) });
      }
    });
  });
  return { spots, height: laid.height, rows };
}
