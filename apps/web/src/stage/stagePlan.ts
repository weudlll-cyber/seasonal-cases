/**
 * @file   apps/web/src/stage/stagePlan.ts
 * @brief  The stage's plan: the size of the cases on the half circle (and where they stand) and the
 *         width of the case at the front, from the arena's box alone; on a phone a grid of rows.
 *
 * Responsibility: pure and monotone (SC-N29). A case's box follows from its size alone (`boxOf`:
 *                 the table 1.2 widths wide, the stand 1.79 widths high, the owner's plate under it).
 *                 For a front case's width the largest size at which `n` cases fit clear of each
 *                 other and of the front case is searched from large to small (./arc.ts capacity);
 *                 the front case is the widest of the offered widths at which the cases keep four
 *                 fifths of the size they have beside its narrowest width (never under `TOKEN_LEAST`),
 *                 so the cases shrink first and the front case after.
 *                 While no case is selected `planIdle` plans the half circle over the whole arena, the
 *                 front's hollow included (D119); with a case selected the other cases move to
 *                 `planStage`'s plan, clear of the front case.
 *                 Where no width fits, the arena grows and scrolls. The answer for n is never smaller
 *                 than that for a larger count: it takes the best of every count up to `ceiling`,
 *                 and lays its n cases on that one's slots. On a phone the rows are straight, as
 *                 many columns as fit with each case at least the kit's touch target, and the arena
 *                 scrolls down, never sideways.
 * Depends on:     ./arc.js
 */
import {
  capacityOf,
  configsOf,
  placeCases,
  GAP_X,
  GAP_Y,
  NO_BLOCK,
  type Block,
  type Config,
  type Layout,
  type Spot,
} from './arc.js';

// The narrowest case on the half circle and the widest (px, the case's stand, fit scale included).
export const TOKEN_LEAST = 40;
export const TOKEN_MOST = 128;
// The front case is at least this many times as wide as a case on the arc.
const FRONT_OVER_TOKEN = 1.4;
// The cases keep this share of the size they would have beside the narrowest front case.
const KEEP = 0.8;
// The stand (picture and table) is this many case widths high; the table is 1.2 widths wide.
const STAND_HEIGHT = 1.79;
const TABLE_WIDTH = 1.2;
// The case's picture is its stand's width less this much (./stage.css `--cw`).
const PICTURE_INSET = 8;
// A phone's case button (the picture, the stand less PICTURE_INSET) is at least 44 px wide: the
// kit's touch target (`--sk-floor-target`).
export const PHONE_LEAST = 44 + PICTURE_INSET;
export const PHONE_MOST = 96;

/** What the plan needs of the screen. */
export interface PlanInput {
  // The arena's box, px, less its scrollbar.
  readonly width: number;
  readonly height: number;
  // The root font size and the screen's fit scale (the plate's text size follows them).
  readonly fontPx: number;
  readonly fit: number;
  // The widths of the front case to try, the widest first; the last is its least.
  readonly fronts: readonly number[];
  // The part of the arena the front case takes, for its width.
  readonly blockFor: (front: number) => Block;
}

export interface Plan {
  // The case's stand width in px (what `--stand-w` is), the front case's width, and the spots.
  readonly size: number;
  readonly front: number;
  readonly layout: Layout;
}

interface Box {
  readonly w: number;
  readonly h: number;
}

/** The box one case takes at stand width `size`: its table, its stand and the owner's plate. */
export function boxOf(size: number, fontPx: number, fit: number): Box {
  const picture = Math.max(0, size - PICTURE_INSET);
  const body = Math.max(14, fontPx * fit);
  // 4 px of the case body's padding, the plate's line and its border.
  const plate = Math.ceil(body * 1.4) + 2;
  return { w: Math.max(size, TABLE_WIDTH * picture), h: STAND_HEIGHT * picture + 4 + plate };
}

interface Tried {
  readonly capacity: number;
  readonly configs: readonly (Config | null)[];
}

// One entry per (box, front width, size): the search asks the same few again and again.
const TRIED = new Map<string, Tried>();
const TRIED_LIMIT = 4000;
const PICKS = new Map<string, Pick | null>();

function triedAt(input: PlanInput, front: number, size: number, height: number): Tried {
  const key = [input.width, height, input.fontPx, input.fit, front, size].join(':');
  const known = TRIED.get(key);
  if (known !== undefined) return known;
  const box = boxOf(size, input.fontPx, input.fit);
  const configs = configsOf(
    { width: input.width, height, tokenW: box.w, rowH: box.h, block: input.blockFor(front) },
    height,
  );
  if (TRIED.size > TRIED_LIMIT) TRIED.clear();
  const made = { capacity: capacityOf(configs), configs };
  TRIED.set(key, made);
  return made;
}

/**
 * The largest size at which `n` cases fit beside the front case of width `front`, or null. A larger
 * size never holds more cases than a smaller one (checked in ./stagePlan.test.ts), so the size is
 * searched by halving the range between the least and the most.
 */
function largestSize(input: PlanInput, front: number, n: number): number | null {
  let high = Math.min(TOKEN_MOST, Math.floor(front / FRONT_OVER_TOKEN));
  let low = TOKEN_LEAST;
  if (high < low || triedAt(input, front, low, input.height).capacity < n) return null;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (triedAt(input, front, mid, input.height).capacity >= n) low = mid;
    else high = mid - 1;
  }
  return low;
}

interface Pick {
  readonly size: number;
  readonly front: number;
  readonly count: number;
}

