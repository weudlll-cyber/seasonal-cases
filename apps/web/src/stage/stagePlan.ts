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
 *                 fifths of the size they have beside its narrowest width (never under `leastOf`: 40 px,
 *                 or 36 px on podiums), so the cases shrink first and the front case after.
 *                 While no case is selected `planIdle` plans the half circle over the whole arena, the
 *                 front's hollow included (D119); with a case selected the other cases move to
 *                 `planStage`'s plan, clear of the front case. `needsPodium` says whether a screen's
 *                 tables cannot hold the cases at their least size; its cases then stand on curved
 *                 podiums (no leg, D122) and the plans carry `podium`.
 *                 Where no width fits, the arena grows and scrolls, in plain rows (./phonePlan.ts) where
 *                 even the rings hold none: a case always has a place of its own (SC-N32). The answer
 *                 for n is never smaller than that for a larger count: it takes the best of every count
 *                 up to `ceiling`, and lays its n cases on that one's slots.
 * Depends on:     ./arc.js, ./caseBox.js, ./phonePlan.js
 */
import { boxOf, LEG_FULL, LEG_LEAST, leastOf, TOKEN_MOST } from './caseBox.js';
import { planPhone } from './phonePlan.js';
import {
  capacityOf,
  configsOf,
  placeCases,
  ringSizes,
  NO_BLOCK,
  ARC_FROM,
  type Block,
  type Config,
  type Layout,
} from './arc.js';

// The front case is at least this many times as wide as a case on the arc.
const FRONT_OVER_TOKEN = 1.4;
// The cases keep this share of the size they would have beside the narrowest front case.
const KEEP = 0.8;
const LEG_STEPS = 6;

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
  // Where the arc starts and ends (`ARC_FROM` unless given), and the picture's ratio (`CASE_RATIO`).
  readonly from?: number;
  readonly ratio?: number;
  // The cases stand on curved podiums, one riser per ring, instead of tables: no leg (D122, `needsPodium`).
  readonly podium?: boolean;
}

export interface Plan {
  // The case's stand width in px (what `--stand-w` is), the front case's width, and the spots.
  readonly size: number;
  readonly front: number;
  // The table's leg in case widths, between `LEG_LEAST` and `LEG_FULL`.
  readonly leg: number;
  // Whether the cases stand on podiums (the leg is then 0).
  readonly podium: boolean;
  readonly layout: Layout;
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
  const key = [
    input.width,
    height,
    input.fontPx,
    input.fit,
    front,
    size,
    leg,
    from,
    input.ratio,
    input.podium,
  ].join(':');
  const known = TRIED.get(key);
  if (known !== undefined) return known;
  const box = boxOf(size, input.fontPx, input.fit, {
    leg,
    ratio: input.ratio,
    podium: input.podium,
  });
  const configs = configsOf(
    {
      width: input.width,
      height,
      tokenW: box.w,
      rowH: box.h,
      rise: box.rise,
      block: input.blockFor(front),
      from,
    },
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
  let low = leastOf(input);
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
    input.ratio,
    input.podium,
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
  const target = Math.max(leastOf(input), Math.ceil(best * KEEP));
  for (const front of input.fronts) {
    const size = largestSize(input, front, n);
    if (size !== null && size >= target) {
      const leg = input.podium === true ? 0 : longestLeg(input, front, size, n);
      return { size, front, count: n, leg };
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
  const front = input.fronts[input.fronts.length - 1] ?? leastOf(input) * FRONT_OVER_TOKEN;
  const podium = input.podium === true;
  const box = boxOf(leastOf(input), input.fontPx, input.fit, { ratio: input.ratio, podium });
  for (let step = 0; step <= 80; step += 1) {
    const height = input.height + step * 0.5 * box.h;
    const tried = triedAt(input, { front, size: leastOf(input), height, leg: LEG_LEAST });
    const spots = placeCases(n, tried.configs);
    if (spots !== null) {
      return {
        size: leastOf(input),
        front,
        leg: LEG_LEAST,
        podium,
        layout: { spots, height, rings: 1, ringSizes: ringSizes(n, tried.configs) ?? [] },
      };
    }
  }
  // Never no place: the phone's plain rows (./phonePlan.ts), the arena as tall as they need (it scrolls).
  const rows = planPhone(
    { width: input.width, height: input.height, fontPx: input.fontPx, fit: input.fit },
    n,
  );
  return { size: rows.size, front, leg: LEG_FULL, podium: false, layout: rows.layout };
}

/**
 * The plan for n cases on the half circle. `ceiling` is the largest count a show can have: the size
 * for n is never smaller than for any count up to it.
 */
export function planStage(input: PlanInput, n: number, ceiling: number, sizeFor = n): Plan {
  // The size is planned for `sizeFor` cases (at least 30, D120): fewer cases never grow it.
  const pick = bestPick(input, Math.max(n, sizeFor), ceiling);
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
    podium: input.podium === true,
    layout: { spots, height: input.height, rings, ringSizes: ringSizes(n, tried.configs) ?? [] },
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
export function planIdle(input: PlanInput, n: number, ceiling: number, sizeFor = n): Plan {
  const idle = { ...input, fronts: [IDLE_FRONT], blockFor: () => NO_BLOCK, from: IDLE_FROM };
  return planStage(idle, n, ceiling, sizeFor);
}

/**
 * Whether the cases of this screen stand on curved podiums instead of tables (D122): where the tables,
 * with the shortest legs, cannot hold `count` cases beside the front case at the least size, the whole
 * screen takes podiums, which have no leg. Decided by the screen alone, so a show never switches look.
 */
export function needsPodium(input: PlanInput, count: number, ceiling: number): boolean {
  return bestPick({ ...input, podium: false }, count, ceiling) === null;
}
