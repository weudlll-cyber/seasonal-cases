/**
 * @file   apps/web/src/stage/rowsShape.ts
 * @brief  The PC stage of design F (D126) as fractions of the arena: the wall with its screen, the bench
 *         with the back row, the lower level with the front row, its lit front edge.
 *
 * Responsibility: pure. One composition for every PC size, scaled to the arena's box (W x H), never given
 *                 up to make room (D129): the screen on the wall from 0.045 H down to at least 0.26 H and at
 *                 most 0.30 H, never covered by a case; the bench's back edge at 0.415 H, the back row's feet
 *                 on its top at 0.44 H, the front row's feet on the lower level at 0.64 H, the lower level's
 *                 lit front edge at 0.90 H; each row and the bench bend down by `SAG` H at their ends. A row
 *                 stands at most `LINE_PLAY` H off its line (./rowsPlan.ts picks how far), the bench with
 *                 the back row. The back row holds round(N x 14/30) cases across 0.84 of the width, the
 *                 front row the rest across 0.90, each less where an owner plate under its outermost case
 *                 would leave the arena (`rowCounts`, `spanOf`); with a case at the front the front row
 *                 moves out from the middle (`spread`). Knows no DOM and no case size: ./rowsPlan.ts sizes
 *                 the cases and sets the screen's bottom, ./StageSet.tsx draws the set.
 * Depends on:     ./spots.js (type)
 */
import type { Spot } from './spots.js';

// The back row's share of the cases (D125: 14 of 30).
const BACK_SHARE = 14 / 30;

/** The composition's heights, as shares of the arena's height (design F, D126). */
export const AT = {
  screenTop: 0.045,
  // The screen's bottom: down to this at least, this at most.
  screenLeast: 0.26,
  screenMost: 0.3,
  wall: 0.415,
  backFoot: 0.44,
  benchFront: 0.47,
  benchFace: 0.035,
  frontFoot: 0.64,
  // The front case's foot on the spot, where its label and meaning leave the room under it.
  frontCase: 0.72,
  edge: 0.9,
} as const;
// How much lower a row's ends stand than its middle, as a share of the height.
const SAG = 0.08;
/** How far a row may stand off its line, as a share of the height (D129: the template's lines, within 0.02 H
 * as the all-sizes test measures them). */
export const LINE_PLAY = 0.015;
// The rows' spans (the outermost centres apart) as shares of the width.
const BACK_SPAN = 0.84;
const FRONT_SPAN = 0.9;
// The bench reaches this share of the width each side of the middle, the screen at most this share wide
// and this many times as wide as it is high.
const BENCH_HALF = 0.47;
const SCREEN_SHARE = 0.42;
const SCREEN_ASPECT = 4.7;
// A screen lower than this is not drawn.
export const SCREEN_SHOWN = 16;

/** Whether a screen this high (px) is drawn. The plan puts a lowered screen's bottom at exactly `SCREEN_SHOWN` below
 * its top, and the difference of two fractional positions (a 1.5 display scale) may come out a hair under it. */
export const screenShown = (height: number): boolean => height >= SCREEN_SHOWN - 1e-6;

/** The most the screen can be wide each side of the middle, px: what the back row keeps clear of. */
export const screenHalf = (w: number): number => (SCREEN_SHARE * w) / 2;

/** How many cases stand in the back row and how many in the front row. */
export function rowCounts(n: number): { back: number; front: number } {
  const back = Math.round(n * BACK_SHARE);
  return { back, front: n - back };
}

/** A row's half span (middle to the outermost centre) at width `w`: its share of the width, but never so
 * wide that an owner plate `plate` px wide, centred under the outermost case, leaves the arena (D128). */
export const spanOf = (w: number, row: 'back' | 'front', plate = 0): number =>
  Math.min(((row === 'back' ? BACK_SPAN : FRONT_SPAN) * w) / 2, w / 2 - plate / 2 - 1);

/** The front row with a case at the front: each case moved out from the middle `cx` in its own order,
 * x' = sign(dx) * (C + |dx| / L * (L - C)), `l` (L) the row's half span, `c` (C) how far out it starts. */
export function spread(spots: readonly Spot[], cx: number, l: number, c: number): Spot[] {
  return spots.map((s) => {
    const dx = s.x - cx;
    const side = dx < 0 ? -1 : 1;
    return { x: cx + side * (c + (Math.min(Math.abs(dx), l) / l) * (l - c)), y: s.y };
  });
}

/** The bench along the back: its back edge y = y0 + sag * (x / half)^2 (x from the middle), its top's
 * front edge at y0 + depth (ending `halfFront` from the middle), then its front face. */
interface Bench {
  readonly half: number;
  readonly halfFront: number;
  readonly y0: number;
  readonly sag: number;
  readonly depth: number;
  readonly face: number;
}

/** The set the plan stands on, px from the arena's top left (./StageSet.tsx). */
export interface StageShape {
  readonly width: number;
  readonly height: number;
  // Where the back wall ends behind the bench, and the screen on the wall (centred, `screenWidth` wide).
  readonly wallY: number;
  readonly screenTop: number;
  readonly screenBottom: number;
  readonly screenWidth: number;
  readonly bench: Bench;
  // The lower level's lit front edge, y = y0 + sag * (x / (width / 2))^2, ending at the arena's bottom.
  readonly edge: { readonly y0: number; readonly sag: number };
  // The lit spot the front case stands on, in the middle.
  readonly spot: { readonly y: number; readonly rx: number; readonly ry: number };
}

/** A row's feet: y at x (from the middle), the middle at `share` of the height, its ends `SAG` lower. */
export function footLine(h: number, share: number, half: number): (x: number) => number {
  return (x) => share * h + SAG * h * (Math.min(Math.abs(x), half) / half) ** 2;
}

/**
 * The set for an arena: `screenBottom` where the screen ends (./rowsPlan.ts keeps it clear of the back row);
 * `spot` where the front case stands; `lift` how much higher (px) the back row stands than its line, which
 * the bench and the wall's foot follow.
 */
export function shapeOf(
  arena: { width: number; height: number },
  at: { screenBottom: number; spot: StageShape['spot']; lift: number },
): StageShape {
  const { width: w, height: h } = arena;
  const { screenBottom, spot, lift } = at;
  const wall = AT.wall * h - lift;
  const screenTop = AT.screenTop * h;
  const screenWidth = Math.min(SCREEN_SHARE * w, SCREEN_ASPECT * (screenBottom - screenTop));
  const half = Math.min(BENCH_HALF * w, w / 2 - 4);
  return {
    width: w,
    height: h,
    wallY: wall,
    screenTop,
    screenBottom: screenShown(screenBottom - screenTop) ? screenBottom : screenTop,
    screenWidth,
    bench: {
      half,
      halfFront: half - 0.012 * w,
      y0: wall,
      sag: SAG * h,
      depth: (AT.benchFront - AT.wall) * h,
      face: AT.benchFace * h,
    },
    edge: { y0: AT.edge * h, sag: Math.min(SAG * h, 0.97 * h - AT.edge * h) },
    spot,
  };
}
