/**
 * @file   apps/web/src/lib/session.test.tsx
 * @brief  Tests the session hook's read of api/me: a failed read (the server restarting) is asked
 *         again and never settles on "signed out", so the direction holder's page recovers (D109).
 * Depends on: vitest, @testing-library/react, ./session.js (./base.js is replaced)
 */
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RETRY_MS, useSession } from './session.js';

const answers = vi.hoisted(() => ({ api: vi.fn() }));
vi.mock('./base.js', () => ({ api: answers.api, post: vi.fn() }));

const MIA = { id: 'a1', name: 'Mia', role: 'organiser', rank: 0 };

describe('useSession', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    answers.api.mockReset();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps loading while the server does not answer, then takes the signed-in user', async () => {
    answers.api
      .mockRejectedValueOnce(new Error('bad gateway'))
      .mockRejectedValueOnce(new Error('bad gateway'))
      .mockResolvedValueOnce({ me: MIA });
    const { result } = renderHook(() => useSession());
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    // The first read failed: neither signed out nor signed in yet.
    expect(result.current.me).toBeUndefined();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(RETRY_MS * 2);
    });
    expect(result.current.me).toEqual(MIA);
    expect(answers.api).toHaveBeenCalledTimes(3);
  });

  it('settles on null when the server answers that nobody is signed in', async () => {
    answers.api.mockResolvedValueOnce({ me: null });
    const { result } = renderHook(() => useSession());
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(result.current.me).toBeNull();
  });

  it('asks no more once the page is gone', async () => {
    answers.api.mockRejectedValue(new Error('down'));
    const { unmount } = renderHook(() => useSession());
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    unmount();
    await vi.advanceTimersByTimeAsync(RETRY_MS * 5);
    expect(answers.api).toHaveBeenCalledTimes(1);
  });
});
