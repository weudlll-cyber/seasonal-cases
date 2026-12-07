/**
 * @file   apps/web/src/stage/rowsShape.ts
 * @brief  The PC stage of design D5/D6 (D125) at one try: the two rows across the arena, and the stage,
 *         its bench and the screen on the wall solved from the bottom up.
 *
 * Responsibility: pure. The back row holds round(N x 14/30) cases, the front row the rest (`rowCounts`);
 *                 both stand evenly spaced in x along parabolic arcs, the ends lower than the middle.
 *                 `across` checks the widths: neighbours a case and a gap apart, and a plate (ten
 *                 characters, D119) apart, or half a plate where every other plate drops a line; with a
 *                 case at the front the front row moves out to `c` (./rowsPlan.ts `spread`) and keeps
 *                 that. `rowsAt` then stacks the heights: the stage's front edge at the bottom, the front
 *                 row's plates above it, the bench's front face above the front row's feet, the back row's
 *                 feet on the bench's top with their plates clear of the front row's cases and of the case
 *                 at the front (`level` 2 lets its risen artifact stand before them), and over the back
 *                 row the screen on the wall, of a least height (`level` 1 and up let it shrink, and go
 *                 under 16 px). Knows no DOM.
 * Depends on:     ./caseBox.js, ./frontBox.js (type)
 */
import { boxOf, LEG_FULL, PLATE_SLACK, type Box } from './caseBox.js';
import type { FrontShape } from './frontBox.js';

// The back row's share of the cases (D125: 14 of 30).
const BACK_SHARE = 14 / 30;
// Between two boxes, and between a box and the arena's side.
const GAP = 6;
const MARGIN = 8;
const PAD = 4;
// How much lower the ends of a row stand than its middle, as shares of the arena's height; the stage's
// front edge rises towards the sides by `EDGE_LIFT`.
const SAG_BACK = 0.04;
const SAG_FRONT = 0.03;
const EDGE_LIFT = 0.04;
// The back row's feet stand this share of the bench's top depth in front of its back edge.
const FOOT_AT = 0.6;
// Steps along the back row where its clearance over the front row is checked.
const SAMPLES = 24;
// A screen lower than this is not drawn.
export const SCREEN_SHOWN = 16;

/** What the plan needs of the screen, px. */
export interface RowsInput {
  readonly width: number;
  readonly height: number;
  readonly fontPx: number;
  readonly fit: number;
  readonly ratio: number;
  // The widest an owner plate is (ten characters, ./caseBox.ts `widestPlate`).
  readonly plate: number;
  // The front case's widths to try, the widest first, and the parts of the arena each takes.
  readonly fronts: readonly number[];
  readonly frontFor: (front: number) => FrontShape;
}

/** One try: a case size, its tables (a leg, or none), a front width and how much the set gives way. */
export interface Try {
  readonly size: number;
  readonly leg: number;
  readonly bare: boolean;
  readonly front: number;
  // 0: every rule; 1: the screen may shrink; 2: the risen artifact may also stand before the back row;
  // 3: the plates may also be cut shorter than ten characters (one line each), and the front case's
  // label and meaning stand over the front row's middle.
  readonly level: 0 | 1 | 2 | 3;
}

/** The bench along the back: its back edge y = y0 + sag * (x / half)^2 (x from the middle), then `depth`
 * of top surface, then `face` of front face; its front edge ends `halfFront` from the middle. */
interface Bench {
  readonly half: number;
  readonly halfFront: number;
  readonly y0: number;
  readonly sag: number;
  readonly depth: number;
  readonly face: number;
}

/** The set the plan stands on, px from the arena's top left (./StageSet.tsx, ./StudioSet.tsx). */
export interface StageShape {
  readonly width: number;
  readonly height: number;
  // Where the back wall ends and the stage begins (the skirting line), and the screen on the wall.
  readonly wallY: number;
  readonly screenTop: number;
  readonly screenBottom: number;
  readonly bench: Bench;
  // The stage's front edge, y = y0 - lift * (x / (width / 2))^2, and its front face below it.
  readonly edge: { readonly y0: number; readonly lift: number; readonly face: number };
  // The lit spot the front case stands on, in the front's middle.
  readonly spot: { readonly y: number; readonly rx: number; readonly ry: number };
}

/** How many cases stand in the back row and how many in the front row. */
export function rowCounts(n: number): { back: number; front: number } {
  const back = Math.round(n * BACK_SHARE);
  return { back, front: n - back };
}

/** The rows' horizontal measures at one try for `m` planned cases. */
export interface Across {
  readonly box: Box;
  // The width a case takes in its row (its table's, even where it has none).
  readonly w: number;
  // The rows' planned half widths (middle to the outermost case's centre) and spacings; `ds` the front
  // row's spacing moved out (with a case at the front).
  readonly lb: number;
  readonly lf: number;
  readonly db: number;
  readonly df: number;
  readonly ds: number;
  // Where the front row moves out to: clear of the front case's label and meaning with its plates.
  readonly c: number;
}

const spacing = (half: number, count: number): number =>
  count > 1 ? (2 * half) / (count - 1) : Number.POSITIVE_INFINITY;

// A plate drops at most two lines (./caseBox.ts `PLATE_DROP_LINES`): three lines in all.
const LINES_MOST = 3;

/** The plate lines a row needs under it: the fewest at which plates `d` apart never meet. */
const linesFor = (d: number, plate: number): number => Math.max(1, Math.ceil((plate + PAD) / d));

