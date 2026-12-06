/**
 * @file   apps/web/src/stage/rowsPlan.test.ts
 * @brief  Tests the row looks' plan (./rowsPlan.ts): 30 cases fit at the three PC sizes in both looks, idle and
 *         held; no case lies over another or over the front case; the size never depends on how many
 *         cases a show has below 30.
 */
import { describe, expect, it } from 'vitest';

import { frontBlock, frontWidths, preferredFront } from './frontBox.js';
import { planRows, rowBox, type RowsInput, type RowsLook } from './rowsPlan.js';

// The arena boxes of the three PC sizes with the dock (measured, SC-N31 piece 10); a PC keeps no scrollbar.
const SIZES = [
  { name: '1920x950', width: 1854, height: 454, short: false },
  { name: '1280x720', width: 1214, height: 340, short: true },
  { name: '1024x600', width: 965, height: 222, short: true },
] as const;
const PARTS = { gem: 129, label: 19, meaning: 40 };

function inputOf(size: (typeof SIZES)[number], look: RowsLook): RowsInput {
  const { width, height, short } = size;
  return {
    width,
    height,
    fontPx: 16,
    fit: 1,
    ratio: 1.45,
    look,
    fronts: frontWidths(preferredFront(16, 1, short)),
    blockFor: (front) => frontBlock({ width, height, short, parts: PARTS }, front),
  };
}

describe.each(['steps', 'desk'] as const)('planRows %s', (look) => {
  it.each(SIZES)(
    'puts 30 cases in the arena at $name, idle and held, clear of each other',
    (size) => {
      const input = inputOf(size, look);
      for (const held of [false, true]) {
        const plan = planRows(input, 30, 30, held);
        expect(plan.layout.spots).toHaveLength(30);
        const box = rowBox(plan.size, input);
        for (const [i, a] of plan.layout.spots.entries()) {
          expect(a.x - box.w / 2).toBeGreaterThanOrEqual(-0.5);
          expect(a.x + box.w / 2).toBeLessThanOrEqual(input.width + 0.5);
          expect(a.y + box.h / 2).toBeLessThanOrEqual(input.height + 0.5);
          for (const b of plan.layout.spots.slice(i + 1)) {
            const apart = Math.abs(a.x - b.x) >= box.w - 0.5 || Math.abs(a.y - b.y) >= box.h - 0.5;
            expect(apart).toBe(true);
          }
        }
      }
    },
  );

  it('keeps the held cases out of the front case', () => {
    const size = SIZES[2];
    const input = inputOf(size, look);
    const plan = planRows(input, 30, 30, true);
    const block = input.blockFor(plan.front);
    const box = rowBox(plan.size, input);
    const top = input.height - block.bottom - block.height;
    const over = plan.layout.spots.filter(
      (s) =>
        s.x + box.w / 2 > block.x0 &&
        s.x - box.w / 2 < block.x1 &&
        s.y + box.h / 2 > top &&
        s.y - box.h / 2 < input.height - block.bottom,
    );
    expect(over).toEqual([]);
  });

  it('plans fewer cases at the size of 30', () => {
    const input = inputOf(SIZES[1], look);
    expect(planRows(input, 12, 30, false).size).toBe(planRows(input, 30, 30, false).size);
  });
});
