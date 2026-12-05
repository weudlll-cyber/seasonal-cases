/**
 * @file   apps/web/src/stage/stagePlan.ts
 * @brief  The stage's plan: the size of the cases on the half circle (and where they stand) and the
 *         width of the case at the front, from the arena's box alone (./phonePlan.ts: the phone's rows).
 *
 * Responsibility: pure and monotone (SC-N29). A case's box follows from its size alone (`boxOf`:
 *                 the table 1.2 widths wide, the stand 1.17 widths and the table's leg high, the owner's
 *                 plate under it; the leg shortens before a case shrinks, D119).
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
 *                 and lays its n cases on that one's slots.
 * Depends on:     ./arc.js
 */
import {
  capacityOf,
  configsOf,
  placeCases,
  NO_BLOCK,
  ARC_FROM,
  type Block,
  type Config,
  type Layout,
} from './arc.js';

// The narrowest case on the half circle and the widest (px, the case's stand, fit scale included).
export const TOKEN_LEAST = 40;
export const TOKEN_MOST = 128;
// The front case is at least this many times as wide as a case on the arc.
const FRONT_OVER_TOKEN = 1.4;
// The cases keep this share of the size they would have beside the narrowest front case.
const KEEP = 0.8;
// The stand is the picture (1.03 case widths), the table's foot (0.14) and its leg (`leg` widths,
// ./studio.css `--leg`) high; the table is 1.2 widths wide. Where room is tight a leg shortens
// before a case shrinks, down to `LEG_LEAST` widths (D119); top and foot stay.
const PICTURE_HEIGHT = 1.03;
const FOOT_HEIGHT = 0.14;
export const LEG_FULL = 0.62;
export const LEG_LEAST = 0.25;
const LEG_STEPS = 6;
const TABLE_WIDTH = 1.2;
// The case's picture is its stand's width less this much (./stage.css `--cw`).
export const PICTURE_INSET = 8;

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
  // Where the arc starts and ends (`ARC_FROM` unless given).
  readonly from?: number;
}

export interface Plan {
  // The case's stand width in px (what `--stand-w` is), the front case's width, and the spots.
  readonly size: number;
  readonly front: number;
  // The table's leg in case widths, between `LEG_LEAST` and `LEG_FULL`.
  readonly leg: number;
  readonly layout: Layout;
}

export interface Box {
  // The widest part (the table) and the whole height: stand, then `PLATE_LINES` line for the plate.
  readonly w: number;
  readonly h: number;
  // The picture's width and height (the case itself, without its table), and the stand's height (picture, table and 4 px of padding) and one plate line's.
  readonly picture: number;
  readonly pictureH: number;
  readonly stand: number;
  readonly plate: number;
}

// Every case reserves one plate line under its stand; a plate that would meet another moves down
// (D119, ./plates.ts), by at most this many lines, over whatever room is free there.
export const PLATE_LINES = 1;
export const PLATE_DROP_LINES = 2;

// The widest an owner plate is, in em of the text: a dot, ten wide letters of a name and the padding.
const WIDEST_EM = 7.6;

/** The widest a plate may be, px, at the text size the plate has (the body font, never under 14 px). */
export function widestPlate(fontPx: number, fit: number): number {
  return Math.round(WIDEST_EM * Math.max(14, fontPx * fit));
}

/** The box one case takes at stand width `size`: its table, its stand and the owner's plate. */
export function boxOf(size: number, fontPx: number, fit: number, leg = LEG_FULL): Box {
  const picture = Math.max(0, size - PICTURE_INSET);
  const body = Math.max(14, fontPx * fit);
  // 4 px of the case body's padding, the plate's line and its border.
  const plate = Math.ceil(body * 1.4) + 2;
  // The case body's padding (2 px above, 2 px below) and its 2 px gap between the stand and the plate.
  const stand = (PICTURE_HEIGHT + FOOT_HEIGHT + leg) * picture + 4;
  const w = Math.max(size, TABLE_WIDTH * picture);
  return {
    w,
    h: stand + PLATE_LINES * plate + 2,
    picture,
    pictureH: PICTURE_HEIGHT * picture + 2,
    stand,
    plate,
  };
}

interface Tried {
  readonly capacity: number;
  readonly configs: readonly (Config | null)[];
}

// One entry per (box, front width, size): the search asks the same few again and again.
const TRIED = new Map<string, Tried>();
const TRIED_LIMIT = 4000;
const PICKS = new Map<string, Pick | null>();

