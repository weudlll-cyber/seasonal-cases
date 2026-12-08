/**
 * @file   apps/web/src/stage/rowsPlan.test.ts
 * @brief  Tests the PC stage of design F (D126 to D129) at the PC sweep sizes' arenas, for 2 to the most
 *         cases (`CASES_RANGE.max`, 36): every case opened at once, its ajar lid included, and every
 *         plate (the staggered rows' low ones too) inside the arena and clear of every other case and plate,
 *         and of the front case with its rise and of the owner tag, wherever the plan says it fits (at the
 *         owner's 1920x950 for 12, 24 and 30 cases); both rows on the template's lines within their play;
 *         the screen between 0.26 H and 0.30 H, clear of the back row; the front case 1.7 row cases; the
 *         back row never moves and the front row keeps its order clear of the front case; fewer cases
 *         spread over the full spans, which keep half a plate from the walls; more cases are never larger.
 */
import { CASES_RANGE } from '@sc/contracts';
import { describe, expect, it, vi } from 'vitest';

import { CASE_RATIO, footOf, LID_HALF, widestPlate, type Box } from './caseBox.js';
import { DEFAULT_PARTS, FRONT_BODY } from './frontBox.js';
import { tagBelow, tagLeft } from './ownerTag.js';
import { lowPlates, platesFor, type PlateSlot } from './plates.js';
import type { RowsInput, RowsPlan } from './rowsPlan.js';
import { lidsOf, reachInto, undersOf } from './rowsRoom.js';
import { planRows } from './rowsSearch.js';
import { bottomLeast, FRONT_TIMES } from './rowsShift.js';
import { AT, LINE_PLAY, rowCounts, screenHalf, spanOf, spread } from './rowsShape.js';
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

/** The owner tag where the plan puts it. */
function tagRect(plan: RowsPlan, a: { width: number; height: number }): Rect {
  const arena = { ...a, fontPx: 16, parts: DEFAULT_PARTS };
  return plan.tag === 'left'
    ? tagLeft(arena, plan.front)
    : tagBelow(arena, plan.front, bottomLeast(a.height));
}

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

