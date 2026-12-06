/**
 * @file   apps/web/src/stage/stagePlan.test.ts
 * @brief  Tests the stage's plan: monotone in the number of cases at every sweep size (where n cases fit,
 *         n - 1 fit at a size at least as large), no overlap, the front case never lies over a case,
 *         the cases never under their floor, and the phone's straight rows.
 */
import { describe, expect, it, vi } from 'vitest';

import { DEFAULT_PARTS, frontBlock, frontWidths, isShort, preferredFront } from './frontBox.js';
import { planPhone, PHONE_LEAST } from './phonePlan.js';
import { boxOf, LEG_FULL, LEG_LEAST, TOKEN_LEAST } from './caseBox.js';
import { planIdle, planStage, type PlanInput } from './stagePlan.js';

// The arena boxes (px, less the scrollbar) the five sweep sizes give the PC layout, measured.
const DESKTOP = [
  { name: '1920x950', window: [1920, 950], width: 1854, height: 706 },
  { name: '1280x720', window: [1280, 720], width: 1197, height: 430 },
  { name: '1024x600', window: [1024, 600], width: 948, height: 350 },
] as const;

function inputOf(box: (typeof DESKTOP)[number]): PlanInput {
  const short = isShort(box.window[0], box.window[1]);
  return {
    width: box.width,
    height: box.height,
    fontPx: 16,
    fit: 1,
    fronts: frontWidths(preferredFront(16, 1, short)),
    blockFor: (front) =>
      frontBlock({ width: box.width, height: box.height, short, parts: DEFAULT_PARTS }, front),
  };
}

// The plan for every count to 99 at three boxes is searched once per file: slow under load.
vi.setConfig({ testTimeout: 60000 });

const CEILING = 99;

describe.each(DESKTOP)('the plan at $name', (box) => {
  const input = inputOf(box);
  const plans = Array.from({ length: CEILING - 1 }, (_, i) => planStage(input, i + 2, CEILING));
  // Where the arena had to grow, the cases do not fit the visible box.
  const fits = plans.map((p) => p.layout.height <= box.height);

  it('fits a good number of cases without scrolling (the tests below are not empty)', () => {
    expect(fits.filter(Boolean).length).toBeGreaterThanOrEqual(20);
  });

  it('keeps full legs where there is room and shortens them where there is not (D119)', () => {
    const legs = plans.filter((_, i) => fits[i]).map((p) => p.leg);
    expect(legs[0]).toBe(LEG_FULL);
    expect(Math.min(...legs)).toBeLessThan(LEG_FULL);
  });

  it('is monotone: where n cases fit, n - 1 fit at a size at least as large', () => {
    for (let n = 3; n <= CEILING; n += 1) {
      const more = plans[n - 2];
      const fewer = plans[n - 3];
      if (more === undefined || fewer === undefined || !fits[n - 2]) continue;
      expect(fits[n - 3]).toBe(true);
      expect(fewer.size).toBeGreaterThanOrEqual(more.size);
    }
  });

  it('keeps the cases between their floor and the front case, clear of each other', () => {
    plans.forEach((p, i) => {
      if (!fits[i]) return;
      const g = boxOf(p.size, 16, 1, { leg: p.leg });
      expect(p.layout.spots).toHaveLength(i + 2);
      expect(p.leg).toBeGreaterThanOrEqual(LEG_LEAST);
      expect(p.leg).toBeLessThanOrEqual(LEG_FULL);
      expect(p.size).toBeGreaterThanOrEqual(TOKEN_LEAST);
      expect(p.size * 1.4).toBeLessThanOrEqual(p.front + 1);
      const spots = p.layout.spots;
      spots.forEach((a, j) => {
        for (const b of spots.slice(j + 1)) {
          expect(Math.abs(a.x - b.x) >= g.w || Math.abs(a.y - b.y) >= g.h).toBe(true);
        }
      });
    });
  });

  it('keeps the front case clear of every case', () => {
    const short = isShort(box.window[0], box.window[1]);
    plans.forEach((p, i) => {
      if (!fits[i]) return;
      const g = boxOf(p.size, 16, 1, { leg: p.leg });
      const b = frontBlock(
        { width: box.width, height: box.height, short, parts: DEFAULT_PARTS },
        p.front,
      );
      const y1 = box.height - b.bottom;
      for (const s of p.layout.spots) {
        const under =
          s.x + g.w / 2 > b.x0 &&
          s.x - g.w / 2 < b.x1 &&
          s.y + g.h / 2 > y1 - b.height &&
          s.y - g.h / 2 < y1;
        expect(under).toBe(false);
      }
    });
  });

  it('holds a size at least as large for fewer cases when the count ceiling is the same', () => {
    const sizes = plans.filter((_, i) => fits[i]).map((p) => p.size);
    expect([...sizes].sort((a, b) => b - a)).toEqual(sizes);
  });
});

