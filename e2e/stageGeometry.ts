/**
 * @file   e2e/stageGeometry.ts
 * @brief  The stage's geometry as the all-sizes test asserts it (D127, D128): what covers what, where each
 *         plate stands, the rows' ends, the pill, the plates' ten characters, the arena's walls, scrolling,
 *         the owner tag's figure.
 *
 * Responsibility: `stageFindings` reads the stage (./stageReads.ts: every case on the stage with its plate,
 *                 the case at the front with its label, pill and the owner badge, the arena) and returns, per
 *                 assertion, the faults it found as short English lines; none means the assertion holds.
 * Depends on:     @playwright/test (types), ./stageReads.ts
 */
import type { Page } from '@playwright/test';

import {
  readArena,
  readCases,
  readFront,
  type ArenaRead,
  type Box,
  type CaseRead,
  type FrontRead,
  type Part,
} from './stageReads.js';

export interface Findings {
  // A case, lid, artifact, plate, pill, label or badge over another case or plate.
  readonly covers: string[];
  // An owner plate not directly under its own case (D127, D128).
  readonly under: string[];
  // On a PC: a row whose outermost cases are not at its span's ends (D127).
  readonly ends: string[];
  // The meaning's pill taller than the label (SC-N40).
  readonly pill: string[];
  // A plate showing fewer than ten characters of its name (D128).
  readonly ten: string[];
  // A part cut by or outside the arena (the case at the front: the stage).
  readonly outside: string[];
  // On a PC: the arena or the page scrolls (D120).
  readonly scroll: string[];
  // The owner tag without its owner's whole figure, or the figure not inside the tag (D128).
  readonly tag: string[];
}

const px = (n: number): string => n.toFixed(1);
const meet = (a: Box, b: Box): boolean =>
  Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1;
const outsideOf = (p: Box, wall: Box): boolean =>
  p.l < wall.l - 0.5 || p.r > wall.r + 0.5 || p.t < wall.t - 0.5 || p.b > wall.b + 0.5;

/** Nothing of one item (a case, the front case) over anything of another. */
function coversOf(items: readonly { name: string; parts: readonly Part[] }[]): string[] {
  const found: string[] = [];
  items.forEach((a, i) => {
    for (const b of items.slice(i + 1))
      for (const p of a.parts)
        for (const q of b.parts)
          if (meet(p.box, q.box)) found.push(`${a.name} ${p.what} / ${b.name} ${q.what}`);
  });
  return found;
}

/**
 * Each plate directly under its own case: centred on it, its top under the case's foot and at most 0.15
 * closed heights below it (D127); where its row's arc puts a neighbour it reaches under lower, under that
 * neighbour's foot, and in a staggered row's low line a plate line and its gap more (D128).
 */
function underOf(cases: readonly CaseRead[]): string[] {
  return cases.flatMap((c) => {
    const { picture: pic, plate: pb } = c;
    if (pic === null || pb === null) return [];
    const cw = pic.r - pic.l;
    const low = c.low ? 2 * (pb.b - pb.t + 2) : 0;
    const arc = cases
      .filter((o) => o !== c && o.back === c.back && o.picture !== null)
      .map((o) => o.picture ?? pic)
      .filter((o) => o.l < pb.r && o.r > pb.l && Math.abs(o.b - pic.b) < 0.5 * cw)
      .reduce((m, o) => Math.max(m, o.b - pic.b), 0);
    const dx = (pb.l + pb.r) / 2 - (pic.l + pic.r) / 2;
    const dy = pb.t - pic.b;
    const off = Math.abs(dx) > 1 || dy < -1 || dy > 0.15 * 0.75 * cw + arc + low + 1;
    return off ? [`case ${c.n}: dx ${px(dx)}, dy ${px(dy)}`] : [];
  });
}

/**
 * On a PC, the outermost cases at their rows' spans' ends (0.84 and 0.90 of the width, D127), which keep half
 * an owner plate (8.2 em of its text, ./apps/web/src/stage/caseBox.ts) from the walls (D128).
 */