/** One try: a front width, a case size, the arena's height (more where it grows) and a leg. */
interface Try {
  readonly front: number;
  readonly size: number;
  readonly height: number;
  readonly leg: number;
}

function triedAt(input: PlanInput, at: Try): Tried {
  const { front, size, height, leg } = at;
  const from = input.from ?? ARC_FROM;
  const key = [input.width, height, input.fontPx, input.fit, front, size, leg, from].join(':');
  const known = TRIED.get(key);
  if (known !== undefined) return known;
  const box = boxOf(size, input.fontPx, input.fit, leg);
  const configs = configsOf(
    { width: input.width, height, tokenW: box.w, rowH: box.h, block: input.blockFor(front), from },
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
  // Sizes are searched with the shortest leg: a leg shortens before a case shrinks.
  const at = (size: number): number =>
    triedAt(input, { front, size, height: input.height, leg: LEG_LEAST }).capacity;
  if (high < low || at(low) < n) return null;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (at(mid) >= n) low = mid;
    else high = mid - 1;
  }
  return low;
}

interface Pick {
  readonly size: number;
  readonly front: number;
  readonly count: number;
  readonly leg: number;
}

/** The longest leg (to `LEG_FULL`) at which `n` cases still fit at this size and front width. */
function longestLeg(input: PlanInput, front: number, size: number, n: number): number {
  let low = LEG_LEAST;
  let high = LEG_FULL;
  const holds = (leg: number): boolean =>
    triedAt(input, { front, size, height: input.height, leg }).capacity >= n;
  if (holds(high)) return high;
  for (let step = 0; step < LEG_STEPS; step += 1) {
    const mid = (low + high) / 2;
    if (holds(mid)) low = mid;
    else high = mid;
  }
  return low;
}

/**
 * The widest front case at which n cases stay within four fifths of the size they have beside the
 * narrowest front case (and never under their floor), with the size they then have.
 */
function pickFor(input: PlanInput, n: number): Pick | null {
  const key = [
    input.width,
    input.height,
    input.fontPx,
    input.fit,
    input.from,
    input.fronts.join(','),
    n,
  ].join(':');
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
    if (size !== null && size >= target) {
      return { size, front, count: n, leg: longestLeg(input, front, size, n) };
    }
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
    const tried = triedAt(input, { front, size: TOKEN_LEAST, height, leg: LEG_LEAST });
    const spots = placeCases(n, tried.configs);
    if (spots !== null) {
      return { size: TOKEN_LEAST, front, leg: LEG_LEAST, layout: { spots, height, rings: 1 } };
    }
  }
  const layout = { spots: [], height: input.height, rings: 1 };
  return { size: TOKEN_LEAST, front, leg: LEG_LEAST, layout };
}

/**
 * The plan for n cases on the half circle. `ceiling` is the largest count a show can have: the size
 * for n is never smaller than for any count up to it.
 */
export function planStage(input: PlanInput, n: number, ceiling: number): Plan {
  const pick = bestPick(input, n, ceiling);
  if (pick === null) return grown(input, n);
  const tried = triedAt(input, {
    front: pick.front,
    size: pick.size,
    height: input.height,
    leg: pick.leg,
  });
  // The pick's size and front hold n cases: n fits wherever the larger count of the pick fitted.
  const spots = placeCases(n, tried.configs);
  if (spots === null) return grown(input, n);
  const rings = tried.configs.findIndex((c) => c !== null && c.count >= n) + 1;
  return {
    size: pick.size,
    front: pick.front,
    leg: pick.leg,
    layout: { spots, height: input.height, rings },
  };
}

// A front width no real one equals, and wide enough that the cases may be the largest.
const IDLE_FRONT = TOKEN_MOST * FRONT_OVER_TOKEN;
// Nothing is at the front and no lower third shows: the arc runs almost to the arena's floor.
const IDLE_FROM = 0.01;

/**
 * The plan while no case is selected (D119): the half circle over the whole arena, the bottom centre
 * included, because nothing is at the front. Its size is never smaller than that of `planStage` for
 * the same box and count, since fewer parts of the arena are kept free.
 */
export function planIdle(input: PlanInput, n: number, ceiling: number): Plan {
  const idle = { ...input, fronts: [IDLE_FRONT], blockFor: () => NO_BLOCK, from: IDLE_FROM };
  return planStage(idle, n, ceiling);
}
