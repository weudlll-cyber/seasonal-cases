/**
 * @file   apps/web/src/stage/rowsScreen.ts
 * @brief  The room of the studio screen on the PC's wall (D135, D143): how low it may end at each step, how
 *         low the back row's opened lids let it end, and whether it stands at its full height.
 *
 * Responsibility: pure. The screen is shown at least at half its full height (`SCREEN_FLOOR`) or not at all;
 *                 its full height is the template's room, from 0.045 to 0.30 of the arena (`screenFull`,
 *                 ./rowsShape.ts). Knows no DOM.
 * Depends on:     ./spots.js (types), ./caseBox.js, ./rowsShape.js, ./rowsPlan.js (types)
 */
import type { Spot } from './spots.js';
import { footOf, LID_HALF, type Box } from './caseBox.js';
import { AT, SCREEN_FLOOR, screenFull, screenHalf, type StageShape } from './rowsShape.js';
import type { RowsInput } from './rowsPlan.js';

/** How the studio screen stands (D135): `full` as in the template (bottom 0.26 H least, 0.30 H most), `lower`
 * down to half its full height (D143), `out` not drawn (the wall, lights and side walls stay). */
export type ScreenStep = 'full' | 'lower' | 'out';

/** Why the cases are the size they are (D133, D135): `rule` the template's rule with the screen as in the
 * template; `screen-lower` and `screen-out` the rule kept by the screen yielding; `plates` the cases below the
 * rule after the screen left (the plates, ajar lids and front case need more room than the rule leaves). */
export type Limit = 'rule' | 'screen-lower' | 'screen-out' | 'plates';

// The screen keeps this far (px) over the back row's opened lids.
const SCREEN_GAP = 4;

/** The least the screen's bottom may be (px from the arena's top) at a step: the template's 0.26 H, half the
 * full screen (D143), or none (D135). */
export function screenLeast(h: number, step: ScreenStep): number {
  if (step === 'full') return AT.screenLeast * h;
  return step === 'lower' ? AT.screenTop * h + SCREEN_FLOOR * screenFull(h) : 0;
}

/** The back row's highest opened lid, px from the arena's top. */
export const backTop = (back: readonly Spot[], box: Box): number =>
  Math.min(...back.map((s) => footOf(s.y, box) - box.reach));

/** The lowest the screen may end, px: `SCREEN_GAP` over the back row's opened lids under it. Where the screen is
 * left out, the back row may rise to where the screen would begin (`AT.screenTop`). */
export function screenRoom(input: RowsInput, back: readonly Spot[], box: Box): number {
  const { width: w } = input;
  if (input.step === 'out') return backTop(back, box) - AT.screenTop * input.height;
  const reach = screenHalf(w) + LID_HALF * box.picture;
  const under = back.filter((s) => Math.abs(s.x - w / 2) < reach);
  return backTop(under, box) - SCREEN_GAP;
}

/** Whether the screen stands at its full height (to half a px): then the chat strip gives no room (D143). */
export const screenIsFull = (shape: StageShape): boolean =>
  shape.screenBottom - shape.screenTop >= screenFull(shape.height) - 0.5;
