/**
 * @file   apps/web/src/stage/plates.test.ts
 * @brief  Tests the owner plates' placement: a plate that would meet another moves down one line; room
 *         gives the full width; a plate keeps clear of the parts the front case takes. The plates of the
 *         PC's rows at the owner's arenas: ./rowsPlan.test.ts.
 */
import { describe, expect, it } from 'vitest';

import { platesFor } from './plates.js';
import { boxOf, PLATE_SLACK, widestPlate } from './caseBox.js';

describe('a plate that would meet another', () => {
  const box = boxOf(60, 16, 1);
  const room = { width: 400, height: 300, blocks: [] };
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
    expect(second?.dy).toBe(box.plate + PLATE_SLACK);
    expect(second?.width).toBe(widest);
  });

  it('keeps clear of every part the front case takes', () => {
    // A block over the plate's first line (100 px wide around x 200): the plate moves under it.
    const top = 100 - box.h / 2 + box.stand;
    const blocks = [{ x0: 150, x1: 250, bottom: 300 - top - box.plate, height: box.plate }];
    const [only] = platesFor([{ x: 200, y: 100 }], box, { ...room, blocks }, widest);
    expect(only?.dy).toBeGreaterThan(0);
  });
});
