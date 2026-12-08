/**
 * @file   apps/web/src/stage/rowsSearch.ts
 * @brief  The search for the PC plan (D126, D129): the largest case at which ./rowsPlan.ts's plan fits, over
 *         the rows' plays.
 *
 * Responsibility: pure. `planRows` finds the largest case at which the plan fits, over the rows' plays
 *                 (`largest`), planned for max(N, 30) cases (D120); where even the least case does not fit,
 *                 the least case on the lines, `fits` false (its plan all the same).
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

/**
 * The plan with the largest case up to `cap` (picture width) that fits n cases, over every play: per play
 * `cap` itself where it fits (the template's rule, D131), else the largest by halving the steps of 0.5 px
 * between the least case and `cap`; null where none fits.
 */
function largest(input: RowsInput, n: number, cap: number): RowsPlan | null {
  const least = TOKEN_LEAST - PICTURE_INSET;
  const steps = Math.max(0, Math.floor((cap - least) / 0.5));
  let best: RowsPlan | null = null;
  for (const shift of playsOf(input.height)) {
    if (best !== null && best.box.picture >= cap - 1e-9) break;
    const at = (k: number): RowsPlan => planWith(input, n, least + 0.5 * k, shift);
    const top = planWith(input, n, Math.max(least, cap), shift);
    if (top.fits) {
      if (best === null || top.box.picture > best.box.picture + 1e-9) best = top;
      continue;
    }
    let lo = at(0);
    if (!lo.fits) continue;
    let [low, high] = [0, steps + 1];
    while (high - low > 1) {
      const mid = Math.floor((low + high) / 2);
      const plan = at(mid);
      if (plan.fits) [low, lo] = [mid, plan];
      else high = mid;
    }
    if (best === null || lo.box.picture > best.box.picture + 1e-9) best = lo;
  }
  return best;
}

/** The plan for n cases; `sizeFor` is the count every size is planned for at least (30, D120): where
 * max(n, `sizeFor`) cases fit, n cases are no larger than they; where even the least case does not fit n, the
 * least case on the lines, `fits` false. */
export function planRows(input: RowsInput, n: number, sizeFor = 30): RowsPlan {
  const widest = widestPlate(input.fontPx, input.fit);
  const m = Math.max(n, sizeFor);
  const most = mostFor(input, m, widest);
  const forM = m === n ? null : largest(input, m, most);
  const plan = largest(input, n, forM?.box.picture ?? most);
  return plan ?? planWith(input, n, TOKEN_LEAST - PICTURE_INSET, { lift: 0, drop: 0 });
}