function endsOf(cases: readonly CaseRead[], arena: ArenaRead): string[] {
  const { box } = arena;
  const mid = (box.l + box.r) / 2;
  const width = box.r - box.l;
  const widest = Math.round(8.2 * arena.plateFont);
  return (
    [
      ['back', 0.84],
      ['front', 0.9],
    ] as const
  ).flatMap(([row, share]) => {
    const xs = cases
      .filter((c) => c.back === (row === 'back') && c.picture !== null)
      .map((c) => ((c.picture?.l ?? 0) + (c.picture?.r ?? 0)) / 2);
    if (xs.length < 2) return [];
    const half = Math.min((share * width) / 2, width / 2 - widest / 2 - 1);
    const off = Math.max(
      Math.abs(Math.min(...xs) - (mid - half)),
      Math.abs(Math.max(...xs) - (mid + half)),
    );
    return off > 1 ? [`${row} row ${px(off)} px from its ends`] : [];
  });
}

/** How far an opened case's lid or artifact reaches above its picture's box, in picture widths: the most of
 * any case on the stage (the plans keep `LID_RISE` for it, ./apps/web/src/stage/caseBox.ts). */
function riseOf(cases: readonly CaseRead[]): number {
  return cases.reduce((most, c) => {
    const pic = c.picture;
    if (pic === null) return most;
    const top = Math.min(
      ...c.parts.filter((p) => p.what === 'lid' || p.what === 'artifact').map((p) => p.box.t),
    );
    return Number.isFinite(top) ? Math.max(most, (pic.t - top) / (pic.r - pic.l)) : most;
  }, 0);
}

/** The pill no taller than the label. */
function pillOf(front: FrontRead): string[] {
  const label = front.parts.find((p) => p.what === 'label');
  const pill = front.parts.find((p) => p.what === 'pill');
  if (label === undefined || pill === undefined) return [];
  const lh = label.box.b - label.box.t;
  const ph = pill.box.b - pill.box.t;
  return ph > lh + 0.5 ? [`pill ${px(ph)} px, label ${px(lh)} px`] : [];
}

/** Where the owner tag shows, the owner's whole figure drawn inside it. */
function tagOf(front: FrontRead): string[] {
  const badge = front.parts.find((p) => p.what === 'badge');
  if (badge === undefined) return [];
  const figure = front.parts.find((p) => p.what === 'figure');
  if (figure === undefined) return ['the owner tag shows no owner figure'];
  return outsideOf(figure.box, badge.box) ? ['the owner figure is not inside the tag'] : [];
}

/** Every fault of the stage as it stands now, and how far its opened cases reach above their pictures. */
export async function stageFindings(
  page: Page,
  pc: boolean,
): Promise<{ findings: Findings; rise: number }> {
  const cases = await readCases(page);
  return { findings: await judged(page, pc, cases), rise: riseOf(cases) };
}

async function judged(page: Page, pc: boolean, cases: readonly CaseRead[]): Promise<Findings> {
  const front = await readFront(page);
  const arena = await readArena(page, pc);
  if (arena === null) {
    return {
      covers: [],
      under: [],
      ends: [],
      pill: [],
      ten: [],
      outside: ['no arena'],
      scroll: [],
      tag: [],
    };
  }
  const items = [
    ...cases.map((c) => ({ name: `case ${c.n}`, parts: c.parts })),
    { name: 'the front case', parts: front.parts },
  ];
  const [aw = 0, ah = 0, pw = 0, ph = 0] = arena.over;
  return {
    covers: coversOf(items),
    under: underOf(cases),
    ends: pc ? endsOf(cases, arena) : [],
    pill: pillOf(front),
    ten: cases.flatMap((c) =>
      c.ten !== null && c.ten.has + 0.5 < c.ten.need
        ? [`case ${c.n}: ${px(c.ten.has)} of ${px(c.ten.need)} px`]
        : [],
    ),
    outside: [
      ...cases.flatMap((c) =>
        c.parts
          .filter((p) => outsideOf(p.box, arena.box))
          .map((p) => `case ${c.n} ${p.what} (top ${px(p.box.t - arena.box.t)} px)`),
      ),
      ...front.parts.filter((p) => outsideOf(p.box, front.stage)).map((p) => `front ${p.what}`),
    ],
    scroll:
      pc && arena.over.some((o) => o > 0)
        ? [`arena ${px(aw)}x${px(ah)}, page ${px(pw)}x${px(ph)}`]
        : [],
    tag: tagOf(front),
  };
}
