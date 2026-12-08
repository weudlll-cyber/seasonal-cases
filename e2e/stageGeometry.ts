/**
 * @file   e2e/stageGeometry.ts
 * @brief  The stage's geometry as the all-sizes test asserts it (D127, D128, D129): what covers what, where
 *         each plate stands, the rows' ends, the pill, the plates' ten characters, the arena's walls,
 *         scrolling, the owner tag's figure, and on a PC the template's lines and sizes.
 *
 * Responsibility: `stageFindings` reads the stage (./stageReads.ts: every case on the stage with its plate,
 *                 the case at the front with its label, pill and the owner badge, the set, the arena) and
 *                 returns, per assertion, the faults it found as short English lines; none means the
 *                 assertion holds. The template's checks are ./stageTemplate.ts's.
 * Depends on:     @playwright/test (types), ./stageReads.ts, ./stageTemplate.ts
 */
import type { Page } from '@playwright/test';

import {
  readArena,
  readCases,
  readFront,
  readSet,
  type ArenaRead,
  type Box,
  type CaseRead,
  type FrontRead,
  type Part,
  type SetRead,
} from './stageReads.js';
import { feetOf, frontOf, nameOf, screenOf } from './stageTemplate.js';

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
  // On a PC: the studio screen hidden, covered or its bottom off 0.24 to 0.30 H (D126, D129).
  readonly screen: string[];
  // On a PC: a row's feet more than 0.02 H off the template's line (D126).
  readonly feet: string[];
  // On a PC: the front case not 1.7 times a row case (10 % either way, D126).
  readonly front: string[];
  // On a PC: the owner tag's name larger than the lead size (D126).
  readonly name: string[];
}

const px = (n: number): string => n.toFixed(1);
const meet = (a: Box, b: Box): boolean =>
  Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1;
const outsideOf = (p: Box, wall: Box): boolean =>
  p.l < wall.l - 0.5 || p.r > wall.r + 0.5 || p.t < wall.t - 0.5 || p.b > wall.b + 0.5;

interface Item {
  readonly name: string;
  readonly parts: readonly Part[];
  // A case of the back row; the front case is neither.
  readonly back: boolean;
}

// In variant b (SC-N43) the front case's lid and artifact may lie over the dimmed back row.
const RISE = new Set(['lid', 'artifact', 'handle', 'latch']);
const allowed = (inLine: boolean, a: Item, p: Part, b: Item): boolean =>
  inLine && a.name === 'the front case' && RISE.has(p.what) && b.back;

/** Nothing of one item (a case, the front case) over anything of another. */
function coversOf(items: readonly Item[], inLine: boolean): string[] {
  const found: string[] = [];
  items.forEach((a, i) => {
    for (const b of items.slice(i + 1))
      for (const p of a.parts)
        for (const q of b.parts)
          if (meet(p.box, q.box) && !allowed(inLine, a, p, b) && !allowed(inLine, b, q, a))
            found.push(`${a.name} ${p.what} / ${b.name} ${q.what}`);
  });
  return found;
}

/** A row's cases beside `c` (the nearest on each side) that stand in the high plate line. */
function highNeighbours(c: CaseRead, cases: readonly CaseRead[]): Box[] {
  const mid = (b: Box): number => (b.l + b.r) / 2;
  const x = mid(c.picture ?? { l: 0, t: 0, r: 0, b: 0 });
  const row = cases
    .filter((o) => o !== c && o.back === c.back && o.picture !== null)
    .map((o) => o.picture ?? { l: 0, t: 0, r: 0, b: 0 });
  const left = row.filter((o) => mid(o) < x).sort((a, b) => mid(b) - mid(a))[0];
  const right = row.filter((o) => mid(o) > x).sort((a, b) => mid(a) - mid(b))[0];
  return [left, right].filter((o): o is Box => o !== undefined);
}

