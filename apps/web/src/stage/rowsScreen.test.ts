/**
 * @file   apps/web/src/stage/rowsScreen.test.ts
 * @brief  The studio screen's yielding in the PC plan (D135, D143) at the PC sweep sizes' arenas: as in the
 *         template, lower, left out, then the cases below the rule; and the case sizes by count (D134).
 */
import { describe, expect, it, vi } from 'vitest';

import { CASE_RATIO, widestPlate } from './caseBox.js';
import { DEFAULT_PARTS } from './frontBox.js';
import { mostFor, planWith } from './rowsPlan.js';
import { planRows } from './rowsSearch.js';
import { AT, LINE_PLAY } from './rowsShape.js';

const ARENAS = [
  [1855, 453],
  [1215, 339],
  [950, 223],
  [847, 319],
  [1854, 491],
  [1214, 351],
  [965, 231],
  [846, 242],
  [1855, 584],
  [1215, 242],
] as const;
const WIDEST = widestPlate(16, 1);

vi.setConfig({ testTimeout: 120_000 });

describe.each(ARENAS)('the screen over an arena of %d x %d', (width, height) => {
  const input = { width, height, fontPx: 16, fit: 1, ratio: CASE_RATIO, parts: DEFAULT_PARTS };

  it('lets the screen yield before the cases shrink: as in the template, lower, left out, then plates', () => {
    for (const n of [12, 24, 30]) {
      const plan = planRows(input, n);
      const rule = mostFor(input, n, WIDEST);
      const screen = { rule: 'full', 'screen-lower': 'lower', 'screen-out': 'out', plates: 'out' };
      expect(plan.screen).toBe(screen[plan.limit]);
      // A screen that yielded leaves the cases at the rule; only after it left may they be smaller.
      if (plan.limit !== 'plates') expect(plan.box.picture).toBeGreaterThanOrEqual(rule - 0.5);
      if (plan.limit === 'screen-out') expect(plan.shape.screenBottom).toBe(AT.screenTop * height);
      if (plan.limit === 'screen-lower')
        expect(plan.shape.screenBottom).toBeLessThan(AT.screenLeast * height);
      // Where the screen as in the template lets the rule fit, nothing yields.
      if (plan.limit !== 'rule')
        expect(
          [0, 0.5, 1].some(
            (l) => planWith(input, n, rule, { lift: l * LINE_PLAY * height, drop: 0 }).fits,
          ),
        ).toBe(false);
    }
  });

  it('sizes 12 cases for 12, never smaller than 30 cases get (D134)', () => {
    // Each count has its own rule (the rows' pitch), so 12 cases, standing far apart, are never smaller
    // than 30. Between other counts the plates' room may order them either way, so nothing more is claimed.
    expect(planRows(input, 12).size).toBeGreaterThanOrEqual(planRows(input, 30).size - 1e-6);
  });
});
