/**
 * @file   apps/web/src/stage/rowsSearch.ts
 * @brief  The search for the PC plan (D126, D129): the largest case at which ./rowsPlan.ts's plan fits, over
 *         the rows' plays.
 *
 * Responsibility: pure. `planRows` starts at the template's rule and finds the largest case at which the plan fits, over the rows' plays
 *                 (`largest`), never larger than 30 cases get (D120); where even the least case does not fit,
 *                 the largest at which the idle rows (`rests`) and the screen, the front case and the owner
 *                 tag (`stands`, D131) hold, then either alone, else the least case (`bestOf`), `fits` false
 *                 (its plan all the same).
 * Depends on:     ./caseBox.js, ./rowsShape.js, ./rowsPlan.js
 */
import { PICTURE_INSET, TOKEN_LEAST, widestPlate } from './caseBox.js';
import { LINE_PLAY } from './rowsShape.js';
import { mostFor, planWith, type RowsInput, type RowsPlan, type Shift } from './rowsPlan.js';

// The plays tried, as shares of `LINE_PLAY`: the back row up, the front row down (up where negative).
const LIFTS = [0, 0.5, 1];
const DROPS = [0, -0.5, 0.5, -1, 1];

/** The rows' plays, the least first: the back row up, the front row down or up. */
function playsOf(h: number): Shift[] {
  const plays = LIFTS.flatMap((l) =>
    DROPS.map((d) => ({ lift: l * LINE_PLAY * h, drop: d * LINE_PLAY * h })),
  );
  return plays.sort((a, b) => a.lift + Math.abs(a.drop) - (b.lift + Math.abs(b.drop)));
}

/** The larger of two plans' cases; `best` where they are equal. */
const larger = (best: RowsPlan | null, plan: RowsPlan): RowsPlan =>
  best === null || plan.box.picture > best.box.picture + 1e-9 ? plan : best;

/**
 * The plan with the largest case up to `cap` (picture width) for n cases that `holds` (by default: fits),
 * over every play: per play `cap` itself where it holds (the template's rule, D131), else the largest by
 * halving the steps of 0.5 px between the least case and `cap`; null where none holds.
 */
function largest(
  input: RowsInput,
  n: number,
  cap: number,
  holds: (plan: RowsPlan) => boolean = (plan) => plan.fits,
): RowsPlan | null {
  const least = TOKEN_LEAST - PICTURE_INSET;
  const steps = Math.max(0, Math.floor((cap - least) / 0.5));
  let best: RowsPlan | null = null;
  for (const shift of playsOf(input.height)) {
    if (best !== null && best.box.picture >= cap - 1e-9) break;
    const at = (k: number): RowsPlan => planWith(input, n, least + 0.5 * k, shift);
    const top = planWith(input, n, Math.max(least, cap), shift);
    if (holds(top)) {
      best = larger(best, top);
      continue;
    }
    let lo = at(0);
    if (!holds(lo)) continue;
    let [low, high] = [0, steps + 1];
    while (high - low > 1) {
      const mid = Math.floor((low + high) / 2);
      const plan = at(mid);
      if (holds(plan)) [low, lo] = [mid, plan];
      else high = mid;
    }
    best = larger(best, lo);
  }
  return best;
}

/** The plan for n cases; `sizeFor` is the count every size is planned for at least (30, D120): n cases are
 * never larger than `sizeFor` cases; where even the least case does not fit n, the best that does not fit
 * (`bestOf`), `fits` false. */
export function planRows(input: RowsInput, n: number, sizeFor = 30): RowsPlan {
  const widest = widestPlate(input.fontPx, input.fit);
  const most = mostFor(input, Math.max(n, sizeFor), widest);
  // Every count is planned no larger than `sizeFor` cases are (D120), fitting or not.
  const forM = n === sizeFor ? null : planRows(input, sizeFor, sizeFor);
  const plan = bestOf(input, n, Math.min(most, forM?.box.picture ?? most));
  // Smaller than the template's rule only by what the plates, lids and screen need (D133).
  return { ...plan, limit: plan.box.picture >= most - 0.5 ? 'rule' : 'plates' };
}

/** The plan for n cases up to `cap`: the largest that fits; where none does, the largest at which the idle
 * rows hold and the front case with its labels and the owner tag still stand (D131), then the largest at
 * which they stand, then the largest at which the idle rows hold; else the least case. */
function bestOf(input: RowsInput, n: number, cap: number): RowsPlan {
  return (
    largest(input, n, cap) ??
    largest(input, n, cap, (plan) => plan.rests && plan.stands) ??
    largest(input, n, cap, (plan) => plan.stands) ??
    largest(input, n, cap, (plan) => plan.rests) ??
    planWith(input, n, TOKEN_LEAST - PICTURE_INSET, { lift: 0, drop: 0 })
  );
}
