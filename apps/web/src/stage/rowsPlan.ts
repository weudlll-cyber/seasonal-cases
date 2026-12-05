/**
 * @file   apps/web/src/stage/rowsPlan.ts
 * @brief  The stage's plan for the two row concepts: "steps" (lit risers in a gentle curve) and
 *         "desk" (one long studio desk), SC-N31 piece 7, D120.
 *
 * Responsibility: pure and monotone, like ./stagePlan.ts. The cases stand in rows from the back of the
 *                 arena (the top) to the front; a row's cells are as wide as a case plus a gap and as
 *                 high as its picture, one plate line and the step's or desk's lip. The size is the
 *                 largest at which `sizeFor` cases (at least 30, D120) fit in the arena's rows, so it
 *                 depends on the arena's box and the count's floor alone. While a case is selected the
 *                 cells under its block are gone: the others stand clear of it, at a smaller size where
 *                 they must (the widest front that keeps four fifths of the size, as ./stagePlan.ts).
 *                 Idle, the cases stand in a band of rows in the middle of the arena, evenly spread;
 *                 held, in the top rows. Steps stagger their rows and curve them a little; a desk has
 *                 at most three rows and straight lines. Returns each case's spot, its box (for the
 *                 plates, ./plates.ts) and the rows' foot lines for the art (./LookArt.tsx).
 * Depends on:     ./arc.js (types), ./stagePlan.js
 */
import { NO_BLOCK, type Block, type Layout, type Spot } from './arc.js';
import { PICTURE_INSET, PICTURE_LESS, type Box } from './caseBox.js';
import { TOKEN_LEAST, TOKEN_MOST } from './stagePlan.js';

export type RowsLook = 'steps' | 'desk';

/** What the plan needs of the screen. */
export interface RowsInput {
  // The arena's box, px, less its scrollbar; the root font, the fit scale, the picture's ratio.
  readonly width: number;
  readonly height: number;
  readonly fontPx: number;
  readonly fit: number;
  readonly ratio: number;
  readonly look: RowsLook;
  // The widths of the front case to try, the widest first (the last is its least), and its block.
  readonly fronts: readonly number[];
  readonly blockFor: (front: number) => Block;
}

/** One row of the art: its foot line (where its cases stand) at the arena's middle, and its curve. */
export interface RowBand {
  readonly y: number;
  // How far the row's ends hang below its middle, px (steps only), and the height of the riser's or
  // the desk's front face under the foot line.
  readonly curve: number;
  readonly face: number;
}

export interface RowsPlan {
  readonly size: number;
  readonly front: number;
  readonly layout: Layout;
  readonly box: Box;
  readonly rows: readonly RowBand[];
}

const GAP_X = 6;
const MAX_ROWS = { steps: 6, desk: 3 } as const;
// The step's or desk's lip under a row's plates, px.
const LIP = { steps: 8, desk: 10 } as const;
// A step row's ends hang this share of a cell's height below its middle.
const CURVE = 0.1;
// The cases keep this share of the size they would have beside the narrowest front case.
const KEEP = 0.8;
const FLOOR = 0.09;
const MARGIN = 4;

/** The box one case takes at stand width `size` in these rows. */
export function rowBox(size: number, input: RowsInput): Box {
  const picture = Math.max(0, size - PICTURE_INSET);
  const body = Math.max(14, input.fontPx * input.fit);
  const plate = Math.ceil(body * 1.4) + 2;
  // The picture is `ratio - 0.12` widths high with the lid's room as the token has it (./case.css).
  const stand = (input.ratio - PICTURE_LESS) * picture + 4;
  return {
    w: size + GAP_X,
    h: stand + plate + 2 + LIP[input.look],
    picture,
    pictureH: (input.ratio - PICTURE_LESS) * picture + 2,
    stand,
    plate,
  };
}

interface Row {
  readonly top: number;
  // The free stretches of the row, left to right, each [from, to].
  readonly spans: readonly (readonly [number, number])[];
}

/** The rows at `size`: from the top, each cell-high, with what the block leaves of each. */
function rowsOf(size: number, input: RowsInput, block: Block): { rows: Row[]; box: Box } {
  const box = rowBox(size, input);
  const curve = input.look === 'steps' ? CURVE * box.h : 0;
  const count = Math.max(
    0,
    Math.min(MAX_ROWS[input.look], Math.floor((input.height - curve) / box.h)),
  );
  const front = {
    y0: input.height - block.bottom - block.height - MARGIN,
    y1: input.height - block.bottom + MARGIN,
  };
  const rows: Row[] = [];
  for (let r = 0; r < count; r += 1) {
    const top = r * box.h;
    const hit = block.height > 0 && top + box.h > front.y0 && top < front.y1;
    const spans: [number, number][] = hit
      ? [
          [0, Math.max(0, block.x0 - MARGIN)],
          [Math.min(input.width, block.x1 + MARGIN), input.width],
        ]
      : [[0, input.width]];
    rows.push({ top, spans: spans.filter(([a, b]) => b - a >= box.w) });
  }
  return { rows, box };
}

