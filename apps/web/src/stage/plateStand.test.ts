/**
 * @file   apps/web/src/stage/plateStand.test.ts
 * @brief  Tests the standing plates (owner decision 2026-12-13, D153): short names stay on one line, a long
 *         name next to a short one takes the second level, a placed plate keeps its level, a case without a
 *         revealed owner has no plate, and a plate with no free level says so.
 */
import { describe, expect, it } from 'vitest';

import { boxOf, widestPlate } from './caseBox.js';
import { PC_LEVELS, plateLevels } from './plateLevels.js';
import { standLevels, type Ground } from './plateStand.js';
import { platesFor, type Names } from './plates.js';

const box = boxOf(60, 16, 1);
const widest = widestPlate(16, 1);
const room = { width: 700, height: 300, blocks: [] };
// Four cases 74 px apart: closer than a whole ten-character plate, so the plan keeps two levels.
const spots = [0, 1, 2, 3].map((i) => ({ x: 200 + i * 74, y: 100 }));
const ground: Ground = {
  plans: [spots],
  box,
  room,
  widest,
  planned: plateLevels([spots], widest, PC_LEVELS),
};
const SHORT = 40;
const LONG = 260;

/** The plates standing at `order`, as wide as `widthOf` says each name asks. */
const names = (order: readonly number[], widthOf: (i: number) => number): Names => {
  const widths: number[] = [];
  const least: number[] = [];
  for (const i of order) {
    widths[i] = widthOf(i);
    // Ten characters of a name are about what the planner reserves.
    least[i] = Math.min(widest, widthOf(i));
  }
  return { order, widths, least };
};

describe('the standing plates', () => {
  it('keeps short names on one line, though a whole row of ten characters would stagger', () => {
    expect(ground.planned).toEqual([0, 1, 0, 1]);
    const stood = standLevels(
      ground,
      names([0, 1, 2, 3], () => SHORT),
    );
    expect(stood.short).toBe(false);
    expect(stood.levels).toEqual([0, 0, 0, 0]);
  });

  it('puts a long name next to a short one on the second level, with its ten characters', () => {
    const asked = names([0, 1], (i) => (i === 0 ? SHORT : LONG));
    const { levels, short } = standLevels(ground, asked);
    expect([levels[0], levels[1], short]).toEqual([0, 1, false]);
    const slot = platesFor(spots, box, room, { widest, levels, names: asked })[1];
    expect(slot?.width).toBeGreaterThanOrEqual(widest);
  });

  it('keeps a placed plate where it is when its neighbours appear', () => {
    const widthOf = (): number => LONG;
    const first = standLevels(ground, names([1], widthOf));
    const then = standLevels(ground, names([1, 0, 2], widthOf));
    expect(then.levels[1]).toBe(first.levels[1]);
    const before = platesFor(spots, box, room, {
      widest,
      levels: first.levels,
      names: names([1], widthOf),
    })[1];
    const after = platesFor(spots, box, room, {
      widest,
      levels: then.levels,
      names: names([1, 0, 2], widthOf),
    })[1];
    expect(after).toEqual(before);
  });

  it('places nothing for a case whose owner is not revealed', () => {
    const asked = names([2], () => SHORT);
    const { levels } = standLevels(ground, asked);
    const slots = platesFor(spots, box, room, { widest, levels, names: asked });
    expect(slots.map((s) => s === null)).toEqual([true, true, false, true]);
  });

  it('finds every long name a level in any order of revealing, on three levels', () => {
    const planned = plateLevels([spots], widest, PC_LEVELS, 1);
    expect(planned).toEqual([0, 1, 2, 0]);
    const orders = (of: readonly number[]): number[][] =>
      of.length === 0
        ? [[]]
        : of.flatMap((i) => orders(of.filter((j) => j !== i)).map((rest) => [i, ...rest]));
    for (const order of orders([0, 1, 2, 3])) {
      const stood = standLevels(
        { ...ground, planned },
        names(order, () => LONG),
      );
      expect([order.join(), stood.short]).toEqual([order.join(), false]);
    }
  });

  it('gives a plate all its wall leaves where its name asks more, and says so', () => {
    const walled = [{ x: 40, y: 100 }];
    const one: Ground = { ...ground, plans: [walled], planned: [0] };
    const asked: Names = { order: [0], widths: [LONG], least: [100] };
    const stood = standLevels(one, asked);
    const slot = platesFor(walled, box, room, {
      widest,
      levels: stood.levels,
      names: stood.names,
    })[0];
    expect(stood.short).toBe(true);
    expect(slot?.width).toBeGreaterThan(75);
    expect(slot?.width).toBeLessThanOrEqual(80);
  });

  it('says where no planned level is free, so the stage plans once more', () => {
    // The outer two first, on the top level; the third below; the last between two levels in use.
    const { short } = standLevels(
      ground,
      names([3, 0, 2, 1], () => LONG),
    );
    expect(short).toBe(true);
  });
});
