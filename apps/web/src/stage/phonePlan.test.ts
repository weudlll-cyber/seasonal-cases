/**
 * @file   apps/web/src/stage/phonePlan.test.ts
 * @brief  Tests the phone's rows (D126): 2 to 36 cases, five a row at the phone sweep sizes' arenas, each case's
 *         button at least the touch target, every case inside the width and on its row's shelf, no two
 *         cases over each other, the rows one under the other as high as they need.
 */
import { describe, expect, it } from 'vitest';

import { boxOf, footOf } from './caseBox.js';
import { PHONE_LEAST, planPhone } from './phonePlan.js';

// The phone sweep sizes' arena widths (measured on rc.36) and a wide phone's.
const WIDTHS = [357, 287, 660] as const;
const FONTS = [16, 32] as const;

const plans = WIDTHS.flatMap((width) =>
  FONTS.flatMap((fontPx) => Array.from({ length: 35 }, (_, i) => ({ width, fontPx, n: i + 2 }))),
);

describe('planPhone', () => {
  it.each(plans)('$n cases at $width px, a $fontPx px root font', ({ width, fontPx, n }) => {
    const input = { width, fontPx, fit: 1 };
    const { size, layout, shelves } = planPhone(input, n);
    const box = boxOf(size, fontPx, 1);
    expect(size).toBeGreaterThanOrEqual(PHONE_LEAST);
    const cols = new Set(layout.spots.map((s) => s.x)).size;
    expect(cols).toBe(Math.min(5, n));
    expect(shelves).toHaveLength(Math.ceil(n / cols));
    layout.spots.forEach((s, i) => {
      expect(s.x - box.w / 2).toBeGreaterThanOrEqual(0);
      expect(s.x + box.w / 2).toBeLessThanOrEqual(width);
      expect(s.y + box.h / 2).toBeLessThanOrEqual(layout.height);
      expect(footOf(s.y, box)).toBeCloseTo(shelves[Math.floor(i / cols)] ?? Number.NaN, 6);
    });
    for (const [i, a] of layout.spots.entries()) {
      for (const b of layout.spots.slice(i + 1)) {
        const apart = Math.abs(a.x - b.x) >= box.w || Math.abs(a.y - b.y) >= box.h;
        expect(apart).toBe(true);
      }
    }
  });

  it('takes the largest size at which five fit the width', () => {
    const small = planPhone({ width: 287, fontPx: 16, fit: 1 }, 30).size;
    const large = planPhone({ width: 357, fontPx: 16, fit: 1 }, 30).size;
    expect(large).toBeGreaterThan(small);
    expect(planPhone({ width: 357, fontPx: 16, fit: 1 }, 2).size).toBe(large);
  });
});
