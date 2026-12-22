/**
 * @file   apps/web/src/stage/travelLid.test.tsx
 * @brief  Tests that an opened case shuts its lid to the row's angle while it flies home (SC-N69).
 *
 * Responsibility: runs `useHomeward` on an opened front case whose place stands in a row, with
 *                 `Element.animate` replaced by spies, and reads what the lid is animated to.
 * Depends on:     vitest, @testing-library/react, ./travel.js
 */
import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useHomeward } from './travel.js';

const PLAN = { flight: 'arc', ms: 1000 } as const;

function stage(open: boolean): { front: HTMLElement; lid: HTMLElement } {
  document.body.innerHTML = `
    <main class="stage-screen">
      <li class="case-token" data-case="7"><div class="case-picture"></div></li>
      <div class="centre-case"><div class="case-picture${open ? ' is-open' : ''}"><div class="cp-lid"></div></div></div>
    </main>`;
  const front = document.querySelector<HTMLElement>('.centre-case');
  const lid = document.querySelector<HTMLElement>('.cp-lid');
  if (front === null || lid === null) throw new Error('markup');
  return { front, lid };
}

describe('the lid on the way home', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shuts from the opened angle to the row angle over the first part of the flight and stays', () => {
    const { front, lid } = stage(true);
    front.animate = vi.fn(() => ({ cancel: vi.fn() }) as unknown as Animation);
    const lidAnimate = vi.fn(() => ({ cancel: vi.fn() }) as unknown as Animation);
    lid.animate = lidAnimate;
    renderHook(() => {
      useHomeward({ current: front }, 7, true, PLAN);
    });
    vi.advanceTimersByTime(1000);
    expect(lidAnimate).toHaveBeenCalledTimes(1);
    const [frames, timing] = lidAnimate.mock.calls[0] as unknown as [
      { transform: string }[],
      KeyframeAnimationOptions,
    ];
    expect(frames[0]?.transform).toContain('var(--lid-open-deg');
    expect(frames[1]?.transform).toContain('var(--row-lid-deg)');
    expect(timing.fill).toBe('forwards');
    expect(Number(timing.duration)).toBeLessThan(PLAN.ms);
  });

  it('leaves a lid alone on a case that is not open', () => {
    const { front, lid } = stage(false);
    front.animate = vi.fn(() => ({ cancel: vi.fn() }) as unknown as Animation);
    const lidAnimate = vi.fn();
    lid.animate = lidAnimate;
    renderHook(() => {
      useHomeward({ current: front }, 7, true, PLAN);
    });
    vi.advanceTimersByTime(1000);
    expect(lidAnimate).not.toHaveBeenCalled();
  });
});
