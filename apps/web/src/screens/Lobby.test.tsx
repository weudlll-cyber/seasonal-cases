/**
 * @file   apps/web/src/screens/Lobby.test.tsx
 * @brief  Tests that the lobby's list names every show (D138): its own name, else its season.
 */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Lobby } from './Lobby.js';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const show = (id: string, name: string, season: string | null) => ({
  id,
  name,
  season,
  state: 'ended',
  caseCount: 12,
  winnerCount: 3,
  createdAt: '2026-10-01T10:00:00.000Z',
});

describe('the lobby', () => {
  it('names a show by its own name, else by its season', async () => {
    vi.stubGlobal('fetch', () =>
      Promise.resolve(
        Response.json([
          show('a', 'Autumn gala', 'autumn'),
          show('b', '', 'winter'),
          show('c', '', null),
        ]),
      ),
    );
    render(<Lobby signature="" />);
    expect(await screen.findByText('Autumn gala')).toBeTruthy();
    expect(screen.getByText('Winter show')).toBeTruthy();
    expect(screen.getByText('Show')).toBeTruthy();
  });
});
