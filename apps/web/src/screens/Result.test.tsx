/**
 * @file   apps/web/src/screens/Result.test.tsx
 * @brief  The result page's reveal grid: every cell alike (D163).
 *
 * Responsibility: a cell carries the number, the gem and, for a prize, the gold mark; no artifact's name
 *                 is drawn in a cell (it is only read out), so no cell is taller than another.
 * Depends on:     vitest, @testing-library/react, ./Result.js, ../testing/views.js
 */
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { resultOf } from '../testing/views.js';
import { ResultView } from './Result.js';

afterEach(cleanup);

describe('the result page reveal', () => {
  it('draws no artifact name in a cell, prize or blank, and marks the prizes', () => {
    const { container } = render(<ResultView result={resultOf(true)} call={null} />);
    const cells = [...container.querySelectorAll('.result-reveal li')];
    expect(cells.length).toBeGreaterThan(0);
    for (const cell of cells) {
      const name = cell.querySelector('.artifact-name');
      expect(name?.classList.contains('sk-visually-hidden')).toBe(true);
    }
    expect(container.querySelectorAll('.result-reveal li.is-prize').length).toBeGreaterThan(0);
  });
});