describe.each(DESKTOP)('the idle plan at $name (D119)', (box) => {
  const input = inputOf(box);
  const counts = Array.from({ length: CEILING - 1 }, (_, i) => i + 2);
  const idle = counts.map((n) => planIdle(input, n, CEILING));
  const held = counts.map((n) => planStage(input, n, CEILING));

  it('is never smaller than the plan beside a front case, and monotone', () => {
    idle.forEach((p, i) => {
      const h = held[i];
      if (h === undefined || h.layout.height > box.height) return;
      expect(p.layout.height).toBeLessThanOrEqual(box.height);
      expect(p.size).toBeGreaterThanOrEqual(h.size);
      const next = idle[i + 1];
      if (next !== undefined && next.layout.height <= box.height) {
        expect(p.size).toBeGreaterThanOrEqual(next.size);
      }
    });
  });

  it('holds the cases clear of each other, the bottom centre included', () => {
    idle.forEach((p, i) => {
      if (p.layout.height > box.height) return;
      const g = boxOf(p.size, 16, 1, { leg: p.leg });
      expect(p.layout.spots).toHaveLength(i + 2);
      p.layout.spots.forEach((a, j) => {
        for (const b of p.layout.spots.slice(j + 1)) {
          expect(Math.abs(a.x - b.x) >= g.w || Math.abs(a.y - b.y) >= g.h).toBe(true);
        }
      });
    });
  });
});

describe('the phone plan', () => {
  const PHONES = [
    { width: 353, height: 330 },
    { width: 303, height: 240 },
  ];

  it.each(PHONES)('lays straight rows inside $width px, scrolling down only', (box) => {
    for (let n = 2; n <= 99; n += 1) {
      const plan = planPhone({ ...box, fontPx: 16, fit: 1 }, n);
      expect(plan.layout.spots).toHaveLength(n);
      expect(plan.size).toBeGreaterThanOrEqual(PHONE_LEAST);
      const g = boxOf(plan.size, 16, 1);
      for (const s of plan.layout.spots) {
        expect(s.x - g.w / 2).toBeGreaterThanOrEqual(-1);
        expect(s.x + g.w / 2).toBeLessThanOrEqual(box.width + 1);
      }
      const rows = new Set(plan.layout.spots.map((s) => s.y));
      expect(plan.layout.height).toBeGreaterThanOrEqual(Math.min(box.height, rows.size * g.h));
    }
  });

  it('fills the visible height before it scrolls', () => {
    const plan = planPhone({ width: 353, height: 330, fontPx: 16, fit: 1 }, 6);
    expect(plan.layout.height).toBe(330);
    expect(plan.size).toBeGreaterThan(PHONE_LEAST);
  });
});

// SC-N32: a case never falls back to the arena's centre. Where the tables cannot fit at the least size the
// plan lays plain rows and the arena grows, but every case still has its own position inside its width.
describe.each(DESKTOP)('every case is placed at $name (SC-N32)', (box) => {
  const input = inputOf(box);
  const plans = [
    ...Array.from({ length: 39 }, (_, i) => planIdle(input, i + 2, CEILING)),
    ...Array.from({ length: 39 }, (_, i) => planStage(input, i + 2, CEILING)),
  ];

  it('gives each case its own finite position, inside the arena and clear of the others', () => {
    plans.forEach((p, i) => {
      const n = (i % 39) + 2;
      const g = boxOf(p.size, 16, 1, { leg: p.leg });
      expect(p.layout.spots).toHaveLength(n);
      p.layout.spots.forEach((a, j) => {
        expect(Number.isFinite(a.x) && Number.isFinite(a.y)).toBe(true);
        expect(a.x - g.w / 2).toBeGreaterThanOrEqual(-1);
        expect(a.x + g.w / 2).toBeLessThanOrEqual(box.width + 1);
        expect(a.y - g.h / 2).toBeGreaterThanOrEqual(-1);
        expect(a.y + g.h / 2).toBeLessThanOrEqual(p.layout.height + 1);
        for (const b of p.layout.spots.slice(j + 1)) {
          expect(Math.abs(a.x - b.x) >= g.w - 1 || Math.abs(a.y - b.y) >= g.h - 1).toBe(true);
        }
      });
    });
  });
});