/**
 * The widest front case at which n cases stay within four fifths of the size they have beside the
 * narrowest front case (and never under their floor), with the size they then have.
 */
function pickFor(input: PlanInput, n: number): Pick | null {
  const key = [input.width, input.height, input.fontPx, input.fit, input.fronts.join(','), n].join(
    ':',
  );
  if (PICKS.has(key)) return PICKS.get(key) ?? null;
  const made = pickOf(input, n);
  if (PICKS.size > TRIED_LIMIT) PICKS.clear();
  PICKS.set(key, made);
  return made;
}

function pickOf(input: PlanInput, n: number): Pick | null {
  const least = input.fronts[input.fronts.length - 1];
  const best = least === undefined ? null : largestSize(input, least, n);
  if (best === null) return null;
  const target = Math.max(TOKEN_LEAST, Math.ceil(best * KEEP));
  for (const front of input.fronts) {
    const size = largestSize(input, front, n);
    if (size !== null && size >= target) return { size, front, count: n };
  }
  return null;
}

/** The best of the picks for n and every larger count up to `ceiling`: the largest size, then the widest front. */
function bestPick(input: PlanInput, n: number, ceiling: number): Pick | null {
  let best: Pick | null = null;
  for (let m = n; m <= Math.max(n, ceiling); m += 1) {
    const pick = pickFor(input, m);
    if (pick !== null && (best === null || pick.size > best.size)) best = pick;
  }
  return best === null ? null : { ...best, count: n };
}

/** No width fits: the least of both, on an arena that grows (and scrolls) until the cases fit. */
function grown(input: PlanInput, n: number): Plan {
  const front = input.fronts[input.fronts.length - 1] ?? TOKEN_LEAST * FRONT_OVER_TOKEN;
  const box = boxOf(TOKEN_LEAST, input.fontPx, input.fit);
  for (let step = 0; step <= 80; step += 1) {
    const height = input.height + step * 0.5 * box.h;
    const tried = triedAt(input, front, TOKEN_LEAST, height);
    const spots = placeCases(n, tried.configs);
    if (spots !== null) return { size: TOKEN_LEAST, front, layout: { spots, height, rings: 1 } };
  }
  return { size: TOKEN_LEAST, front, layout: { spots: [], height: input.height, rings: 1 } };
}

/**
 * The plan for n cases on the half circle. `ceiling` is the largest count a show can have: the size
 * for n is never smaller than for any count up to it.
 */
export function planStage(input: PlanInput, n: number, ceiling: number): Plan {
  const pick = bestPick(input, n, ceiling);
  if (pick === null) return grown(input, n);
  const tried = triedAt(input, pick.front, pick.size, input.height);
  // The pick's size and front hold n cases: n fits wherever the larger count of the pick fitted.
  const spots = placeCases(n, tried.configs);
  if (spots === null) return grown(input, n);
  const rings = tried.configs.findIndex((c) => c !== null && c.count >= n) + 1;
  return {
    size: pick.size,
    front: pick.front,
    layout: { spots, height: input.height, rings },
  };
}

// A front width no real one equals, and wide enough that the cases may be the largest.
const IDLE_FRONT = TOKEN_MOST * FRONT_OVER_TOKEN;

/**
 * The plan while no case is selected (D119): the half circle over the whole arena, the bottom centre
 * included, because nothing is at the front. Its size is never smaller than that of `planStage` for
 * the same box and count, since fewer parts of the arena are kept free.
 */
export function planIdle(input: PlanInput, n: number, ceiling: number): Plan {
  return planStage({ ...input, fronts: [IDLE_FRONT], blockFor: () => NO_BLOCK }, n, ceiling);
}

/** What the phone's grid needs: the arena's width, the height it shows and the owner's plate. */
export interface PhoneInput {
  readonly width: number;
  readonly height: number;
  readonly fontPx: number;
  readonly fit: number;
}

export interface PhonePlan {
  readonly size: number;
  readonly layout: Layout;
}

/**
 * Straight rows for n cases: the largest size (at most `PHONE_MOST`) at which the rows fill the
 * visible height without scrolling, as many columns as the width holds at that size; where even the
 * least size does not fit the height the arena grows and scrolls down. The columns share the width
 * evenly, so the gaps are even.
 */
export function planPhone(input: PhoneInput, n: number): PhonePlan {
  const rowsAt = (size: number): { cols: number; rows: number; step: number } => {
    const box = boxOf(size, input.fontPx, input.fit);
    const cols = Math.max(1, Math.floor((input.width + GAP_X) / (box.w + GAP_X)));
    return { cols, rows: Math.ceil(n / cols), step: box.h + GAP_Y };
  };
  let size = PHONE_LEAST;
  for (let s = PHONE_MOST; s >= PHONE_LEAST; s -= 1) {
    const at = rowsAt(s);
    if (at.rows * at.step <= input.height) {
      size = s;
      break;
    }
  }
  const { cols, rows, step } = rowsAt(size);
  // Fewer rows than the height holds: the rows spread (by half a row at the most).
  const each = Math.min(step * 1.5, Math.max(step, input.height / rows));
  const spots: Spot[] = Array.from({ length: n }, (_, i) => ({
    x: ((i % cols) + 0.5) * (input.width / cols),
    y: (Math.floor(i / cols) + 0.5) * each,
  }));
  return { size, layout: { spots, height: Math.max(input.height, rows * each), rings: rows } };
}
