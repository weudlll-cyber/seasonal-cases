/**
 * @file   apps/web/src/stage/rowsPlan.test.ts
 * @brief  Tests the PC stage of design F (D126 to D131) at the PC sweep sizes' arenas, for 2 to the most
 *         cases (`CASES_RANGE.max`, 36): every case opened at once, its ajar lid included, and every
 *         plate (the staggered rows' low ones too) inside the arena and clear of every other case and plate,
 *         and of the front case's body, label and meaning and of the owner tag, wherever the plan says it
 *         fits (at the owner's 1920x950 for 12, 24 and 30 cases); both rows on the template's lines within
 *         their play; the screen between 0.26 H and 0.30 H, clear of the back row; the case at the template's
 *         rule where that fits; the front case 1.7 row cases, its body on the floor in front of the front
 *         row's feet line or, where that floor is too low, up into the front row with its labels inside the
 *         arena (D133); the back row never moves, the front row only where the floor is not enough and
 *         no further than needed; the tag beside the front case; fewer cases spread over the full spans,
 *         which keep half a plate from the walls; more cases are never larger.
 */
import { CASES_RANGE } from '@sc/contracts';
import { describe, expect, it, vi } from 'vitest';

import {
  CASE_RATIO,
  footOf,
  LID_HALF,
  PICTURE_INSET,
  TOKEN_LEAST,
  widestPlate,
  type Box,
} from './caseBox.js';
import { DEFAULT_PARTS, FRONT_FACE } from './frontBox.js';
import { PC_LEVELS, PLATE_APART, plateLevels, platesFor, type PlateSlot } from './plates.js';
import { mostFor, planWith, type RowsInput, type RowsPlan } from './rowsPlan.js';
import { lidsOf, reachInto, undersOf } from './rowsRoom.js';
import { planRows } from './rowsSearch.js';
import { bottomLeast, FRONT_TIMES } from './rowsShift.js';
import { AT, footLine, LINE_PLAY, rowCounts, screenHalf, spanOf, spread } from './rowsShape.js';
import type { Block, Spot } from './spots.js';

// The arenas of the PC sweep sizes (website mode with the dock: 1920x950, 1280x720, 1024x600, 900x800,
// measured on rc.36 and with the slim prize row of ten prizes, D126: 900x800's takes two lines) and of
// 1920x1080, each also 30 px higher.
const MEASURED = [
  [1855, 453],
  [1215, 339],
  [950, 223],
  [847, 319],
  [1854, 491],
  [1214, 351],
  [965, 231],
  [846, 242],
  [1855, 584],
] as const;
const ARENAS = MEASURED.flatMap(([w, h]) => [
  { width: w, height: h },
  { width: w, height: h + 30 },
]);
// The case maximum (@sc/contracts `CASES_RANGE`, SC-N39 piece 5).
const MOST = CASES_RANGE.max;
const WIDEST = widestPlate(16, 1);

// Thirty-five counts, each with its plates laid twice: slow under load.
vi.setConfig({ testTimeout: 240000 });

const inputOf = (a: { width: number; height: number }): RowsInput => ({
  ...a,
  fontPx: 16,
  fit: 1,
  ratio: CASE_RATIO,
  parts: DEFAULT_PARTS,
});