/** The front case: its rise over its foot (the upper part) and its label and meaning (the lower). */
const frontRects = (plan: RowsPlan, height: number): Rect[] => [
  blockRect(plan.frontAt.upper, height),
  blockRect(plan.frontAt.lower, height),
];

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

  it('keeps every case opened, every plate, the front case and the tag apart and inside where it fits', () => {
    for (let n = 2; n <= MOST; n += 1) {
      const plan = planRows(input, n);
      // The owner's main size fits the shows of the all-sizes test (D129).
      if (a.width > 1800 && a.height >= 491 && [12, 24, 30].includes(n)) {
        expect(plan.fits, `${String(n)} cases fit`).toBe(true);
      }
      if (!plan.fits) continue;
      const blocks = [plan.frontAt.upper, plan.frontAt.lower];
      for (const [spots, held] of [
        [plan.idle, false],
        [plan.held, true],
      ] as const) {
        const room = { width: a.width, height: a.height, blocks: held ? blocks : [] };
        const plates = platesFor(spots, plan.box, room, { widest: WIDEST, lows: plan.lows });
        const rects = spots.flatMap((s, i) => [
          { r: openRect(s, plan.box), owner: i },
          { r: plateRect(s, plan.box, plates[i] ?? { width: 0, dy: 0, low: false }), owner: i },
        ]);
        expectAllApart(rects);
        plates.forEach((p) => {
          expect(p.width).toBe(WIDEST);
        });
        if (held) {
          const front = [...frontRects(plan, a.height), tagRect(plan, a)];
          expectApart(
            front,
            rects.map((r) => r.r),
            'the front case and the tag',
          );
        }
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
      if (lift > play)
        expect(plan.shape.screenBottom).toBeGreaterThanOrEqual(AT.screenLeast * a.height - 1e-6);
      // The screen ends between 0.26 H and 0.30 H where the plan fits, over every back-row lid under it.
      const { screenBottom } = plan.shape;
      expect(screenBottom).toBeLessThanOrEqual(AT.screenMost * a.height + 1e-9);
      if (plan.fits) expect(screenBottom).toBeGreaterThanOrEqual(AT.screenLeast * a.height - 1e-9);
      plan.idle.slice(0, plan.back).forEach((s) => {
        if (Math.abs(s.x - a.width / 2) < screenHalf(a.width) + LID_HALF * plan.box.picture)
          expect(footOf(s.y, plan.box) - plan.box.reach).toBeGreaterThanOrEqual(screenBottom);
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
      // The front case's body stands below the back row's feet where the plan fits.
      if (plan.fits)
        expect(plan.frontAt.foot - FRONT_BODY * plan.front).toBeGreaterThanOrEqual(backAt);
    }
  });

  it('parts the rows beyond the play by exactly what the back plates and the ajar lids need (D130)', () => {
    for (const n of [13, 24, 30, MOST]) {
      const plan = planRows(input, n);
      const { lift, drop } = plan.shift;
      if (lift + drop <= 2 * LINE_PLAY * a.height + 1e-9) continue;
      const back = plan.idle.slice(0, plan.back);
      const front = [...plan.idle.slice(plan.back), ...plan.held.slice(plan.back)];
      const lows = plan.lows.slice(0, plan.back);
      const unders = undersOf(back, plan.box, { width: a.width, widest: WIDEST, lows });
      // Clear, and touching: one px less of part and something of the back row would reach a lid.
      expect(reachInto(unders, lidsOf(front, plan.box))).toBeLessThanOrEqual(1e-6);
      expect(reachInto(unders, lidsOf(front, plan.box))).toBeGreaterThan(-1);
    }
  });

  it('puts the owner tag at the lower left, or below the front case where that place is taken', () => {
    for (const n of [12, 24, 30]) {
      const plan = planRows(input, n);
      if (!plan.fits) continue;
      const tag = tagRect(plan, a);
      if (plan.tag === 'left') {
        expect(tag.x0).toBeCloseTo(0.03 * a.width, 5);
        expect(tag.y1).toBeCloseTo(0.96 * a.height, 5);
      } else {
        // Centred under the front case's label and meaning, which stand over it.
        expect((tag.x0 + tag.x1) / 2).toBeCloseTo(a.width / 2, 5);
        expect(a.height - plan.frontAt.lower.bottom).toBeLessThanOrEqual(tag.y0);
      }
    }
  });

  it('never moves the back row, and the front row keeps its order clear of the front case', () => {
    const plan = planRows(input, 30);
    expect(plan.held.slice(0, plan.back)).toEqual(plan.idle.slice(0, plan.back));
    const xs = plan.held.slice(plan.back).map((s) => s.x);
    expect(xs).toEqual([...xs].sort((p, q) => p - q));
    const { lower } = plan.frontAt;
    plan.held.slice(plan.back).forEach((s) => {
      expect(s.x + plan.box.w / 2 <= lower.x0 + 0.5 || s.x - plan.box.w / 2 >= lower.x1 - 0.5).toBe(
        true,
      );
    });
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

  it('staggers a tight row: every second plate low, the same in both plans', () => {
    for (const n of [12, 24, 30]) {
      const plan = planRows(input, n);
      const back = plan.idle.slice(0, plan.back);
      const front = [plan.idle.slice(plan.back), plan.held.slice(plan.back)];
      expect(plan.lows).toEqual([...lowPlates([back], WIDEST), ...lowPlates(front, WIDEST)]);
      // A row is staggered where two neighbours stand closer than a plate and its gap.
      const tight = (row: readonly Spot[]): boolean =>
        row.some((s, i) => i > 0 && s.x - (row[i - 1]?.x ?? 0) < WIDEST + 4);
      const backLows = plan.lows.slice(0, plan.back);
      expect(backLows.some(Boolean)).toBe(tight(back));
      backLows.forEach((low, i) => {
        expect(low).toBe(tight(back) && i % 2 === 1);
      });
    }
  });

  it('never gives fewer cases larger ones where 30 fit, and more cases no larger ones', () => {
    const at30 = planRows(input, 30);
    if (at30.fits) expect(planRows(input, 12).size).toBe(at30.size);
    expect(planRows(input, 40).size).toBeLessThanOrEqual(at30.size);
  });
});
