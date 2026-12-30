/**
 * @file   apps/web/src/screens/Lobby.test.tsx
 * @brief  Tests the lobby's list: every show's name (D138), the current show's row from its live view.
 */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { liveView } from '../testing/views.js';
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
  registrationOpen: false,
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
    render(<Lobby current={null} />);
    expect(await screen.findByText('Autumn gala')).toBeTruthy();
    expect(screen.getByText('Winter show')).toBeTruthy();
    expect(screen.getByText('Show')).toBeTruthy();
  });

  it('shows the failure of a read instead of an empty place (D210)', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve(Response.json({}, { status: 500 })));
    render(<Lobby current={null} />);
    expect((await screen.findByRole('alert')).textContent).toBe('the server answered 500Try again');
    expect(screen.queryByRole('heading', { name: 'All shows' })).toBeNull();
  });

  it('says of the current show what its live view says, before the list is read again', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve(Response.json([show('a', 'Gala', 'autumn')])));
    const view = { ...liveView('idle'), id: 'a', name: 'Gala' };
    const { rerender } = render(<Lobby current={{ ...view, state: 'sealed' }} />);
    expect(await screen.findByText('Sealed: starts soon')).toBeTruthy();
    rerender(<Lobby current={view} />);
    // At once, with no read in between.
    expect(screen.getByText('Live now')).toBeTruthy();
  });

  it('words a closed registration as the start card does, from the list and from the live view', async () => {
    const closed = { ...show('a', 'Gala', 'autumn'), state: 'registration' };
    vi.stubGlobal('fetch', () => Promise.resolve(Response.json([closed])));
    const { rerender } = render(<Lobby current={null} />);
    expect(await screen.findByText('Registration closed')).toBeTruthy();
    const view = { ...liveView('idle'), id: 'a', name: 'Gala', state: 'registration' as const };
    rerender(<Lobby current={{ ...view, registrationOpen: true }} />);
    expect(screen.getByText('Registration open')).toBeTruthy();
    rerender(<Lobby current={{ ...view, registrationOpen: false }} />);
    expect(screen.getByText('Registration closed')).toBeTruthy();
  });
});