/**
 * Each plate directly under its own case (D129): centred on it, its top within 6 px under the case's foot; a
 * staggered row's low plate one plate height more, counted from the lower of its own and its neighbours'
 * feet: on a PC's arc the neighbour nearer the row's end stands lower, and the low plate keeps a plate line
 * under that neighbour's plate (./apps/web/src/stage/plates.ts).
 */
function underOf(cases: readonly CaseRead[], above: boolean): string[] {
  return cases.flatMap((c) => {
    const { picture: pic, plate: pb } = c;
    if (pic === null || pb === null) return [];
    if (above && c.back) return overOf(c, cases);
    const foot = c.low
      ? Math.max(pic.b, ...highNeighbours(c, cases).map((o) => o.b)) - pic.b + (pb.b - pb.t) + 2
      : 0;
    const dx = (pb.l + pb.r) / 2 - (pic.l + pic.r) / 2;
    const dy = pb.t - pic.b;
    const off = Math.abs(dx) > 1 || dy < -1 || dy > 6 + foot;
    return off ? [`case ${c.n}: dx ${px(dx)}, dy ${px(dy)}`] : [];
  });
}

/**
 * In the dev way "above" (SC-N43) a back-row plate directly over its case: centred on it, its bottom over the
 * case's picture and at most its opened reach (1.25 picture widths over the foot) and 6 px over it; a
 * staggered row's low plate one plate height higher, counted from the higher of its own and its neighbours'
 * feet (apps/web/src/stage/plates.ts mirrors the stagger).
 */
function overOf(c: CaseRead, cases: readonly CaseRead[]): string[] {
  const { picture: pic, plate: pb } = c;
  if (pic === null || pb === null) return [];
  const cw = pic.r - pic.l;
  const up = c.low
    ? pic.b - Math.min(pic.b, ...highNeighbours(c, cases).map((o) => o.b)) + (pb.b - pb.t) + 2
    : 0;
  const dx = (pb.l + pb.r) / 2 - (pic.l + pic.r) / 2;
  const rise = pic.b - pb.b;
  const off = Math.abs(dx) > 1 || pb.b > pic.t + 1 || rise > 1.25 * cw + 6 + up;
  return off ? [`case ${c.n} (over): dx ${px(dx)}, its bottom ${px(rise)} px over the foot`] : [];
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
  const { box: f } = figure;
  const { box: b } = badge;
  return outsideOf(f, b)
    ? [
        `the owner figure is not inside the tag: past its left ${px(b.l - f.l)}, top ${px(b.t - f.t)}, ` +
          `right ${px(f.r - b.r)}, bottom ${px(f.b - b.b)} px`,
      ]
    : [];
}

const NONE: Findings = {
  covers: [],
  under: [],
  ends: [],
  pill: [],
  ten: [],
  outside: [],
  scroll: [],
  tag: [],
  screen: [],
  feet: [],
  front: [],
  name: [],
};

/** Every fault of the stage as it stands now; `idle` while no case is at the front. */
export async function stageFindings(page: Page, pc: boolean, idle: boolean): Promise<Findings> {
  const cases = await readCases(page);
  const front = await readFront(page);
  const arena = await readArena(page, pc);
  if (arena === null) return { ...NONE, outside: ['no arena'] };
  const set = await readSet(page);
  const template = pc
    ? {
        screen: screenOf(set, arena, cases),
        feet: feetOf(cases, arena, { idle, set }),
        front: frontOf(set),
        name: nameOf(set),
      }
    : {};
  return { ...judged(pc, cases, { front, arena, set }), ...template };
}

function judged(
  pc: boolean,
  cases: readonly CaseRead[],
  at: { front: FrontRead; arena: ArenaRead; set: SetRead },
): Findings {
  const { front, arena, set } = at;
  const items: Item[] = [
    ...cases.map((c) => ({ name: `case ${c.n}`, parts: c.parts, back: c.back })),
    { name: 'the front case', parts: front.parts, back: false },
  ];
  const [aw = 0, ah = 0, pw = 0, ph = 0] = arena.over;
  return {
    ...NONE,
    covers: coversOf(items, pc && set.inLine),
    under: underOf(cases, pc && set.way === 'above'),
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
