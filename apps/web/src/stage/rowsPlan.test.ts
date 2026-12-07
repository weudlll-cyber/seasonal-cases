/**
 * @file   apps/web/src/stage/rowsPlan.test.ts
 * @brief  Tests the PC stage of design F (D126) at the PC sweep sizes' arenas, for 2 to the most cases
 *         (`CASES_RANGE.max`, 36): every
 *         case inside the arena, no case, plate or front block over another, both rows at their
 *         fractions, the front case 1.7 row cases below the back row; the back row never moves and the
 *         front row keeps its order clear of the front case; fewer cases spread over the full spans
 *         (D127); more cases are never larger.
 */
import { CASES_RANGE } from '@sc/contracts';
import { describe, expect, it, vi } from 'vitest';

import { CASE_RATIO, CLOSED_HIGH, footOf, widestPlate, type Box } from './caseBox.js';
import { DEFAULT_PARTS, FRONT_BODY } from './frontBox.js';
import { platesFor, type PlateSlot } from './plates.js';
import { FRONT_TIMES, planRows, spread, type RowsInput, type RowsPlan } from './rowsPlan.js';
import { AT, rowCounts } from './rowsShape.js';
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

// Thirty-five counts, each with its plates laid twice: slow under load.
vi.setConfig({ testTimeout: 120000 });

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

/** A closed case, its handle included: the picture's width over its foot. */
const caseRect = (s: Spot, box: Box): Rect => {
  const foot = footOf(s.y, box);
  return {
    x0: s.x - box.picture / 2,
    x1: s.x + box.picture / 2,
    y0: foot - CLOSED_HIGH * box.picture,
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

/** The front case's body (closed, without its lid's room and risen artifact) and its label and meaning. */
function frontRects(plan: RowsPlan, height: number): Rect[] {
  const { upper, lower, foot } = plan.frontAt;
  const half = plan.front / 2;
  const cx = (upper.x0 + upper.x1) / 2;
  const body = { x0: cx - half, x1: cx + half, y0: foot - FRONT_BODY * plan.front, y1: foot };
  return [body, blockRect(lower, height)];
}

function expectApart(rects: readonly Rect[]): void {
  rects.forEach((a, i) => {
    rects.slice(i + 1).forEach((b) => {
      expect(meets(a, b)).toBe(false);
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

  it('keeps 2 to the most cases, their plates and the front case apart and inside the arena', () => {
    for (let n = 2; n <= MOST; n += 1) {
      const plan = planRows(input, n);
      const blocks = [plan.frontAt.upper, plan.frontAt.lower];
      for (const [spots, held] of [
        [plan.idle, false],
        [plan.held, true],
      ] as const) {
        const cases = spots.map((s) => caseRect(s, plan.box));
        const plates = platesFor(
          spots,
          plan.box,
          { width: a.width, height: a.height, blocks: held ? blocks : [] },
          widestPlate(16, 1),
        );
        const tags = spots.map((s, i) => plateRect(s, plan.box, plates[i] ?? { width: 0, dy: 0 }));
        expectApart([...cases, ...tags, ...(held ? frontRects(plan, a.height) : [])]);
        [...cases, ...tags].forEach((r) => {
          expect(r.x0).toBeGreaterThanOrEqual(-0.5);
          expect(r.x1).toBeLessThanOrEqual(a.width + 0.5);
          expect(r.y0).toBeGreaterThanOrEqual(-0.5);
          expect(r.y1).toBeLessThanOrEqual(a.height + 0.5);
        });
      }
    }
  });

  it('stands both rows at their fractions, each shifted by at most 0.03 H, the front case 1.7 row cases wide', () => {
    for (const n of [2, 13, 30, MOST]) {
      const plan = planRows(input, n);
      const { lift, drop } = plan.shift;
      expect(lift).toBeGreaterThanOrEqual(0);
      expect(lift).toBeLessThanOrEqual(0.03 * a.height + 1e-9);
      expect(drop).toBeGreaterThanOrEqual(0);
      expect(drop).toBeLessThanOrEqual(0.03 * a.height + 1e-9);
      // The front row is lowered only once the back row is as high as it may stand.
      if (drop > 0) expect(lift).toBeCloseTo(0.03 * a.height, 9);
      const middle = (spots: readonly Spot[]): Spot => {
        const x = spots.reduce((m, s) =>
          Math.abs(s.x - a.width / 2) < Math.abs(m.x - a.width / 2) ? s : m,
        );
        return x;
      };
      const back = middle(plan.idle.slice(0, plan.back));
      const front = middle(plan.idle.slice(plan.back));
      const sag = (s: Spot, half: number): number =>
        0.08 * a.height * ((s.x - a.width / 2) / half) ** 2;
      const backAt = AT.backFoot * a.height - lift;
      expect(
        Math.abs(footOf(back.y, plan.box) - sag(back, 0.42 * a.width) - backAt),
      ).toBeLessThanOrEqual(2);
      expect(
        Math.abs(
          footOf(front.y, plan.box) - sag(front, 0.45 * a.width) - AT.frontFoot * a.height - drop,
        ),
      ).toBeLessThanOrEqual(2);
      expect(plan.front).toBeCloseTo(FRONT_TIMES * plan.box.picture, 5);
      // The front case's body stands below the back row's feet.
      expect(plan.frontAt.foot - FRONT_BODY * plan.front).toBeGreaterThanOrEqual(backAt);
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
    // The spans: 0.84 of the width for the bench, 0.90 for the front row, about the middle.
    const halves = [0.42 * a.width, 0.45 * a.width];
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

  it('never gives fewer cases larger ones, and more cases no larger ones', () => {
    const at30 = planRows(input, 30);
    expect(planRows(input, 12).size).toBe(at30.size);
    expect(planRows(input, 40).size).toBeLessThanOrEqual(at30.size);
  });
});
