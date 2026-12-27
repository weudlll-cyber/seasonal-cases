/**
 * @file   e2e/stagePlates.ts
 * @brief  Where each owner plate stands under its case, as the all-sizes test asserts it (D127, D129, D133).
 *
 * Responsibility: `underOf` takes the reads of ./stageReads.ts and returns the plates not directly under
 *                 their own case as short English lines; none means they all are. Split from
 *                 ./stageGeometry.ts, which judges the rest.
 * Depends on:     ./boxes.ts, ./stageReads.ts (types)
 */
import { plateLine } from '../apps/web/src/stage/caseBox.js';
import { LOW_GAP } from '../apps/web/src/stage/plates.js';
import { px, type Box } from './boxes.js';
import type { CaseRead } from './stageReads.js';

/** How many cases on each side of one the plates' stagger reaches: a plate of the third level asks of one of the
 * second, up to two cases away, which asks of one of the first, up to two cases further (D133). */
const REACH_CASES = 4;

/** The pictures of a row's cases beside `c`, up to `REACH_CASES` on each side. */
function neighbours(c: CaseRead, cases: readonly CaseRead[]): Box[] {
  const mid = (b: Box): number => (b.l + b.r) / 2;
  const x = mid(c.picture ?? { l: 0, t: 0, r: 0, b: 0 });
  const row = cases
    .filter((o) => o !== c && o.back === c.back && o.picture !== null)
    .map((o) => o.picture ?? { l: 0, t: 0, r: 0, b: 0 });
  const left = row.filter((o) => mid(o) < x).sort((a, b) => mid(b) - mid(a));
  const right = row.filter((o) => mid(o) > x).sort((a, b) => mid(a) - mid(b));
  return [...left.slice(0, REACH_CASES), ...right.slice(0, REACH_CASES)];
}

/**
 * Each plate directly under its own case (D129, D133): centred on it, its top within 6 px under the case's
 * foot; a staggered row's plate of level k k plate heights and 2 px more (and 2 px of play per level), and on a PC's arc as far more as its
 * neighbours up to four cases away hang lower (./apps/web/src/stage/plates.ts: the plates keep a plate line
 * under the plates above them and under the lower neighbours' bodies).
 */
export function underOf(cases: readonly CaseRead[], plateFont: number): string[] {
  // One level: the plate line and the gap under it (./apps/web/src/stage/plates.ts `lowDrop`).
  const step = plateLine(plateFont) + LOW_GAP;
  return cases.flatMap((c) => {
    const { picture: pic, plate: pb } = c;
    if (pic === null || pb === null) return [];
    const fall = Math.max(pic.b, ...neighbours(c, cases).map((o) => o.b)) - pic.b;
    // Each hop of the stagger's asking adds the 2 px play the body clearance keeps (`LOW_GAP`, D134).
    const allowed = 6 + fall + c.level * step + LOW_GAP * (c.level + 1);
    const dx = (pb.l + pb.r) / 2 - (pic.l + pic.r) / 2;
    const dy = pb.t - pic.b;
    const off = Math.abs(dx) > 1 || dy < -1 || dy > allowed;
    return off ? [`case ${c.n}: dx ${px(dx)}, dy ${px(dy)}`] : [];
  });
}
