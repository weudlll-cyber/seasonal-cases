/**
 * @file   apps/web/src/stage/plates.test.ts
 * @brief  Tests the owner plates' placement: no plate lies over a case, another plate, the front case or
 *         the arena's edge; a plate that would meet another moves down one line; room gives the full width.
 */
import { describe, expect, it, vi } from 'vitest';

import { DEFAULT_PARTS, frontBlock, frontWidths, isShort, preferredFront } from './frontBox.js';
import { platesFor } from './plates.js';
import { boxOf, widestPlate } from './caseBox.js';
import { planStage, type PlanInput } from './stagePlan.js';

// The plan for a count is searched at the first call of an arena: slow under load.
vi.setConfig({ testTimeout: 60000 });

const ARENAS = [
  { window: [1920, 950], width: 1854, height: 706 },
  { window: [1280, 720], width: 1197, height: 430 },
  { window: [1024, 600], width: 948, height: 350 },
] as const;

function inputOf(a: (typeof ARENAS)[number]): PlanInput {
  const short = isShort(a.window[0], a.window[1]);
  return {
    width: a.width,
    height: a.height,
    fontPx: 16,
    fit: 1,
    fronts: frontWidths(preferredFront(16, 1, short)),
    blockFor: (f) =>
      frontBlock({ width: a.width, height: a.height, short, parts: DEFAULT_PARTS }, f),
  };
}

describe.each(ARENAS)('the plates at $window', (arena) => {
  const input = inputOf(arena);
  const widest = widestPlate(16, 1);
  for (const n of [4, 12, 20, 25]) {
    it(`keep clear of cases, plates and the walls with ${String(n)} cases`, () => {
      const plan = planStage(input, n, 99);
      if (plan.layout.height > arena.height) return;
      const box = boxOf(plan.size, 16, 1, { leg: plan.leg });
      const room = {
        width: arena.width,
        height: arena.height,
        block: { x0: 0, x1: 0, bottom: 0, height: 0 },
      };
      const plates = platesFor(plan.layout.spots, box, room, widest);
      const rects = plan.layout.spots.map((s, i) => {
        const p = plates[i];
        const top = s.y - box.h / 2 + box.stand + (p === undefined ? 0 : p.dy);
        const w = p?.width ?? 0;
        return { x0: s.x - w / 2, x1: s.x + w / 2, y0: top, y1: top + box.plate };
      });
      rects.forEach((a, i) => {
        expect(a.x0).toBeGreaterThanOrEqual(-0.5);
        expect(a.x1).toBeLessThanOrEqual(arena.width + 0.5);
        expect(a.y1).toBeLessThanOrEqual(arena.height + 0.5);
        rects.slice(i + 1).forEach((b) => {
          const meet =
            a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;
          expect(meet).toBe(false);
        });
        plan.layout.spots.forEach((s, j) => {
          if (j === i) return;
          const x0 = s.x - box.picture / 2;
          const x1 = s.x + box.picture / 2;
          const y0 = s.y - box.h / 2;
          const y1 = y0 + box.pictureH;
          const meet = a.x0 < x1 - 0.5 && x0 < a.x1 - 0.5 && a.y0 < y1 - 0.5 && y0 < a.y1 - 0.5;
          expect(meet).toBe(false);
        });
      });
    });
  }
});

describe('a plate that would meet another', () => {
  const box = boxOf(60, 16, 1);
  const room = { width: 400, height: 300, block: { x0: 0, x1: 0, bottom: 0, height: 0 } };
  const widest = widestPlate(16, 1);

  it('has the full width on the first line where nothing is near', () => {
    const [only] = platesFor([{ x: 200, y: 100 }], box, room, widest);
    expect(only).toEqual({ width: widest, dy: 0 });
  });

  it('moves the later one down one line', () => {
    const spots = [
      { x: 150, y: 100 },
      { x: 150 + box.w + 10, y: 100 },
    ];
    const [first, second] = platesFor(spots, box, room, widest);
    expect(first?.dy).toBe(0);
    expect(second?.dy).toBe(box.plate);
    expect(second?.width).toBe(widest);
  });
});
