/**
 * @file   apps/web/src/screens/StartPage.test.tsx
 * @brief  Tests the start page's order of appearance and its guest column: "Loading…" while the
 *         current show is asked, "All shows" waits for it, and the sign-in forms mark the top block that scrolls on a PC;
 *         and the card's texts: the count of taken cases (the picks while registration is open, the
 *         owners after the close), the facts line and the title.
 * Depends on:     ./StartPage.js, ../testing/views.js
 */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { ShowFeed } from '../lib/feed.js';
import type { ServerMode } from '../lib/mode.js';
import { liveView, registrationView } from '../testing/views.js';
import { factsLine, StartPage, takenText, titleText } from './StartPage.js';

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

describe('takenText', () => {
  it('counts the held cases on an open board, though no case has an owner yet', () => {
    const open = registrationView();
    expect(open.cases.every((c) => c.ownerName === null)).toBe(true);
    expect(takenText(open)).toBe('2 picked');
  });

  it('counts the owners once there is no board', () => {
    const live = liveView('idle');
    // Counted from the roster: the cases tell only the revealed owners (D103).
    expect(takenText(live)).toBe(`${String(live.players.length)} owners`);
  });

  it('says one owner without the plural', () => {
    const live = liveView('idle');
    expect(takenText({ ...live, players: [{ name: 'Ana', figure: null, caseNumber: null }] })).toBe(
      '1 owner',
    );
  });
});

describe('factsLine', () => {
  it('puts the cases, the prizes and the taken ones in one line (SC-N51)', () => {
    const live = liveView('idle');
    expect(factsLine(live)).toBe(
      `${String(live.caseCount)} cases · ${String(live.winnerCount)} prizes · ${takenText(live)}`,
    );
  });
});

describe('titleText', () => {
  it('names a live show by its season, the others by their place in time', () => {
    expect(titleText(liveView('idle'))).toBe('Autumn show');
    expect(titleText({ ...liveView('idle'), state: 'ended' })).toBe('The last show');
    expect(titleText(registrationView())).toBe('The next show');
  });

  it('shows the own name of a show where it has one, in every state (D137)', () => {
    expect(titleText({ ...liveView('idle'), name: 'Easter special' })).toBe('Easter special');
    expect(titleText({ ...registrationView(), name: 'Easter special' })).toBe('Easter special');
  });
});
