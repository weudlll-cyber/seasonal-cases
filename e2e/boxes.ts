/**
 * @file   e2e/boxes.ts
 * @brief  The painted boxes the stage checks compare, and the four things they ask of two of them.
 *
 * Responsibility: `Box` is an element's painted rectangle (left, top, right, bottom); `px` writes a length in a
 *                 finding, `meet` says whether two boxes share more than a pixel each way, `overlap` says by how
 *                 much, `outsideOf` whether a part is past a wall by more than half a pixel. The reads that
 *                 produce boxes run in the page (./stageReads.ts) and cannot import this; the judging runs here.
 * Depends on:     nothing
 */
export interface Box {
  l: number;
  t: number;
  r: number;
  b: number;
}

export const px = (n: number): string => n.toFixed(1);

export const meet = (a: Box, b: Box): boolean =>
  Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1;

/** How far two boxes lie over each other, across and down: the px one of them is missing. */
export const overlap = (a: Box, b: Box): string =>
  `${px(Math.min(a.r, b.r) - Math.max(a.l, b.l))} x ${px(Math.min(a.b, b.b) - Math.max(a.t, b.t))} px`;

export const outsideOf = (p: Box, wall: Box): boolean =>
  p.l < wall.l - 0.5 || p.r > wall.r + 0.5 || p.t < wall.t - 0.5 || p.b > wall.b + 0.5;
