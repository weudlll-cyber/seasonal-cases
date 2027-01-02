/**
 * @file   apps/web/src/stage/chatRoom.ts
 * @brief  The first step of giving way on the PC (D143): the chat strip shrinks before the studio screen
 *         does, never below the kit's least strip.
 *
 * Responsibility: pure. The stage sets the kit's docked strip at `CHAT_FULL` px (D134; the one place the number
 *                 stands, ../shell/Shell.tsx hands it to ../shell/shell.css as `--sc-chat-full`);
 *                 the kit's least is `DOCK_STRIP.least` (its css/dock.css clamps to it). The strip gives the
 *                 least of the steps at which the studio screen stands at its full height, else all of them;
 *                 after that the screen yields, then the cases (./rowsSearch.ts, D135). Knows no DOM:
 *                 ./useArenaLayout.ts measures the arena and sets the strip.
 * Depends on:     @seasonal/kit (DOCK_STRIP), ./rowsPlan.js (types), ./rowsScreen.js, ./rowsSearch.js
 */
import { DOCK_STRIP } from '@seasonal/kit';

import type { RowsPlan } from './rowsPlan.js';
import type { RowsInput } from './rowsTypes.js';
import { screenIsFull } from './rowsScreen.js';
import { planRows } from './rowsSearch.js';

export const CHAT_FULL = 120;
// The strip gives its room in steps of this many px: five steps from full to least.
const STEP = 4;

/** The plan and how many px the chat strip gives the stage for it. */
export interface Given {
  readonly plan: RowsPlan;
  readonly give: number;
}

/** The plan for n cases; `input.height` is the arena's height with the strip at `CHAT_FULL`. */
export function planWithChat(input: RowsInput, n: number): Given {
  const at = (k: number): Given => ({
    plan: planRows({ ...input, height: input.height + k * STEP }, n),
    give: k * STEP,
  });
  const full = at(0);
  if (screenIsFull(full.plan.shape)) return full;
  let [low, high] = [0, (CHAT_FULL - DOCK_STRIP.least) / STEP];
  let best = at(high);
  if (!screenIsFull(best.plan.shape)) return best;
  while (high - low > 1) {
    const mid = Math.floor((low + high) / 2);
    const next = at(mid);
    if (screenIsFull(next.plan.shape)) [high, best] = [mid, next];
    else low = mid;
  }
  return best;
}
