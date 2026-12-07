/**
 * @file   apps/web/src/stage/plates.test.ts
 * @brief  Tests the owner plates' placement (D127): each plate right under its own case, at most 0.15 case
 *         heights under its foot and centred; room gives ten characters; neighbours in a row share the pitch
 *         and never meet; a plate is narrower, never moved, where the front case's parts are in its way. The
 *         plates of the PC's rows at the owner's arenas: ./rowsPlan.test.ts.
 */
import { describe, expect, it } from 'vitest';

import { PLATE_APART, plateDrop, platesFor } from './plates.js';
import { boxOf, CLOSED_HIGH, footOf, widestPlate } from './caseBox.js';

describe('an owner plate', () => {
  const box = boxOf(60, 16, 1);
  const room = { width: 400, height: 300, blocks: [] };
  const widest = widestPlate(16, 1);

  it('has ten characters at the small text token where nothing is near', () => {
    const [only] = platesFor([{ x: 200, y: 100 }], box, room, widest);
    expect(only).toEqual({ width: widest, dy: plateDrop(box).dy });
    // The kit's small token at a 16 px root: 14 px, ten wide letters with the dot and padding.
    expect(widest).toBe(Math.round(7.6 * 14));
  });

  it('stands right under its case, at most 0.15 case heights below its foot', () => {
    for (const size of [36, 44, 60, 100, 128]) {
      const b = boxOf(size, 16, 1);
      const { top } = plateDrop(b);
      expect(top).toBeGreaterThanOrEqual(0);
      expect(top).toBeLessThanOrEqual(0.15 * CLOSED_HIGH * b.picture + 1e-9);
      // The lift is from the place the box lays the plate at (under the stand).
      expect(footOf(100, b) + top).toBeCloseTo(100 - b.h / 2 + b.stand + plateDrop(b).dy, 9);
    }
  });

  it('shares the pitch with its neighbours in a row, which never meet', () => {
    const pitch = 70;
    const spots = [0, 1, 2, 3].map((i) => ({ x: 80 + i * pitch, y: 100 }));
    const slots = platesFor(spots, box, room, widest);
    slots.forEach((s) => {
      expect(s.width).toBeLessThanOrEqual(pitch - PLATE_APART);
      expect(s.dy).toBe(plateDrop(box).dy);
    });
  });

  it('takes the pitch of its own row only: a second row starts where x falls back', () => {
    const spots = [
      { x: 100, y: 100 },
      { x: 300, y: 100 },
      { x: 120, y: 220 },
    ];
    const slots = platesFor(spots, box, { ...room, height: 400 }, widest);
    expect(slots.map((s) => s.width)).toEqual([widest, widest, widest]);
  });

  it('is narrower, never moved, where a part of the front case is in its way', () => {
    // A block over the plate's line beside the case (from 30 px right of its centre on).
    const y0 = footOf(100, box) + plateDrop(box).top;
    const blocks = [{ x0: 230, x1: 330, bottom: 300 - y0 - box.plate, height: box.plate }];
    const [only] = platesFor([{ x: 200, y: 100 }], box, { ...room, blocks }, widest);
    expect(only?.dy).toBe(plateDrop(box).dy);
    expect(only?.width).toBeLessThanOrEqual(60);
  });
});