/** The rows' measures, whether or not they fit (`ok`). */
export function measures(input: RowsInput, at: Try, m: number): Across & { ok: boolean } {
  const { width: W, fontPx, fit, ratio, plate } = input;
  const box = boxOf(at.size, fontPx, fit, { leg: at.leg, ratio, bare: at.bare });
  // The width a case takes in its row is its table's, so a stage without tables never has larger cases.
  const w = boxOf(at.size, fontPx, fit, { leg: LEG_FULL, ratio }).w;
  const wide = Math.max(w, plate);
  const lf = Math.max(w, W / 2 - MARGIN - wide / 2);
  // The back row is a little narrower than the front: the bench's ends stand inside the stage's.
  const lb = Math.max(w, lf - 0.015 * W - 0.2 * w);
  const counts = rowCounts(m);
  const db = spacing(lb, counts.back);
  const df = spacing(lf, counts.front);
  const lower = input.frontFor(at.front).lower;
  const need = w + GAP;
  // Clear of the label and the meaning with its plates; at level 3 only as far as keeps the cases apart.
  const clear = Math.min(lf, (lower.x1 - lower.x0) / 2 + wide / 2 + GAP);
  const c = at.level >= 3 ? Math.min(clear, lf * (1 - need / df)) : clear;
  const ds = df * ((lf - c) / lf);
  // A row's neighbours are a plate apart, or less where plates drop a line or two (`linesFor`).
  const plates = (d: number): boolean => at.level >= 3 || linesFor(d, plate) <= LINES_MOST;
  const ok =
    W / 2 - MARGIN - wide / 2 >= w &&
    db >= need &&
    df >= need &&
    plates(db) &&
    plates(df) &&
    (counts.front < 2 || (c < lf && ds >= need && plates(ds)));
  return { box, w, lb, lf, db, df, ds, c, ok };
}

/** The rows at one try, solved from the bottom up. */
export interface Rows {
  readonly shape: StageShape;
  // The y of a back or front case's foot at x (from the middle).
  readonly backFoot: (x: number) => number;
  readonly frontFoot: (x: number) => number;
  readonly ok: boolean;
}

export function rowsAt(input: RowsInput, at: Try, a: Across): Rows {
  const { width: W, height: H, plate } = input;
  const { box, w, lb, lf } = a;
  // The plate lines under a row (./plates.ts drops a plate that would meet its neighbour's).
  const below = (d: number): number => {
    const lines = at.level >= 3 ? 1 : linesFor(d, plate);
    return lines * box.plate + (lines - 1) * PLATE_SLACK + PAD;
  };
  const face = Math.min(22, Math.max(8, Math.round(0.035 * H)));
  const edge = { y0: H - face - 2, lift: EDGE_LIFT * H, face };
  const edgeAt = (x: number): number => edge.y0 - edge.lift * (x / (W / 2)) ** 2;
  // The front row as low as its end's plates allow over the front edge.
  const sagF = SAG_FRONT * H;
  const ff0 = edgeAt(lf) - sagF - below(a.ds);
  const frontFoot = (x: number): number => ff0 + sagF * (Math.min(Math.abs(x), lf) / lf) ** 2;
  const frontTop = (x: number): number => frontFoot(x) - box.stand - box.rise;
  const depth = Math.max(0.05 * H, 0.25 * box.picture);
  const benchFace = Math.max(6, 0.035 * H);
  const half = Math.min(W / 2 - MARGIN, lb + 0.5 * w + 0.01 * W);
  const sagB = SAG_BACK * H;
  const bend = (x: number): number => sagB * (Math.min(Math.abs(x), half) / half) ** 2;
  // From the bench's back edge down to the back row's lowest plate and a gap.
  const reach = FOOT_AT * depth + below(a.db) + GAP;
  // The highest the bench's back edge may stand in the middle (y0), the least of these:
  const bounds: number[] = [];
  // the front row's feet stand on the lower level below the bench's front face;
  for (const x of [0, Math.min(lf, half)]) {
    bounds.push(frontFoot(x) - PAD - depth - benchFace - bend(x));
  }
  // the back row's plates stay above the front row's cases near by (an opened lid included);
  const near = Math.max(w, plate) / 2 + box.picture / 2;
  for (let i = 0; i <= SAMPLES; i += 1) {
    const xb = (lb * i) / SAMPLES;
    bounds.push(frontTop(Math.max(0, xb - near)) - reach - bend(xb));
  }
  // and above the case at the front with its risen artifact, unless the stage is too low for it.
  const front = input.frontFor(at.front);
  if (at.level < 2) {
    const upperTop = H - front.upper.bottom - front.upper.height;
    const xb = Math.min(lb, (front.upper.x1 - front.upper.x0) / 2 + Math.max(w, plate) / 2);
    bounds.push(upperTop - reach - bend(xb));
  }
  const y0 = Math.min(...bounds);
  const backFoot = (x: number): number => y0 + FOOT_AT * depth + bend(x);
  const backTop = backFoot(0) - box.stand - box.rise;
  const screenTop = Math.max(22, 0.05 * H);
  const room = Math.min(y0 - 1 - Math.max(4, 0.02 * H), backTop - GAP) - screenTop;
  const shape: StageShape = {
    width: W,
    height: H,
    wallY: y0 - 1,
    screenTop,
    screenBottom: screenTop + (room >= SCREEN_SHOWN ? room : 0),
    bench: { half, halfFront: half - 0.012 * W, y0, sag: sagB, depth, face: benchFace },
    edge,
    spot: { y: front.foot, rx: Math.max(at.front * 0.75, 40), ry: Math.max(at.front * 0.1, 8) },
  };
  const ok = (at.level >= 1 || room >= Math.max(24, 0.08 * H)) && backTop >= 0;
  return { shape, backFoot, frontFoot, ok };
}
