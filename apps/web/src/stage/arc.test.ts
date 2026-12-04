/**
 * @file   apps/web/src/stage/arc.test.ts
 * @brief  Tests the stage's layout: every case has a spot, no two case boxes overlap, none lies in
 *         a block kept free (the front case, the lower third), and the rows spread over the height.
 */
import { describe, expect, it } from 'vitest';

import { layoutCases, type Block, type Geometry } from './arc.js';

function geometry(width: number, height: number, tokenW = 80, rowH = 120): Geometry {
  // The case at the front: centred, 230 px wide and 330 px high, 6 % above the bottom.
  const centre: Block = {
    x0: width / 2 - 115,
    x1: width / 2 + 115,
    bottom: height * 0.06,
    height: 330,
  };
  const third: Block = { x0: 0, x1: width * 0.04 + 544, bottom: height * 0.06, height: 90 };
  return { width, height, tokenW, rowH, blocks: [centre, third] };
}

const overlap = (a: { x: number; y: number }, b: { x: number; y: number }, g: Geometry) =>
  Math.abs(a.x - b.x) < g.tokenW && Math.abs(a.y - b.y) < g.rowH;

describe('layoutCases', () => {
  const sizes = [
    [1904, 700],
    [1536, 560],
    [1280, 460],
    [1024, 420],
    [900, 600],
  ] as const;
  for (const n of [4, 12, 24, 48, 100]) {
    for (const [w, h] of sizes) {
      it(`lays ${String(n)} cases in ${String(w)} x ${String(h)} without overlap`, () => {
        const g = geometry(w, h, n > 24 ? 64 : 80, n > 24 ? 110 : 120);
        const { spots, height } = layoutCases(n, g);
        expect(spots).toHaveLength(n);
        for (let i = 0; i < n; i += 1) {
          for (let j = i + 1; j < n; j += 1) {
            expect(overlap(spots[i] ?? { x: 0, y: 0 }, spots[j] ?? { x: 0, y: 0 }, g)).toBe(false);
          }
        }
        for (const s of spots) {
          expect(s.x).toBeGreaterThanOrEqual(g.tokenW / 2 - 1);
          expect(s.x).toBeLessThanOrEqual(w - g.tokenW / 2 + 1);
          for (const b of g.blocks) {
            const y1 = height - b.bottom;
            const hit =
              s.x + g.tokenW / 2 > b.x0 &&
              s.x - g.tokenW / 2 < b.x1 &&
              s.y + g.rowH / 2 > y1 - b.height &&
              s.y - g.rowH / 2 < y1;
            expect(hit).toBe(false);
          }
        }
      });
    }
  }

  it('spreads the rows over the stage’s height when it has room', () => {
    const g = geometry(1904, 800);
    const { spots, height, rows } = layoutCases(24, g);
    expect(height).toBe(800);
    expect(rows).toBe(2);
    const ys = spots.map((s) => s.y);
    expect(Math.min(...ys)).toBeLessThan(800 * 0.35);
    expect(Math.max(...ys)).toBeGreaterThan(800 * 0.55);
  });

  it('grows the arena past the stage when the rows do not fit', () => {
    const { height } = layoutCases(100, geometry(900, 300, 64, 110));
    expect(height).toBeGreaterThan(300);
  });

  it('keeps the case order: the top row first, left to right', () => {
    const { spots } = layoutCases(12, geometry(1904, 700));
    const top = spots.filter((s) => s.y < 350);
    expect(top.map((s) => s.x)).toEqual([...top.map((s) => s.x)].sort((a, b) => a - b));
    expect(spots.slice(0, top.length)).toEqual(top);
  });
});
