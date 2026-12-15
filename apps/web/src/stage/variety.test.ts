/**
 * @file   apps/web/src/stage/variety.test.ts
 * @brief  Tests the stage's variety: the same show and case always give the same model, flight,
 *         opening and factor; every value is used across a show; the factors stay in 0.65 to 1.35.
 */
import { describe, expect, it } from 'vitest';

import {
  CASE_MODELS,
  factorOf,
  FLIGHTS,
  flightOf,
  hashOf,
  modelOf,
  OPENINGS,
  openingOf,
} from './variety.js';

const cases = Array.from({ length: 99 }, (_, i) => i + 1);

describe('variety', () => {
  it('is the same for the same show and case, and differs between shows', () => {
    expect(modelOf('show-a', 7)).toBe(modelOf('show-a', 7));
    expect(hashOf('show-a', 7, 'x')).toBe(hashOf('show-a', 7, 'x'));
    const here = cases.map((n) => modelOf('show-a', n));
    const there = cases.map((n) => modelOf('show-b', n));
    expect(here).not.toEqual(there);
  });

  it('uses every model, flight and opening across a show of 99 cases', () => {
    const models = new Set(cases.map((n) => modelOf('show-a', n)));
    expect(models.size).toBe(CASE_MODELS);
    expect(new Set(cases.map((n) => flightOf('show-a', n, 'to')))).toEqual(new Set(FLIGHTS));
    expect(new Set(cases.map((n) => openingOf('show-a', n)))).toEqual(new Set(OPENINGS));
  });

  it('may choose another flight home than the flight there', () => {
    const differs = cases.some(
      (n) => flightOf('show-a', n, 'to') !== flightOf('show-a', n, 'home'),
    );
    expect(differs).toBe(true);
  });

  it('keeps every factor between 0.65 and 1.35 and their mean near 1', () => {
    const factors = cases.map((n) => factorOf('show-a', n, 'travel'));
    for (const f of factors) {
      expect(f).toBeGreaterThanOrEqual(0.65);
      expect(f).toBeLessThanOrEqual(1.35);
    }
    const mean = factors.reduce((a, b) => a + b, 0) / factors.length;
    expect(mean).toBeGreaterThan(0.9);
    expect(mean).toBeLessThan(1.1);
  });
});
