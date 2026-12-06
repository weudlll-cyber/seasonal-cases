/**
 * @file   e2e/sweepPart.ts
 * @brief  Which of the screens spec's walks one part of a sweep in parts takes (SC-N35).
 *
 * Responsibility: `SK_SWEEP_SHARD` is `i/n` (the sweep workflow's matrix, kit v0.54.0). The kit's
 *                 `sweep` divides the screens of ONE call among the parts, but this spec calls it once
 *                 per screen, between steps that carry the show's state forward: a part would find one
 *                 screen in each call, and parts 2 and 3 none (the kit refuses a part without a screen).
 *                 So the spec counts its own walks and takes walk k in part `k mod n + 1`, the kit's
 *                 own rule, and hands the kit no part (`shard: ''`). Every part still runs the steps
 *                 and takes the pictures; only the walks, which are the hour, are divided. A text that
 *                 is not `i/n` is refused, as the kit does; unset or empty, every walk.
 * Depends on:     nothing
 */

export interface SweepPart {
  readonly index: number; // 1-based
  readonly of: number;
}

const PART = /^(\d{1,3})\/(\d{1,3})$/;

/** The part named by `text` (`i/n`), or undefined for the whole walk. */
export function parsePart(text: string | undefined): SweepPart | undefined {
  if (text === undefined || text === '') return undefined;
  const match = PART.exec(text);
  const index = Number(match?.[1]);
  const of = Number(match?.[2]);
  if (match === null || index < 1 || index > of) {
    throw new Error(`the sweep part "${text}" is not i/n with 1 <= i <= n`);
  }
  return { index, of };
}

/** Whether walk number `k` (from 0, in the order of the spec) belongs to `part`. */
export function takesWalk(part: SweepPart | undefined, k: number): boolean {
  return part === undefined || k % part.of === part.index - 1;
}
