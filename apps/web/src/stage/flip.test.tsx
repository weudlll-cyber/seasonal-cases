/**
 * @file   apps/web/src/stage/flip.test.tsx
 * @brief  Tests the glide's lighter picture (BACKLOG 103 proposal 3): the stage carries `is-gliding`
 *         from the flip until the travel time is over, and not at all without a flip.
 */
import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useFlip } from './flip.js';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const MOTION = { travelMs: 900, travelEase: 'ease' };

/** A stage with two cases; jsdom has no Web Animations, so `animate` answers a stand-in. */
function stage(): HTMLElement {
  const root = document.createElement('div');
  for (let i = 0; i < 2; i += 1) {
    const el = document.createElement('li');
    el.className = 'case-token';
    el.animate = vi.fn(() => ({ cancel: vi.fn(), playState: 'running' }) as unknown as Animation);
    root.append(el);
  }
  return root;
}

describe('the lighter picture while the cases glide', () => {
  it('lasts from the flip to the end of the travel', () => {
    vi.useFakeTimers();
    const ref = { current: stage() };
    const { rerender } = renderHook(
      ({ held }) => {
        useFlip(ref, 'plan', held, MOTION);
      },
      {
        initialProps: { held: false },
      },
    );
    expect(ref.current.classList.contains('is-gliding')).toBe(false);
    rerender({ held: true });
    expect(ref.current.classList.contains('is-gliding')).toBe(true);
    vi.advanceTimersByTime(MOTION.travelMs);
    expect(ref.current.classList.contains('is-gliding')).toBe(false);
  });

  it('does not start without a flip', () => {
    vi.useFakeTimers();
    const ref = { current: stage() };
    const { rerender } = renderHook(
      ({ key }) => {
        useFlip(ref, key, false, MOTION);
      },
      {
        initialProps: { key: 'plan-a' },
      },
    );
    rerender({ key: 'plan-b' });
    expect(ref.current.classList.contains('is-gliding')).toBe(false);
  });
});
