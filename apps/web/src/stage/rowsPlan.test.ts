/**
 * @file   apps/web/src/stage/rowsPlan.test.ts
 * @brief  Tests the PC rows of design D5/D6 (D125) at the owner's arenas: no case, table or plate meets
 *         another or leaves the arena, idle and with a case at the front; the back row never moves; the
 *         front row keeps its order and clears the front case; plates keep ten characters where the plan
 *         keeps every rule; sizes are monotone in the count.
 */
import { describe, expect, it, vi } from 'vitest';

import { CASE_RATIO, widestPlate, type Box } from './caseBox.js';
import {
  DEFAULT_PARTS,
  frontBlock,
  frontShape,
  frontWidths,
  isShort,
  preferredFront,
} from './frontBox.js';
import { platesFor, type PlateSlot, type Room } from './plates.js';
import { planRows, spread, type RowsPlan } from './rowsPlan.js';
import { rowCounts, type RowsInput } from './rowsShape.js';
import type { Spot } from './spots.js';

// The plan of an arena is searched at its first call: slow under load.
vi.setConfig({ testTimeout: 60000 });

// The owner's arenas (website mode with the chat dock, SC-N32) and a roomy one.
const ARENAS = [
  { window: [1920, 950], width: 1854, height: 454 },
  { window: [1280, 720], width: 1214, height: 340 },
  { window: [1024, 600], width: 965, height: 222 },
  { window: [1920, 1080], width: 1854, height: 706 },
] as const;

function setup(a: (typeof ARENAS)[number]) {
  const short = isShort(a.window[0], a.window[1]);
  const arena = { width: a.width, height: a.height, short, parts: DEFAULT_PARTS };
  const widths = frontWidths(preferredFront(16, 1, short));
  const fitting = widths.filter((f) => {
    const b = frontBlock(arena, f);
    return b.height + b.bottom <= a.height;
  });
  const input: RowsInput = {
    width: a.width,
    height: a.height,
    fontPx: 16,
    fit: 1,
    ratio: CASE_RATIO,
    plate: widestPlate(16, 1),
    fronts: fitting.length > 0 ? fitting : widths.slice(-1),
    frontFor: (f) => frontShape(arena, f),
  };
  return { arena, input };
}

interface Rect {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

const meets = (a: Rect, b: Rect): boolean =>
  a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;

/** A case's box (its table's width), its lid's room above included. */
const caseRect = (s: Spot, box: Box): Rect => ({
  x0: s.x - box.w / 2,
  x1: s.x + box.w / 2,
  y0: s.y - box.h / 2 - box.rise,
  y1: s.y - box.h / 2 + box.stand,
});

const plateRect = (s: Spot, box: Box, p: PlateSlot): Rect => {
  const top = s.y - box.h / 2 + box.stand + p.dy;
  return { x0: s.x - p.width / 2, x1: s.x + p.width / 2, y0: top, y1: top + box.plate };
};

function expectApart(rects: readonly Rect[]): void {
  rects.forEach((a, i) => {
    rects.slice(i + 1).forEach((b) => {
      expect(meets(a, b)).toBe(false);
    });
  });
}

function platesOf(plan: RowsPlan, spots: readonly Spot[], room: Room) {
  return platesFor(spots, plan.box, room, widestPlate(16, 1));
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
    const out = spread(spots, 500, 300, 120);
    const xs = out.map((s) => s.x - 500);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    xs.forEach((x) => {
      expect(Math.abs(x)).toBeGreaterThanOrEqual(120);
      expect(Math.abs(x)).toBeLessThanOrEqual(300);
    });
  });
});

describe.each(ARENAS)('the stage at $window', (a) => {
  const { arena, input } = setup(a);
  for (const n of [10, 20, 30]) {
    it(`keeps ${String(n)} cases, tables and plates apart and inside the arena`, () => {
      const plan = planRows(input, n);
      const front = frontShape(arena, plan.front);
      const blocks = plan.level >= 2 ? [front.lower] : [front.upper, front.lower];
      for (const [spots, held] of [
        [plan.idle, false],
        [plan.held, true],
      ] as const) {
        const cases = spots.map((s) => caseRect(s, plan.box));
        expectApart(cases);
        const plates = platesOf(plan, spots, {
          width: a.width,
          height: a.height,
          blocks: held ? blocks : [],
        });
        const rects = spots.map((s, i) => plateRect(s, plan.box, plates[i] ?? { width: 0, dy: 0 }));
        expectApart(rects);
        rects.forEach((r) => {
          expect(r.x0).toBeGreaterThanOrEqual(-0.5);
          expect(r.x1).toBeLessThanOrEqual(a.width + 0.5);
          expect(r.y1).toBeLessThanOrEqual(a.height + 0.5);
        });
        cases.forEach((c) => {
          expect(c.y0).toBeGreaterThanOrEqual(-0.5);
          expect(c.x0).toBeGreaterThanOrEqual(-0.5);
          expect(c.x1).toBeLessThanOrEqual(a.width + 0.5);
        });
        // Ten characters on every plate wherever the plan keeps every rule (levels 0 to 2).
        if (plan.level <= 2) {
          plates.forEach((p) => {
            expect(p.width).toBe(widestPlate(16, 1));
          });
        }
      }
    });
  }

  it('never moves the back row, and the front row keeps its order clear of the front case', () => {
    const plan = planRows(input, 30);
    expect(plan.held.slice(0, plan.back)).toEqual(plan.idle.slice(0, plan.back));
    const xs = plan.held.slice(plan.back).map((s) => s.x);
    expect(xs).toEqual([...xs].sort((p, q) => p - q));
    if (plan.level <= 2) {
      const lower = frontShape(arena, plan.front).lower;
      plan.held.slice(plan.back).forEach((s) => {
        expect(
          s.x + plan.box.w / 2 <= lower.x0 + 0.5 || s.x - plan.box.w / 2 >= lower.x1 - 0.5,
        ).toBe(true);
      });
    }
  });

  it('never gives fewer cases larger ones, and more cases no larger ones', () => {
    const at30 = planRows(input, 30);
    expect(planRows(input, 12).size).toBe(at30.size);
    expect(planRows(input, 40).size).toBeLessThanOrEqual(at30.size);
  });
});

describe('the owners window of 1920x950', () => {
  it('keeps every rule with 30 cases, the screen included', () => {
    const plan = planRows(setup(ARENAS[0]).input, 30);
    expect(plan.level).toBe(0);
    expect(plan.shape.screenBottom - plan.shape.screenTop).toBeGreaterThanOrEqual(24);
  });
});