const cellsIn = (row: Row, w: number): number =>
  row.spans.reduce((sum, [a, b]) => sum + Math.floor((b - a) / w), 0);

/** How many cases fit at `size` beside this block. */
function capacity(size: number, input: RowsInput, block: Block): number {
  const { rows, box } = rowsOf(size, input, block);
  return rows.reduce((sum, row) => sum + cellsIn(row, box.w), 0);
}

/** The largest size at which `n` cases fit beside the block, or null. Capacity never grows with size. */
function largestSize(input: RowsInput, block: Block, n: number): number | null {
  let low = TOKEN_LEAST;
  let high = TOKEN_MOST;
  if (capacity(low, input, block) < n) return null;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (capacity(mid, input, block) >= n) low = mid;
    else high = mid - 1;
  }
  return low;
}

/** The counts to put in each of `rows` (in order) for `n` cases: even, never over a row's room. */
function counts(rows: readonly Row[], w: number, n: number): number[] {
  const out = rows.map(() => 0);
  const order = rows
    .map((_, i) => i)
    .sort((a, b) => cellsIn(rows[a] as Row, w) - cellsIn(rows[b] as Row, w));
  let left = n;
  order.forEach((i, k) => {
    const take = Math.min(cellsIn(rows[i] as Row, w), Math.ceil(left / (order.length - k)));
    out[i] = take;
    left -= take;
  });
  return out;
}

/** The rows the cases stand in: a centred band while nothing is selected, else the top rows that hold them. */
function chosen(rows: readonly Row[], w: number, n: number, held: boolean): Row[] {
  let used = 0;
  let room = 0;
  while (used < rows.length && room < n) {
    room += cellsIn(rows[used] as Row, w);
    used += 1;
  }
  const start = held ? 0 : Math.floor((rows.length - used) / 2);
  return rows.slice(start, start + used);
}

/** Spots for `n` cases in the chosen rows, each row's group evenly spread in its spans. */
function spotsIn(plan: {
  rows: readonly Row[];
  box: Box;
  input: RowsInput;
  n: number;
  held: boolean;
}) {
  const { box, input, n, held } = plan;
  const rows = chosen(plan.rows, box.w, n, held);
  const amounts = counts(rows, box.w, n);
  const spots: Spot[] = [];
  const bands: RowBand[] = [];
  const curve = input.look === 'steps' ? CURVE * box.h : 0;
  const slack = held ? 0 : box.w / 4;
  rows.forEach((row, r) => {
    const here = amounts[r] ?? 0;
    const foot = row.top + 2 + (input.ratio - PICTURE_LESS - FLOOR) * box.picture;
    bands.push({ y: foot, curve, face: FLOOR * box.picture + LIP[input.look] });
    let left = here;
    row.spans.forEach(([a, b], s) => {
      const room = Math.floor((b - a) / box.w);
      const k =
        s === row.spans.length - 1
          ? left
          : Math.min(left, Math.round((here * room) / Math.max(1, cellsIn(row, box.w))));
      const gap = (b - a) / Math.max(1, k);
      // Steps stagger their rows a little while there is room to spare.
      const shift = gap >= 1.5 * box.w ? (r % 2 === 0 ? -slack : slack) : 0;
      for (let c = 0; c < k; c += 1) {
        const x = a + gap * (c + 0.5) + shift;
        const lift = curve * (2 * (x / input.width) - 1) ** 2;
        spots.push({ x, y: row.top + box.h / 2 + lift });
      }
      left -= k;
    });
  });
  return { spots, bands };
}

/** The front width and size for the cases beside a selected case: the widest front that keeps their size. */
function pickFront(input: RowsInput, sizeFor: number): { front: number; size: number } | null {
  const least = input.fronts[input.fronts.length - 1];
  const best = least === undefined ? null : largestSize(input, input.blockFor(least), sizeFor);
  if (best === null) return null;
  const target = Math.max(TOKEN_LEAST, Math.ceil(best * KEEP));
  for (const front of input.fronts) {
    const size = largestSize(input, input.blockFor(front), sizeFor);
    if (size !== null && size >= target) return { front, size };
  }
  return null;
}

/**
 * The plan for `n` cases in rows. `sizeFor` is the count the size is planned for (at least 30, D120);
 * `held` is the plan beside the selected case's block, else the plan over the whole arena.
 */
export function planRows(input: RowsInput, n: number, sizeFor: number, held: boolean): RowsPlan {
  const least = input.fronts[input.fronts.length - 1] ?? 0;
  const pick = held
    ? pickFront(input, sizeFor)
    : { front: least, size: largestSize(input, NO_BLOCK, sizeFor) };
  const size = pick?.size ?? TOKEN_LEAST;
  const front = pick?.front ?? least;
  const block = held ? input.blockFor(front) : NO_BLOCK;
  const { rows, box } = rowsOf(size, input, block);
  const placed = spotsIn({ rows, box, input, n, held });
  return {
    size,
    front,
    box,
    rows: placed.bands,
    layout: { spots: placed.spots, height: input.height, rings: placed.bands.length },
  };
}
