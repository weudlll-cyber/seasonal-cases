/**
 * @file   apps/web/src/stage/TakeOver.test.tsx
 * @brief  Tests who is offered the take-over (an organiser or admin who does not hold the
 *         direction of a live show, never a player, a guest or the holder), the question before
 *         it, the refusal shown, and the notice for the one who lost the direction (D111).
 */
import type { OrganiserView } from '@sc/contracts';
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ANA, liveView } from '../testing/views.js';
import { holderView, takeOverOf, type Direct } from './holder.js';
import { TakeOver, useLostDirection } from './TakeOver.js';

afterEach(cleanup);

const MIA = { ...ANA, id: 'mia', name: 'Mia', role: 'organiser' as const };
const NOAH = { ...ANA, id: 'noah', name: 'Noah', role: 'admin' as const };

/** What an organiser sees of a live show that Mia directs. */
const organiserView = (): OrganiserView => ({
  show: liveView('idle'),
  holder: { id: MIA.id, name: MIA.name },
  organisers: [
    { id: MIA.id, name: MIA.name },
    { id: NOAH.id, name: NOAH.name },
  ],
});

describe('who is offered the take-over', () => {
  it('is an organiser or admin who does not hold the direction of a live show', () => {
    const view = organiserView();
    expect(takeOverOf(view.show, view, NOAH)).toEqual({ id: MIA.id, name: MIA.name });
    expect(takeOverOf(view.show, view, MIA)).toBeNull();
    expect(holderView(view.show, view, MIA)).toBe(view);
    expect(holderView(view.show, view, NOAH)).toBeNull();
  });

  it('is never a player, a guest, or anyone before the organiser view arrived', () => {
    const view = organiserView();
    expect(takeOverOf(view.show, view, ANA)).toBeNull();
    expect(takeOverOf(view.show, view, null)).toBeNull();
    expect(takeOverOf(view.show, null, NOAH)).toBeNull();
  });

  it('is not offered once the show is not live', () => {
    const view = organiserView();
    expect(takeOverOf({ ...view.show, state: 'ended' }, view, NOAH)).toBeNull();
  });
});

describe('the take-over line', () => {
  const accepted = (): Direct => vi.fn<Direct>(() => Promise.resolve({ ok: true }));
  const line = (direct: Direct = accepted(), lost = false) => (
    <TakeOver showId="show-1" holder="Mia" lost={lost} direct={direct} />
  );

  it('names the holder, asks first, and sends the take-over only on yes', () => {
    const direct = vi.fn<Direct>(() => Promise.resolve({ ok: true }));
    render(line(direct));
    expect(screen.getByText('Mia directs this show.')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Take over the direction' }));
    expect(screen.getByText('Take over the direction?')).toBeDefined();
    expect(direct).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'No' }));
    expect(screen.queryByText('Take over the direction?')).toBeNull();
    expect(direct).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Take over the direction' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yes, take over' }));
    expect(direct).toHaveBeenCalledWith('direction:takeOver', { showId: 'show-1' });
  });

  it('shows the server’s refusal', async () => {
    const direct = vi.fn<Direct>(() =>
      Promise.resolve({ ok: false, error: 'the show is not live' }),
    );
    render(line(direct));
    fireEvent.click(screen.getByRole('button', { name: 'Take over the direction' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yes, take over' }));
    expect((await screen.findByRole('alert')).textContent).toBe('the show is not live');
  });

  it('tells the former holder that they no longer direct the show', () => {
    render(line(undefined, true));
    expect(screen.getByRole('status').textContent).toBe('You no longer direct this show.');
  });
});

describe('losing the direction', () => {
  it('is noticed when the holding stops, and forgotten when it comes back', () => {
    const { result, rerender } = renderHook(({ holding }) => useLostDirection(holding), {
      initialProps: { holding: false },
    });
    // Never held: nothing was lost.
    expect(result.current).toBe(false);
    rerender({ holding: true });
    expect(result.current).toBe(false);
    rerender({ holding: false });
    expect(result.current).toBe(true);
    act(() => {
      rerender({ holding: true });
    });
    expect(result.current).toBe(false);
  });
});
