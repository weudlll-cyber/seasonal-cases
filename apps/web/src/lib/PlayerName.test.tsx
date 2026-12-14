/**
 * @file   apps/web/src/lib/PlayerName.test.tsx
 * @brief  Tests the shared name rule (D155): a short name is one piece, a long one keeps its first ten
 *         characters apart from the rest, with the whole name as its text and tooltip.
 */
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { PlayerName } from './PlayerName.js';

afterEach(cleanup);

const drawn = (name: string) =>
  render(<PlayerName name={name} />).container.querySelector<HTMLElement>('.player-name');

describe('a player’s name', () => {
  it('is one piece up to eleven characters, with nothing to cut', () => {
    for (const name of ['Ana', 'Bartholomew']) {
      const el = drawn(name);
      expect(el?.children).toHaveLength(0);
      expect(el?.textContent).toBe(name);
      cleanup();
    }
  });

  it('keeps the first ten characters of a longer one apart, the whole name read and shown', () => {
    const name = 'Wolfgang Amadeus Mozart-Schubert';
    const el = drawn(name);
    expect(el?.querySelector('.player-name-head')?.textContent).toBe('Wolfgang A');
    expect(el?.textContent).toBe(name);
    expect(el?.title).toBe(name);
  });

  it('counts characters, not their halves', () => {
    const head = drawn('🍁'.repeat(14))?.querySelector('.player-name-head')?.textContent;
    expect(head).toBe('🍁'.repeat(10));
  });
});
