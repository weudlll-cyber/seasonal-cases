/**
 * @file   tools/sweepPart.test.ts
 * @brief  The parts of the screens sweep together are the whole walk, none twice (SC-N35).
 *
 * Responsibility: prove `e2e/sweepPart.ts`: the three parts of fifteen walks take five each, every walk
 *                 exactly once, and a malformed part is refused.
 * Depends on:     vitest, ../e2e/sweepPart.ts
 */
import { describe, expect, it } from 'vitest';

import { parsePart, takesWalk } from '../e2e/sweepPart.js';

describe('the parts of the walks', () => {
  it('give every walk to exactly one of three parts', () => {
    const parts = ['1/3', '2/3', '3/3'].map(parsePart);
    for (let k = 0; k < 15; k += 1) {
      expect(parts.filter((part) => takesWalk(part, k))).toHaveLength(1);
    }
    expect(
      [0, 1, 2].map((i) => [...Array(15).keys()].filter((k) => takesWalk(parts[i], k)).length),
    ).toEqual([5, 5, 5]);
  });

  it('take every walk when no part is named', () => {
    expect(parsePart(undefined)).toBeUndefined();
    expect(parsePart('')).toBeUndefined();
    expect(takesWalk(undefined, 7)).toBe(true);
  });

  it('refuse a text that is not i/n', () => {
    for (const bad of ['3', '0/3', '4/3', 'a/b', '1/3/3']) {
      expect(() => parsePart(bad)).toThrow(/not i\/n/);
    }
  });
});
