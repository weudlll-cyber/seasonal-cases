/**
 * @file   apps/web/src/stage/arenaReading.ts
 * @brief  What the stage's screen is now, as ./useArenaLayout.ts plans for it.
 *
 * Responsibility: read the arena's box (on a phone its width and the screen's height in sight), the root font, the
 *                 screen's fit scale and the front case's text parts; on a PC set the owner tag's medal
 *                 (`--tag-medal`, D131) before the tag is measured at it, and take the arena's height with the
 *                 chat strip at its full height (D143, ./chatRoom.ts). Gives one key that changes when a plan would.
 * Depends on:     @seasonal/kit, ./chatRoom.js, ./frontBox.js, ./frontGhost.js, ./ownerTag.js
 */
import { dockStripHeight } from '@seasonal/kit';

import { CHAT_FULL } from './chatRoom.js';
import { DEFAULT_PARTS, type FrontParts } from './frontBox.js';
import { measureFrontParts } from './frontGhost.js';
import { tagMedal } from './ownerTag.js';

// The scrollbar's width is always kept free, so the layout does not flip when one appears.
const SCROLLBAR = 17;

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

/** A PC's arena height with the chat strip at its full height: what the strip gives now is taken off (D143,
 * ./chatRoom.ts; the kit's "choosing the strip height before a plan"). */
function fullStripHeight(scroller: HTMLElement): number {
  const shell = scroller.closest<HTMLElement>('.shell') ?? undefined;
  return scroller.offsetHeight - (CHAT_FULL - dockStripHeight(window.innerHeight, shell));
}

/** What the screen is now, or null where there is nothing to measure. */
export function read(scroller: HTMLElement, count: number, phone: boolean): Reading | null {
  // Only a phone's arena scrolls (down); the PC arena never does, so its whole box is planned (D120).
  const reserve = phone ? SCROLLBAR : 0;
  const width = scroller.offsetWidth - reserve;
  const screen = scroller.closest<HTMLElement>('.stage-screen');
  const stage = scroller.closest<HTMLElement>('.stage');
  if (width <= 0 || screen === null || stage === null) return null;
  const left = Math.round(screen.clientHeight - stage.offsetTop);
  // A phone's rows take the height they need: the screen scrolls (./phonePlan.ts).
  const height = phone ? left : fullStripHeight(scroller);
  if (height <= 0) return null;
  const fontPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const fit = parseFloat(getComputedStyle(scroller).getPropertyValue('--fit')) || 1;
  const free = phone ? left : null;
  // The owner tag's medal on a PC (D131, ./ownerTag.ts), set before the tag is measured at it.
  if (phone) stage.style.removeProperty('--tag-medal');
  else stage.style.setProperty('--tag-medal', `${String(tagMedal(height))}px`);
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
