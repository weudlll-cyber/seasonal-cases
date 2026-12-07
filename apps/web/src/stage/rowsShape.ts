/**
 * @file   apps/web/src/stage/rowsShape.ts
 * @brief  The PC stage of design F (D126) as fractions of the arena: the wall with its screen, the bench
 *         with the back row, the lower level with the front row, its lit front edge.
 *
 * Responsibility: pure. One composition for every PC size, scaled to the arena's box (W x H): the screen
 *                 on the wall to 0.26 H (up to 0.30 H where the back row leaves room), the bench's back
 *                 edge at 0.415 H, the back row's feet on its top at 0.44 H, the front row's feet on the
 *                 lower level at 0.64 H, the lower level's lit front edge at 0.90 H; each row and the bench
 *                 bend down by `SAG` H at their ends. Where the back row's owner plates need the room
 *                 above the front row, the back row with the bench stands up to `SHIFT_MOST` H higher and
 *                 then the front row up to as much lower (D127, ./rowsPlan.ts). The back row holds round(N
 *                 x 14/30) cases across 0.84 of the width, the front row the rest across 0.90 (`rowCounts`, `spanOf`). Knows no
 *                 DOM and no case size: ./rowsPlan.ts sizes the cases, ./StageSet.tsx draws the set.
 * Depends on:     nothing
 */

// The back row's share of the cases (D125: 14 of 30).
const BACK_SHARE = 14 / 30;

/** The composition's heights, as shares of the arena's height (design F, D126). */
export const AT = {
  screenTop: 0.045,
  screenBottom: 0.26,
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
// Where the back row's plates need the room, the back row (with the bench) stands up to this share of the
// height higher and then the front row up to this share lower (D127, ./rowsPlan.ts).
export const SHIFT_MOST = 0.03;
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

/** How many cases stand in the back row and how many in the front row. */
export function rowCounts(n: number): { back: number; front: number } {
  const back = Math.round(n * BACK_SHARE);
  return { back, front: n - back };
}

/** A row's half span (middle to the outermost centre) at width `w`. */
export const spanOf = (w: number, row: 'back' | 'front'): number =>
  ((row === 'back' ? BACK_SPAN : FRONT_SPAN) * w) / 2;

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
 * The set for an arena: `backTop` is the back row's top (its closed cases' handles) in the middle, which
 * the screen keeps clear of; `spot` where the front case stands; `lift` how much higher (px) the back row
 * stands than its fraction, which the bench and the wall's foot follow (D127).
 */
export function shapeOf(
  arena: { width: number; height: number },
  backTop: number,
  spot: StageShape['spot'],
  lift = 0,
): StageShape {
  const { width: w, height: h } = arena;
  const wall = AT.wall * h - lift;
  const screenTop = AT.screenTop * h;
  // Spare height over the back row grows the screen, up to 0.30 H.
  const screenBottom = Math.max(
    AT.screenBottom * h,
    Math.min(AT.screenMost * h, backTop - 0.03 * h),
  );
  const screenWidth = Math.min(SCREEN_SHARE * w, SCREEN_ASPECT * (screenBottom - screenTop));
  const half = Math.min(BENCH_HALF * w, w / 2 - 4);
  return {
    width: w,
    height: h,
    wallY: wall,
    screenTop,
    screenBottom: screenBottom - screenTop >= SCREEN_SHOWN ? screenBottom : screenTop,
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
