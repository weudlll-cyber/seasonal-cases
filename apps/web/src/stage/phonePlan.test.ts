/**
 * @file   apps/web/src/stage/phonePlan.test.ts
 * @brief  Tests the phone's rows (D126, D128): 2 to 36 cases, at most five a row at the phone sweep sizes'
 *         arenas, each case's button at least the touch target, every case and its plate's whole width
 *         inside the width, every case on its row's shelf, no two cases over each other, staggered plates
 *         two columns apart a whole plate apart, the rows one under the other as high as they need.
 */
import { describe, expect, it } from 'vitest';

import { boxOf, footOf, widestPlate } from './caseBox.js';
import { PHONE_LEAST, planPhone } from './phonePlan.js';
import { PLATE_APART } from './plateLevels.js';

// The phone sweep sizes' arena widths (measured on rc.36) and a wide phone's.
const WIDTHS = [357, 287, 660] as const;
const FONTS = [16, 32] as const;

const plans = WIDTHS.flatMap((width) =>
  FONTS.flatMap((fontPx) => Array.from({ length: 35 }, (_, i) => ({ width, fontPx, n: i + 2 }))),
);

/** The columns of a plan: the cases on its first shelf. */
function columns(spots: readonly { y: number }[]): number {
  return spots.filter((s) => s.y === spots[0]?.y).length;
}

describe('planPhone', () => {
  it.each(plans)('$n cases at $width px, a $fontPx px root font', ({ width, fontPx, n }) => {
    const input = { width, fontPx, fit: 1 };
    const { size, layout, shelves } = planPhone(input, n);
    const box = boxOf(size, fontPx, 1);
    const widest = widestPlate(fontPx, 1);
    expect(size).toBeGreaterThanOrEqual(PHONE_LEAST);
    const cols = columns(layout.spots);
    expect(cols).toBeLessThanOrEqual(5);
    expect(shelves).toHaveLength(Math.ceil(n / cols));
    layout.spots.forEach((s, i) => {
      expect(s.x - Math.max(box.w, widest) / 2).toBeGreaterThanOrEqual(0);
      expect(s.x + Math.max(box.w, widest) / 2).toBeLessThanOrEqual(width);
      expect(s.y + box.h / 2).toBeLessThanOrEqual(layout.height);
      expect(footOf(s.y, box)).toBeCloseTo(shelves[Math.floor(i / cols)] ?? Number.NaN, 6);
    });
    const [first, second] = layout.spots;
    if (first && second && cols > 1) {
      expect(2 * (second.x - first.x) - PLATE_APART).toBeGreaterThanOrEqual(widest - 1e-9);
    }
    for (const [i, a] of layout.spots.entries()) {
      for (const b of layout.spots.slice(i + 1)) {
        const apart = Math.abs(a.x - b.x) >= box.w || Math.abs(a.y - b.y) >= box.h;
        expect(apart).toBe(true);
      }
    }
  });

  it('stands five a row on the 390 px phone and on a wide one', () => {
    expect(columns(planPhone({ width: 357, fontPx: 16, fit: 1 }, 30).layout.spots)).toBe(5);
    expect(columns(planPhone({ width: 660, fontPx: 16, fit: 1 }, 30).layout.spots)).toBe(5);
  });

  it('takes one size for any count, larger on a wider phone', () => {
    const narrow = planPhone({ width: 357, fontPx: 16, fit: 1 }, 30).size;
    expect(planPhone({ width: 357, fontPx: 16, fit: 1 }, 2).size).toBe(narrow);
    expect(planPhone({ width: 660, fontPx: 16, fit: 1 }, 30).size).toBeGreaterThan(narrow);
  });
});
