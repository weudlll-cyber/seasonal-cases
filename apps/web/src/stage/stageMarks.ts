/**
 * @file   apps/web/src/stage/stageMarks.ts
 * @brief  What the plan writes outside the cases: the front case's and the owner tag's places on the stage
 *         and the chat strip's height on the shell.
 *
 * Responsibility: DOM writes only. `placeFront` sets the front case's width and column (./front.css),
 *                 `placeTag` the owner tag's box (./ownerBadge.css); `giveChat` sets
 *                 the kit's docked strip lower than the stage's own where the stage lacks height (D143,
 *                 ./chatRoom.ts) and takes it back.
 * Depends on:     ./chatRoom.js, ./ownerTag.js (type)
 */
import { CHAT_FULL } from './chatRoom.js';
import type { TagBox } from './ownerTag.js';

const TAG_VARS = ['--tag-bottom', '--tag-end', '--tag-width'] as const;

/** The owner tag's box as the stage's `--tag-bottom` (px over the arena's bottom), `--tag-end` (its right end,
 * px from the arena's left) and `--tag-width` (./ownerBadge.css); none on a phone. */
export function placeTag(stage: HTMLElement, tag: TagBox | null, height: number): void {
  if (tag === null) {
    for (const v of TAG_VARS) stage.style.removeProperty(v);
    return;
  }
  const px = (n: number): string => `${String(Math.round(n))}px`;
  stage.style.setProperty('--tag-bottom', px(height - tag.y1));
  stage.style.setProperty('--tag-end', px(tag.x1));
  stage.style.setProperty('--tag-width', px(tag.x1 - tag.x0));
}

/** The front case's width and, on a PC, its column's place (./front.css; a phone's stands in the page's flow). */
export function placeFront(
  stage: HTMLElement | null,
  front: number,
  frontBottom: number | null,
): void {
  stage?.style.setProperty('--front-cw', `${String(Math.round(front))}px`);
  if (frontBottom === null) stage?.style.removeProperty('--front-bottom');
  else stage?.style.setProperty('--front-bottom', `${String(Math.round(frontBottom))}px`);
}

/** Sets the kit's docked strip `give` px lower than the stage's own (D134, D143); 0 takes it back. */
export function giveChat(stage: Element | null, give: number): void {
  const shell = stage?.closest<HTMLElement>('.shell');
  if (shell === null || shell === undefined) return;
  if (give === 0) shell.style.removeProperty('--sk-dock-strip-height');
  else shell.style.setProperty('--sk-dock-strip-height', `${String(CHAT_FULL - give)}px`);
}
