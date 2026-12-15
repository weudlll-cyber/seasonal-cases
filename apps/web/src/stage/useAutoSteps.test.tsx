/**
 * @file   apps/web/src/stage/useAutoSteps.test.tsx
 * @brief  Tests the host's "Auto" (D154): the order of the automatic steps and stepping in by hand.
 */
import type { RevealStep } from '@sc/contracts';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { liveView, MIA, NOAH, organiserOf } from '../testing/views.js';
import { StageUnderTest } from '../testing/StageUnderTest.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const direct = vi.fn(() => Promise.resolve({ ok: true as const }));
const PAUSE = liveView('idle').presentation.autoSeconds * 1000;

const stage = (step: RevealStep, holder = MIA) => {
  const show = liveView(step);
  return (
    <StageUnderTest show={show} organiser={organiserOf(show, holder)} me={MIA} direct={direct} />
  );
};

// The steps the client has sent, in order.
const sent = () =>
  direct.mock.calls.map((c) => (c as unknown as [string, { step?: string }])[1].step);

const wait = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });

const auto = () => screen.getByRole<HTMLInputElement>('checkbox', { name: 'Auto' });

const started = (step: RevealStep) => {
  direct.mockClear();
  const view = render(stage(step));
  fireEvent.click(auto());
  return view;
};

describe('the host’s "Auto"', () => {
  it('is off at first and sends nothing', async () => {
    direct.mockClear();
    render(stage('open'));
    expect(auto().checked).toBe(false);
    await wait(PAUSE * 3);
    expect(sent()).toEqual([]);
  });

  it('after Open runs Owner, after the same pause Back to stage', async () => {
    const { rerender } = started('open');
    await wait(PAUSE - 1);
    expect(sent()).toEqual([]);
    await wait(1);
    expect(sent()).toEqual(['owner']);
    rerender(stage('owner'));
    await wait(PAUSE);
    expect(sent()).toEqual(['owner', 'return']);
    rerender(stage('idle'));
    await wait(PAUSE * 3);
    expect(sent()).toEqual(['owner', 'return']);
    expect(auto().checked).toBe(true);
  });

  it('a step pressed by hand goes at once and drops its timer', async () => {
    const { rerender } = started('open');
    fireEvent.click(screen.getByRole('button', { name: 'Owner' }));
    await wait(PAUSE * 2);
    expect(sent()).toEqual(['owner']);
    rerender(stage('owner'));
    await wait(PAUSE);
    expect(sent()).toEqual(['owner', 'return']);
  });

  it('unticked, sends no further step', async () => {
    started('open');
    await wait(PAUSE / 2);
    fireEvent.click(auto());
    await wait(PAUSE * 3);
    expect(sent()).toEqual([]);
  });

  it('is off again after the direction was handed over', async () => {
    const { rerender } = started('open');
    rerender(stage('open', NOAH));
    await wait(PAUSE * 2);
    expect(sent()).toEqual([]);
    rerender(stage('open'));
    expect(auto().checked).toBe(false);
  });

  it('drops the timer when the stage is left', async () => {
    const { unmount } = started('open');
    unmount();
    await wait(PAUSE * 2);
    expect(sent()).toEqual([]);
  });
});