interface Rect {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

const meets = (a: Rect, b: Rect): boolean =>
  a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;

/** An opened case: its painted width (the front under the perspective) from its lid's top to its foot. */
const openRect = (s: Spot, box: Box): Rect => {
  const foot = footOf(s.y, box);
  return {
    x0: s.x - LID_HALF * box.picture,
    x1: s.x + LID_HALF * box.picture,
    y0: foot - box.reach,
    y1: foot,
  };
};

const plateRect = (s: Spot, box: Box, p: PlateSlot): Rect => {
  const top = s.y - box.h / 2 + box.stand + p.dy;
  return { x0: s.x - p.width / 2, x1: s.x + p.width / 2, y0: top, y1: top + box.plate };
};

const blockRect = (b: Block, height: number): Rect => ({
  x0: b.x0,
  x1: b.x1,
  y0: height - b.bottom - b.height,
  y1: height - b.bottom,
});

/** The front case's body and its label and meaning: what no case or plate may meet (D131); its lid and risen
 * artifact may lie over the dimmed rows. */
const frontRects = (plan: RowsPlan, height: number): Rect[] => [
  blockRect(plan.frontAt.body, height),
  blockRect(plan.frontAt.lower, height),
];

/** The cases and plates of the front row moved out by `c` from the middle, each on its line (`at`: the
 * plan's front row's feet). */
function movedRects(plan: RowsPlan, a: { width: number; height: number }, c: number): Rect[] {
  const halfF = spanOf(a.width, 'front', WIDEST);
  const line = footLine(a.height, AT.frontFoot, halfF);
  const { box } = plan;
  const spots = spread(plan.idle.slice(plan.back), a.width / 2, halfF, c).map((s) => ({
    x: s.x,
    y: line(s.x - a.width / 2) + plan.shift.drop - box.pictureH + box.h / 2,
  }));
  const levels = plan.levels.slice(plan.back);
  const room = { width: a.width, height: Number.POSITIVE_INFINITY, blocks: [] };
  const plates = platesFor(spots, box, room, { widest: WIDEST, levels });
  return spots.flatMap((s, i) => [
    openRect(s, box),
    plateRect(s, box, plates[i] ?? { width: 0, dy: 0, level: 0, low: false }),
  ]);
}

/** Every pair of rects, one from each list, apart. */
function expectApart(a: readonly Rect[], b: readonly Rect[], what: string): void {
  for (const p of a) for (const q of b) expect(meets(p, q), what).toBe(false);
}

/** Every rect apart from every other in the list, but each from its own case's (`owner`). */
function expectAllApart(rects: readonly { r: Rect; owner: number }[]): void {
  rects.forEach((a, i) => {
    rects.slice(i + 1).forEach((b) => {
      if (a.owner !== b.owner)
        expect(meets(a.r, b.r), `${String(a.owner)} / ${String(b.owner)}`).toBe(false);
    });
  });
}

describe('the rows', () => {
  it('put 14 of 30 cases in the back row', () => {
    expect(rowCounts(30)).toEqual({ back: 14, front: 16 });
    for (const n of [1, 7, 31, 60]) {
      const c = rowCounts(n);
      expect(c.back + c.front).toBe(n);
    }
  });

  it('move the front row out from the middle in its own order', () => {
    const spots = [-300, -100, -10, 10, 100, 300].map((x) => ({ x: 500 + x, y: 0 }));
    const xs = spread(spots, 500, 300, 120).map((s) => s.x - 500);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    xs.forEach((x) => {
      expect(Math.abs(x)).toBeGreaterThanOrEqual(120);
      expect(Math.abs(x)).toBeLessThanOrEqual(300);
    });
  });
});

describe.each(ARENAS)('the stage of $width x $height', (a) => {
  const input = inputOf(a);

  it('keeps every case opened and every plate apart and inside where it fits, idle and held', () => {
    for (let n = 2; n <= MOST; n += 1) {
      const plan = planRows(input, n);
      // The owner's main size fits the shows of the all-sizes test (D129).
      if (a.width > 1800 && a.height >= 491 && [12, 24, 30].includes(n)) {
        expect(plan.fits, `${String(n)} cases fit`).toBe(true);
      }
      if (!plan.fits) continue;
      // Held, the front case and the owner tag may lie over the dimmed rows; the rows' own cases and plates
      // stay apart and whole (D131, 2026-12-08).
      for (const spots of [plan.idle, plan.held]) {
        const room = { width: a.width, height: a.height, blocks: [] };
        const plates = platesFor(spots, plan.box, room, { widest: WIDEST, levels: plan.levels });
        const rects = spots.flatMap((s, i) => [
          { r: openRect(s, plan.box), owner: i },
          {
            r: plateRect(s, plan.box, plates[i] ?? { width: 0, dy: 0, level: 0, low: false }),
            owner: i,
          },
        ]);
        expectAllApart(rects);
        plates.forEach((p) => {
          expect(p.width).toBeGreaterThanOrEqual(WIDEST);
        });
        rects.forEach(({ r }) => {
          expect(r.x0).toBeGreaterThanOrEqual(-0.5);
          expect(r.x1).toBeLessThanOrEqual(a.width + 0.5);
          expect(r.y0).toBeGreaterThanOrEqual(-0.5);
          expect(r.y1).toBeLessThanOrEqual(a.height + 0.5);
        });
      }
    }
  });

  it('keeps both rows on their lines or parted, the screen clear of the back row; the front case 1.7 row cases', () => {
    for (const n of [2, 13, 30, MOST]) {
      const plan = planRows(input, n);
      const { lift, drop } = plan.shift;
      const play = LINE_PLAY * a.height + 1e-9;
      // The lines are the least distance (D130): the back row only higher, the front row lower but for the
      // play; the part beyond the play keeps the screen at 0.26 H.
      expect(lift).toBeGreaterThanOrEqual(0);
      expect(drop).toBeGreaterThanOrEqual(-play);
      // (the screen yields first where the rule needs the room, D135: only a full screen keeps 0.26 H)
      if (lift > play && plan.screen === 'full')
        expect(plan.shape.screenBottom).toBeGreaterThanOrEqual(AT.screenLeast * a.height - 1e-6);
      // The screen ends between 0.26 H and 0.30 H where the plan fits, over every back-row lid under it.
      const { screenBottom } = plan.shape;
      expect(screenBottom).toBeLessThanOrEqual(AT.screenMost * a.height + 1e-9);
      if (plan.fits && plan.screen === 'full')
        expect(screenBottom).toBeGreaterThanOrEqual(AT.screenLeast * a.height - 1e-9);
      plan.idle.slice(0, plan.back).forEach((s) => {
        if (Math.abs(s.x - a.width / 2) < screenHalf(a.width) + LID_HALF * plan.box.picture)
          expect(footOf(s.y, plan.box) - plan.box.reach).toBeGreaterThanOrEqual(
            screenBottom - 1e-6,
          );
      });
      const middle = (spots: readonly Spot[]): Spot =>
        spots.reduce((m, s) => (Math.abs(s.x - a.width / 2) < Math.abs(m.x - a.width / 2) ? s : m));
      const back = middle(plan.idle.slice(0, plan.back));
      const front = middle(plan.idle.slice(plan.back));
      const sag = (s: Spot, half: number): number =>
        0.08 * a.height * ((s.x - a.width / 2) / half) ** 2;
      const backAt = AT.backFoot * a.height - lift;
      const halfB = spanOf(a.width, 'back', WIDEST);
      const halfF = spanOf(a.width, 'front', WIDEST);
      expect(Math.abs(footOf(back.y, plan.box) - sag(back, halfB) - backAt)).toBeLessThanOrEqual(2);
      expect(
        Math.abs(footOf(front.y, plan.box) - sag(front, halfF) - AT.frontFoot * a.height - drop),
      ).toBeLessThanOrEqual(2);
      expect(plan.front).toBeCloseTo(FRONT_TIMES * plan.box.picture, 5);
      // The front case's label and meaning stand inside the arena where the plan fits (D133): its body on the
      // free floor in front of the front row's feet line, or, where that floor is too low, up into the front row.
      const { label, meaning } = DEFAULT_PARTS;
      if (plan.fits) {
        expect(plan.frontAt.foot + meaning + 1.5 * label + 8).toBeLessThanOrEqual(a.height + 1e-6);
        const rowFoot = AT.frontFoot * a.height + drop;
        const floorLeast = rowFoot + FRONT_FACE * plan.front;
        const lowest = a.height - bottomLeast(a.height) - meaning - 1.5 * label - 8;
        expect(plan.frontAt.foot).toBeGreaterThanOrEqual(Math.min(floorLeast, lowest) - 1e-6);
      }
    }
  });

  it('parts the rows beyond the play by exactly what the back plates and the ajar lids need (D130)', () => {
    for (const n of [13, 24, 30, MOST]) {
      const plan = planRows(input, n);
      const { lift, drop } = plan.shift;
      // A plan that does not fit (the cases kept at the rule, D131) promises no clear lids.
      if (!plan.fits || lift + drop <= 2 * LINE_PLAY * a.height + 1e-9) continue;
      const back = plan.idle.slice(0, plan.back);
      const front = [...plan.idle.slice(plan.back), ...plan.held.slice(plan.back)];
      const levels = plan.levels.slice(0, plan.back);
      const unders = undersOf(back, plan.box, { width: a.width, widest: WIDEST, levels });
      // Clear, and touching: one px less of part and something of the back row would reach a lid.
      expect(reachInto(unders, lidsOf(front, plan.box))).toBeLessThanOrEqual(1e-6);
      expect(reachInto(unders, lidsOf(front, plan.box))).toBeGreaterThan(-1);
    }
  });

  it('puts the owner tag on the floor beside the front case, clear of all its parts (D131)', () => {
    for (const n of [12, 24, 30]) {
      const plan = planRows(input, n);
      if (!plan.fits) continue;
      const { tag, frontAt } = plan;
      // Its right end a gap left of the label and meaning, its bottom at the floor's least room.
      expect(tag.x1).toBeCloseTo(frontAt.lower.x0 - 12, 5);
      expect(tag.x0).toBeGreaterThanOrEqual(0.03 * a.width - 1e-6);
      expect(tag.y1).toBeCloseTo(a.height - bottomLeast(a.height), 5);
      // The front case's lid and risen artifact never lie over it.
      expectApart(
        [frontAt.upper, frontAt.body, frontAt.lower].map((b) => blockRect(b, a.height)),
        [tag],
        'the tag and the front case',
      );
    }
  });

  it('never moves the back row; the front row moves only where the floor is not enough, no further, or lies under the front case (D131)', () => {
    for (const n of [12, 24, 30]) {
      const plan = planRows(input, n);
      expect(plan.held.slice(0, plan.back)).toEqual(plan.idle.slice(0, plan.back));
      const xs = plan.held.slice(plan.back).map((s) => s.x);
      expect(xs).toEqual([...xs].sort((p, q) => p - q));
      if (!plan.fits) continue;
      const front = frontRects(plan, a.height);
      const covers = (c: number): boolean =>
        movedRects(plan, a, c).some((r) => front.some((f) => meets(r, f)));
      if (plan.moved === 0) {
        // Unmoved where the front case covers nothing of the front row as it stands, or where no make-room
        // clears it: the front case then lies over the dimmed row (D131, 2026-12-08).
        expect(plan.held.slice(plan.back)).toEqual(plan.idle.slice(plan.back));
      } else {
        // Moved by the least C that clears the front case (to half a px): one px less still covers.
        expect(covers(plan.moved)).toBe(false);
        expect(covers(plan.moved - 1)).toBe(true);
      }
    }
  });

  it("makes a case as wide as the template's rule wherever that fits, never wider", () => {
    for (const n of [12, 24, 30]) {
      const plan = planRows(input, n);
      // Sized for the show's own count (D134): the rule and its fit are those of n.
      const rule = mostFor(input, n, WIDEST);
      expect(plan.box.picture).toBeLessThanOrEqual(rule + 1e-6);
      if (planWith(input, n, rule, { lift: 0, drop: 0 }).fits)
        expect(plan.box.picture).toBeCloseTo(rule, 5);
      // Where no case fits, a case above the least one keeps the idle rows, or the screen, the front case
      // and the tag (D131).
      if (!plan.fits && plan.box.picture > TOKEN_LEAST - PICTURE_INSET + 1e-6)
        expect(plan.rests || plan.stands).toBe(true);
    }
  });

  it("spreads 12, 20, 24 and 30 cases over the rows' full spans, evenly (D127)", () => {
    // The spans: 0.84 of the width for the bench, 0.90 for the front row, about the middle, each keeping
    // half a plate from the walls (D128).
    const halves = [spanOf(a.width, 'back', WIDEST), spanOf(a.width, 'front', WIDEST)];
    expect(halves[0]).toBeLessThanOrEqual(0.42 * a.width);
    expect(halves[1]).toBeLessThanOrEqual(0.45 * a.width);
    for (const n of [12, 20, 24, 30]) {
      const plan = planRows(input, n);
      [plan.idle.slice(0, plan.back), plan.idle.slice(plan.back)].forEach((row, k) => {
        const xs = row.map((s) => s.x);
        const half = halves[k] ?? 0;
        expect(Math.abs(Math.min(...xs) - (a.width / 2 - half))).toBeLessThanOrEqual(2);
        expect(Math.abs(Math.max(...xs) - (a.width / 2 + half))).toBeLessThanOrEqual(2);
        const steps = xs.slice(1).map((x, i) => x - (xs[i] ?? 0));
        steps.forEach((d) => {
          expect(d).toBeCloseTo((2 * half) / (xs.length - 1), 5);
        });
      });
    }
  });

  it('staggers a tight row on as many levels as it needs, up to three, the same in both plans (D133)', () => {
    for (const n of [12, 24, 30]) {
      const plan = planRows(input, n);
      const back = plan.idle.slice(0, plan.back);
      const front = [plan.idle.slice(plan.back), plan.held.slice(plan.back)];
      const levelsOf = (plans: readonly (readonly Spot[])[]): number[] =>
        plateLevels(plans, WIDEST, PC_LEVELS);
      // The front row keeps its idle levels where it moves out and where it stays.
      expect(plan.levels.slice(plan.back).length).toBe(levelsOf(front).length);
      expect(plan.levels.slice(0, plan.back)).toEqual(levelsOf([back]));
      // The back row alternates on as many levels as two plates of one level need to be a plate and a gap apart.
      const least = Math.min(...back.slice(1).map((s, i) => s.x - (back[i]?.x ?? 0)));
      const needs = Math.min(
        PC_LEVELS,
        Math.max(1, Math.ceil((WIDEST + PLATE_APART) / least - 1e-9)),
      );
      plan.levels.slice(0, plan.back).forEach((level, i) => {
        expect(level).toBe(i % needs);
      });
    }
  });

  it('lets the screen yield before the cases shrink: as in the template, lower, left out, then plates (D135)', () => {
    for (const n of [12, 24, 30]) {
      const plan = planRows(input, n);
      const rule = mostFor(input, n, WIDEST);
      const screen = { rule: 'full', 'screen-lower': 'lower', 'screen-out': 'out', plates: 'out' };
      expect(plan.screen).toBe(screen[plan.limit]);
      // A screen that yielded leaves the cases at the rule; only after it left may they be smaller.
      if (plan.limit !== 'plates') expect(plan.box.picture).toBeGreaterThanOrEqual(rule - 0.5);
      if (plan.limit === 'screen-out')
        expect(plan.shape.screenBottom).toBe(AT.screenTop * a.height);
      if (plan.limit === 'screen-lower')
        expect(plan.shape.screenBottom).toBeLessThan(AT.screenLeast * a.height);
      // Where the screen as in the template lets the rule fit, nothing yields.
      if (planRows(input, n).limit !== 'rule')
        expect(
          [0, 0.5, 1].some(
            (l) => planWith(input, n, rule, { lift: l * LINE_PLAY * a.height, drop: 0 }).fits,
          ),
        ).toBe(false);
    }
  });

  it('sizes 12 cases for 12, never smaller than 30 cases get (D134)', () => {
    // Each count has its own rule (the rows' pitch), so 12 cases, standing far apart, are never smaller
    // than 30. Between other counts the plates' room may order them either way, so nothing more is claimed.
    expect(planRows(input, 12).size).toBeGreaterThanOrEqual(planRows(input, 30).size - 1e-6);
  });
});
