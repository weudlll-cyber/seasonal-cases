/**
 * @file   apps/web/src/screens/StartPage.test.tsx
 * @brief  Tests the start page's order of appearance and its guest column: "Loading…" while the
 *         current show is asked, "All shows" waits for it, and the sign-in forms mark the top block that scrolls on a PC.
 * Depends on:     ./StartPage.js, ../testing/views.js
 */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { ShowFeed } from '../lib/feed.js';
import type { ServerMode } from '../lib/mode.js';
import { liveView } from '../testing/views.js';
import { StartPage } from './StartPage.js';

const listed = {
  id: 'a',
  name: 'Gala',
  season: 'autumn',
  state: 'ended',
  registrationOpen: false,
  caseCount: 12,
  winnerCount: 3,
  createdAt: '2026-10-01T10:00:00.000Z',
};

const feed = (show: ShowFeed['show']): ShowFeed => ({
  show,
  organiser: null,
  personal: null,
  applause: null,
  direct: () => Promise.resolve({ ok: true }),
});

const mode: ServerMode = { mode: 'local', dev: false, chatOrigin: null, privacyContact: '' };

const page = (showId: string | null | undefined, show: ShowFeed['show']) => (
  <StartPage me={null} mode={mode} feed={feed(show)} showId={showId} onEnter={() => undefined} />
);

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('the start page', () => {
  it('lists "All shows" only once the current show is known', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve(Response.json([listed])));
    const { rerender } = render(page(undefined, null));
    expect(screen.queryByRole('region', { name: 'All shows' })).toBeNull();
    rerender(page('show-1', liveView('idle')));
    expect(await screen.findByRole('region', { name: 'All shows' })).toBeTruthy();
  });

  it('says "Loading…" while the current show is asked, then the card or the line that there is none', () => {
    vi.stubGlobal('fetch', () => Promise.resolve(Response.json([])));
    const { rerender } = render(page(undefined, null));
    expect(screen.getByText('Loading…')).toBeTruthy();
    rerender(page(null, null));
    expect(screen.queryByText('Loading…')).toBeNull();
    expect(screen.getByText('There is no show yet.')).toBeTruthy();
  });

  it('marks the top block of a guest, whose sign-in forms scroll with it', () => {
    vi.stubGlobal('fetch', () => Promise.resolve(Response.json([])));
    const { container } = render(page(undefined, null));
    expect(container.querySelector('.start-top.has-forms .account-entry')).not.toBeNull();
  });

  it("draws no card in a guest's column beside the board on a PC, but does when no board is shown (D168)", () => {
    vi.stubGlobal('fetch', () => Promise.resolve(Response.json([])));
    const open = { ...liveView('idle'), state: 'registration' } as ShowFeed['show'];
    const { container, rerender } = render(page('show-1', open));
    expect(container.querySelector('.account-entry')).not.toBeNull();
    expect(container.querySelector('.sk-start-card')).toBeNull();
    rerender(page('show-1', liveView('idle')));
    expect(container.querySelector('.sk-start-card')).not.toBeNull();
  });
});
