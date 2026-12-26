/**
 * @file   apps/web/src/stage/arenaReading.ts
 * @brief  What the stage's screen is now, as ./useArenaLayout.ts plans for it.
 *
 * Responsibility: take the arena's box, the screen's fit scale and on a phone the height in sight from the kit
 *                 (`useDrawingBox`; less what stands above the stage in the docked screen), read the root font and the front case's text parts, and on a PC
 *                 take the arena's height with the chat strip at its full height (D143, ./chatRoom.ts). Gives
 *                 one key that changes when a plan would.
 * Depends on:     @seasonal/kit (+ /react types), ./chatRoom.js, ./frontBox.js, ./frontGhost.js
 */
import { dockStripHeight } from '@seasonal/kit';
import type { useDrawingBox } from '@seasonal/kit/react';

import { CHAT_FULL } from './chatRoom.js';
import { DEFAULT_PARTS, type FrontParts } from './frontBox.js';
import { measureFrontParts } from './frontGhost.js';

// The scrollbar's width is always kept free, so the layout does not flip when one appears.
const SCROLLBAR = 17;

/** The arena as the kit measures it (`useDrawingBox`). */
export type ArenaBox = NonNullable<ReturnType<typeof useDrawingBox>['box']>;

export interface Reading {
  readonly width: number;
  readonly height: number;
  // The scrollbar's width kept free: a phone's, else 0.
  readonly reserve: number;
  readonly fontPx: number;
  readonly fit: number;
  // On a phone: the screen's height in sight under the prize row, for the front case; else null.
  readonly free: number | null;
  // The text parts of the front case, as the page's CSS sizes them.
  readonly parts: FrontParts;
  readonly key: string;
}

/** What the chat strip gives the stage now, px (D143, ./chatRoom.ts; the kit's "choosing the strip height
 * before a plan"). It goes with the arena's height read at the same moment (`read`): the kit's box may have
 * been measured before the strip was last set, and the two would not belong together. */
function stripGives(scroller: HTMLElement): number {
  const shell = scroller.closest<HTMLElement>('.shell') ?? undefined;
  return CHAT_FULL - dockStripHeight(window.innerHeight, shell);
}

/** What stands above the stage in the docked screen's content (the host bar, the prize row, the screen's
 * padding), px: the part of `box.inSight` the stage does not have. Scroll-free: the screens' scroll offsets
 * are added back. */
function above(stage: HTMLElement): number {
  const main = stage.closest<HTMLElement>('.sk-docked-main');
  const screen = stage.closest<HTMLElement>('.stage-screen');
  if (main === null || screen === null) return stage.offsetTop;
  const top = stage.getBoundingClientRect().top - main.getBoundingClientRect().top - main.clientTop;
  return Math.round(top + main.scrollTop + screen.scrollTop);
}

/** What the screen is now, or null where there is nothing to measure. */
export function read(
  scroller: HTMLElement,
  box: ArenaBox,
  count: number,
  phone: boolean,
): Reading | null {
  // Only a phone's arena scrolls (down); the PC arena never does, so its whole box is planned (D120).
  const reserve = phone ? SCROLLBAR : 0;
  const width = box.width - reserve;
  const stage = scroller.closest<HTMLElement>('.stage');
  if (width <= 0 || stage === null) return null;
  // A phone's room in sight under what stands above the stage: the kit's `inSight` (a PC does not need it).
  const left = phone ? box.inSight - above(stage) : 0;
  // A phone's rows take the height they need: the screen scrolls (./phonePlan.ts). A PC's arena height is
  // the one with the strip at its full height: the arena's height as it is now less what the strip gives as
  // it is now. The kit's `box.height` may come from before the strip was last set (a plan made for another
  // window sets it), and then the two would not belong together: the plan would be one strip too high.
  const height = phone ? left : scroller.clientHeight - stripGives(scroller);
  if (height <= 0) return null;
  const fontPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const { fit } = box;
  const free = phone ? left : null;
  const parts = measureFrontParts(stage) ?? DEFAULT_PARTS;
  const { gem, label, meaning, badge, badgeW } = parts;
  const key = [
    count,
    phone,
    width,
    height,
    fontPx,
    fit,
    free,
    gem,
    label,
    meaning,
    badge,
    badgeW,
  ].join(':');
  return { width, height, reserve, fontPx, fit, free, parts, key };
}
