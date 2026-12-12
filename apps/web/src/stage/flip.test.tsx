/**
 * @file   apps/web/src/stage/flip.test.tsx
 * @brief  Tests the cases' glide (./flip.ts): each case moves by its spots' difference, read from the plan,
 *         not from the page; the lighter picture (BACKLOG 103 proposal 3) lasts from the flip until the
 *         longest flight is over, and not at all without a flip.
 */
import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useFlip } from './flip.js';
import type { Spot } from './spots.js';
import { FLIGHT_FACTOR_MAX } from './variety.js';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const MOTION = { travelMs: 900, travelEase: 'ease' };
const IDLE: Spot[] = [
  { x: 100, y: 50 },
  { x: 200, y: 50 },
];
const HELD: Spot[] = [
  { x: 80, y: 40 },
  { x: 200, y: 50 },
];

/** The stand-ins of one case: jsdom has no Web Animations; a read of the page's boxes would show in `rect`. */
interface Probe {
  readonly animate: ReturnType<typeof vi.fn>;
  readonly rect: ReturnType<typeof vi.fn>;
}

/** A stage with two cases, and each case's stand-ins. */
function staged(): { root: HTMLElement; probes: Probe[] } {
  const root = document.createElement('div');
  const probes: Probe[] = [];
  for (let i = 0; i < 2; i += 1) {
    const el = document.createElement('li');
    el.className = 'case-token';
    const probe = {
      animate: vi.fn(() => ({ cancel: vi.fn(), playState: 'finished' }) as unknown as Animation),
      rect: vi.fn(() => new DOMRect()),
    };
    el.animate = probe.animate;
    el.getBoundingClientRect = probe.rect;
    probes.push(probe);
    root.append(el);
  }
  return { root, probes };
}

const stage = (): HTMLElement => staged().root;

function flipped(root: HTMLElement) {
  const ref = { current: root };
  return renderHook(
    ({ held }) => {
      useFlip(ref, held ? HELD : IDLE, held, MOTION);
    },
    { initialProps: { held: false } },
  );
}

describe('the cases’ glide', () => {
  it('moves each case from its old spot to its new one, and leaves a case that stays alone', () => {
    const { root, probes } = staged();
    flipped(root).rerender({ held: true });
    const [moved, stayed] = probes;
    expect(moved?.animate).toHaveBeenCalledWith(
      [{ transform: 'translate(20px, 10px)' }, { transform: 'none' }],
      { duration: 900, easing: 'ease' },
    );
    expect(stayed?.animate).not.toHaveBeenCalled();
    for (const probe of probes) expect(probe.rect).not.toHaveBeenCalled();
  });
});

describe('the lighter picture while the cases glide', () => {
  it('lasts from the flip until the longest flight is over', () => {
    vi.useFakeTimers();
    const root = stage();
    const { rerender } = flipped(root);
    expect(root.classList.contains('is-gliding')).toBe(false);
    rerender({ held: true });
    expect(root.classList.contains('is-gliding')).toBe(true);
    vi.advanceTimersByTime(MOTION.travelMs);
    expect(root.classList.contains('is-gliding')).toBe(true);
    vi.advanceTimersByTime(MOTION.travelMs * (FLIGHT_FACTOR_MAX - 1));
    expect(root.classList.contains('is-gliding')).toBe(false);
  });

  it('does not start without a flip', () => {
    vi.useFakeTimers();
    const root = stage();
    const ref = { current: root };
    const { rerender } = renderHook(
      ({ spots }) => {
        useFlip(ref, spots, false, MOTION);
      },
      { initialProps: { spots: IDLE } },
    );
    rerender({ spots: HELD });
    expect(root.classList.contains('is-gliding')).toBe(false);
  });
});
