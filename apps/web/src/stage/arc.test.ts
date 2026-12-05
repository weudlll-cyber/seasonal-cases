/**
 * @file   apps/web/src/stage/arc.test.ts
 * @brief  Tests the stage's half circle: every case has a spot, no two case boxes overlap, none lies in
 *         the block kept free for the front case where the stage has the room, the rings keep their shape and fill the stage.
 */
import { describe, expect, it } from 'vitest';

import {
  layoutCases,
  TOKEN_LEAST,
  tokenSize,
  tokenSizeFor,
  type Block,
  type Geometry,
} from './arc.js';

function geometry(width: number, height: number, tokenW = 80, rowH = 120): Geometry {
  // The case at the front: centred, 230 px wide and 330 px high, 6 % above the bottom.
  const centre: Block = {
    x0: width / 2 - 115,
    x1: width / 2 + 115,
    bottom: height * 0.06,
    height: 330,
  };
  return { width, height, tokenW, rowH, blocks: [centre] };
}

const overlap = (a: { x: number; y: number }, b: { x: number; y: number }, g: Geometry) =>
  Math.abs(a.x - b.x) < g.tokenW && Math.abs(a.y - b.y) < g.rowH;

type Spots = readonly { x: number; y: number }[];

/** How many pairs of case boxes overlap. */
function overlaps(spots: Spots, g: Geometry): number {
  let pairs = 0;
  spots.forEach((a, i) => {
    for (const b of spots.slice(i + 1)) if (overlap(a, b, g)) pairs += 1;
  });
  return pairs;
}

/** How many cases lie in the block kept free for the front case. */
function inBlock(spots: Spots, g: Geometry, height: number): number {
  return spots.filter((s) =>
    g.blocks.some((b) => {
      const y1 = height - b.bottom;
      return (
        s.x + g.tokenW / 2 > b.x0 &&
        s.x - g.tokenW / 2 < b.x1 &&
        s.y + g.rowH / 2 > y1 - b.height &&
        s.y - g.rowH / 2 < y1
      );
    }),
  ).length;
}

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
        expect(overlaps(spots, g)).toBe(0);
        expect(Math.min(...spots.map((s) => s.x))).toBeGreaterThanOrEqual(g.tokenW / 2 - 1);
        expect(Math.max(...spots.map((s) => s.x))).toBeLessThanOrEqual(w - g.tokenW / 2 + 1);
        // Where the stage is low the front case may lie over cases (the rest is dimmed while it is
        // there); where it has the room it keeps its hollow.
        if (n <= 24 && h >= 700) expect(inBlock(spots, g, height)).toBe(0);
      });
    }
  }

  it('uses two rings for up to 32 cases and fills the stage’s width and height', () => {
    const g = geometry(1904, 800);
    const { spots, height, rings } = layoutCases(24, g);
    expect(height).toBe(800);
    expect(rings).toBe(2);
    const xs = spots.map((s) => s.x);
    const ys = spots.map((s) => s.y);
    expect(Math.min(...xs)).toBeLessThan(1904 * 0.1);
    expect(Math.max(...xs)).toBeGreaterThan(1904 * 0.9);
    expect(Math.min(...ys)).toBeLessThan(800 * 0.2);
  });

  it('grows the arena past the stage when the rings do not fit', () => {
    const { height } = layoutCases(100, geometry(900, 300, 64, 110));
    expect(height).toBeGreaterThan(300);
  });

  it('keeps the case order: the outer ring first, left to right', () => {
    const { spots, rings } = layoutCases(24, geometry(1904, 700));
    expect(rings).toBe(2);
    const outer = spots.slice(0, 13).map((s) => s.x);
    expect(outer).toEqual([...outer].sort((a, b) => a - b));
  });
});

describe('tokenSizeFor', () => {
  it('keeps the count\x27s step where the stage is low and the cases few, and grows only on a high stage', () => {
    expect(tokenSizeFor(12, 965, 350, 0.65)).toBe(tokenSize(12));
    expect(tokenSizeFor(12, 1854, 706)).toBeGreaterThan(tokenSize(12));
    expect(tokenSizeFor(12, 1854, 706)).toBeLessThanOrEqual(128);
  });

  it('shrinks as the cases get many, never below the least, and the fit scale takes its part', () => {
    const sizes = [24, 48, 72, 99].map((n) => tokenSizeFor(n, 965, 350));
    for (let i = 1; i < sizes.length; i += 1)
      expect(sizes[i]).toBeLessThanOrEqual(sizes[i - 1] ?? 0);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(TOKEN_LEAST);
    expect(tokenSizeFor(99, 965, 350)).toBe(TOKEN_LEAST);
    // At a fit scale of 0.5 the same width on screen takes twice the token.
    expect(tokenSizeFor(99, 965, 350, 0.5)).toBe(TOKEN_LEAST * 2);
  });
});
