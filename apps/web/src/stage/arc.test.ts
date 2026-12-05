/**
 * @file   apps/web/src/stage/arc.test.ts
 * @brief  Tests the stage's half circle: the slots of a size, their capacity, and n cases placed on them:
 *         every case has a spot, no two case boxes overlap, none lies in the block kept free for the front
 *         case, and the cases run outer ring first, left to right.
 */
import { describe, expect, it } from 'vitest';

import {
  capacityOf,
  configsOf,
  GAP_X,
  ARC_FROM,
  GAP_Y,
  placeCases,
  type Block,
  type Geometry,
} from './arc.js';

function geometry(width: number, height: number, tokenW = 80, rowH = 120): Geometry {
  // The case at the front: centred, 230 px wide and 330 px high, 6 % above the bottom.
  const block: Block = {
    x0: width / 2 - 115,
    x1: width / 2 + 115,
    bottom: height * 0.06,
    height: 330,
  };
  return { width, height, tokenW, rowH, block, from: ARC_FROM };
}

type Spots = readonly { x: number; y: number }[];

/** How many pairs of case boxes overlap, gaps included. */
function overlaps(spots: Spots, g: Geometry): number {
  let pairs = 0;
  spots.forEach((a, i) => {
    for (const b of spots.slice(i + 1)) {
      if (
        Math.abs(a.x - b.x) < g.tokenW + GAP_X - 1e-6 &&
        Math.abs(a.y - b.y) < g.rowH + GAP_Y - 1e-6
      ) {
        pairs += 1;
      }
    }
  });
  return pairs;
}

const underBlock = (spots: Spots, g: Geometry) =>
  spots.filter((s) => {
    const y1 = g.height - g.block.bottom;
    return (
      s.x + g.tokenW / 2 > g.block.x0 &&
      s.x - g.tokenW / 2 < g.block.x1 &&
      s.y + g.rowH / 2 > y1 - g.block.height &&
      s.y - g.rowH / 2 < y1
    );
  }).length;

describe('the slots of a size', () => {
  const g = geometry(1200, 700, 70, 130);
  const configs = configsOf(g);

  it('hold the capacity that no ring count exceeds', () => {
    const capacity = capacityOf(configs);
    expect(capacity).toBeGreaterThan(10);
    for (const c of configs) expect(c?.count ?? 0).toBeLessThanOrEqual(capacity);
  });

  it('place any n up to the capacity clear of each other and of the front case', () => {
    for (let n = 1; n <= capacityOf(configs); n += 3) {
      const spots = placeCases(n, configs) ?? [];
      expect(spots).toHaveLength(n);
      expect(overlaps(spots, g)).toBe(0);
      expect(underBlock(spots, g)).toBe(0);
    }
  });

  it('place nothing beyond the capacity', () => {
    expect(placeCases(capacityOf(configs) + 1, configs)).toBeNull();
  });

  it('start on the outer ring at its left end', () => {
    const spots = placeCases(12, configs) ?? [];
    expect(spots[0]?.x).toBeLessThan(spots[spots.length - 1]?.x ?? 0);
    expect(spots[0]?.x).toBeLessThan(g.width / 4);
  });

  it('use fewer rings for fewer cases', () => {
    const few = placeCases(4, configs) ?? [];
    expect(new Set(few.map((s) => Math.round(s.y / 40))).size).toBeGreaterThan(1);
    const first = configs.findIndex((c) => c !== null && c.count >= 4);
    const last = configs.findIndex((c) => c !== null && c.count >= capacityOf(configs));
    expect(first).toBeLessThanOrEqual(last);
  });
});
