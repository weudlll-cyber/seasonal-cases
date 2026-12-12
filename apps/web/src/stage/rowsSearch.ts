/**
 * @file   apps/web/src/stage/rowsSearch.ts
 * @brief  The search for the PC plan (D126, D129): the largest case at which ./rowsPlan.ts's plan fits, over
 *         the rows' plays.
 *
 * Responsibility: pure. `planRows` starts at the template's rule and finds the largest case at which the plan fits, over the rows' plays
 *                 (`largest`); the studio screen yields before the cases shrink: as in the template, lower,
 *                 left out (D135, `STEPS`), and only then are the cases below the rule. Sized for the show's own number of cases (D134, which replaced the cap of
 *                 30 cases of D120); where even the least case does not fit,
 *                 the largest at which the idle rows (`rests`) and the screen, the front case and the owner
 *                 tag (`stands`, D131) hold, then either alone, else the least case (`bestOf`), `fits` false
 *                 (its plan all the same).
 * Depends on:     ./caseBox.js, ./rowsShape.js, ./rowsPlan.js, ./rowsScreen.js (types)
 */
import { PICTURE_INSET, TOKEN_LEAST, widestPlate } from './caseBox.js';
import { LINE_PLAY } from './rowsShape.js';
import { mostFor, planWith, type RowsInput, type RowsPlan, type Shift } from './rowsPlan.js';
import type { Limit, ScreenStep } from './rowsScreen.js';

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

/** The screen's steps in the order it yields (D135): as in the template, lower, left out. */
const STEPS: readonly ScreenStep[] = ['full', 'lower', 'out'];
const LIMIT_OF: Record<ScreenStep, Limit> = {
  full: 'rule',
  lower: 'screen-lower',
  out: 'screen-out',
};

/**
 * The plan for n cases, sized for n itself (D134) and yielding in D135's order: the cases at the template's rule
 * with the screen as in the template where that fits, else with the screen lower, else with it left out
 * (`limit` names the step); only where even that does not fit are the cases smaller than the rule (`plates`,
 * `bestOf` with the screen out), `fits` false where not even the least case fits.
 */
export function planRows(input: RowsInput, n: number): RowsPlan {
  const widest = widestPlate(input.fontPx, input.fit);
  const most = mostFor(input, n, widest);
  for (const step of STEPS) {
    const plan = largest({ ...input, step }, n, most);
    if (plan !== null && plan.box.picture >= most - 0.5) {
      return { ...plan, limit: LIMIT_OF[step] };
    }
  }
  return { ...bestOf(input, n, most), limit: 'plates' };
}

/** The plan for n cases up to `cap` with the screen out: the largest that fits; where none does, the largest at
 * which the idle rows hold and the front case with its labels and the owner tag still stand (D131), then the
 * largest at which they stand, then the largest at which the idle rows hold; else the least case. */
function bestOf(input: RowsInput, n: number, cap: number): RowsPlan {
  const out = (holds?: (plan: RowsPlan) => boolean): RowsPlan | null =>
    largest({ ...input, step: 'out' }, n, cap, holds);
  return (
    out() ??
    out((plan) => plan.rests && plan.stands) ??
    out((plan) => plan.stands) ??
    out((plan) => plan.rests) ??
    planWith({ ...input, step: 'out' }, n, TOKEN_LEAST - PICTURE_INSET, { lift: 0, drop: 0 })
  );
}
