// @vitest-environment jsdom
/**
 * @file   apps/web/src/stage/motionMark.test.ts
 * @brief  The motion mark is on for the motion's time only.
 * Depends on:     vitest, ./motionMark.js
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

import { markMoving } from './motionMark.js';

afterEach(() => {
  vi.useRealTimers();
});

describe('markMoving', () => {
  it('marks the part and takes the mark off when the motion has ended', () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    markMoving(el, 'flight', 900);
    expect(el.getAttribute('data-sk-motion')).toBe('flight');
    vi.advanceTimersByTime(900);
    expect(el.hasAttribute('data-sk-motion')).toBe(false);
  });

  it('takes the mark off at once when the motion is stopped', () => {
    const el = document.createElement('div');
    markMoving(el, 'flight', 900)();
    expect(el.hasAttribute('data-sk-motion')).toBe(false);
  });
});
