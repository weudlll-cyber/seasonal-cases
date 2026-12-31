/**
 * @file   apps/web/src/stage/recordStage.test.tsx
 * @brief  Tests what the stage offers the played match's recorder: a finished show's view without its secret.
 *
 * Responsibility: the recorder refuses a name that says it holds a secret, and no stage draws the result's secret or its
 *                 assignment, so the offered view carries neither (the bench puts back empty ones, ../screens/benchScreens.tsx).
 * Depends on:     vitest, @testing-library/react, ./recordStage.js, ../lib/gameRead.js, ../testing/views.js
 */
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { GAME_READ } from '../lib/gameRead.js';
import { liveView, resultOf } from '../testing/views.js';
import { useRecordedStage } from './recordStage.js';

const show = { ...liveView('idle'), state: 'ended' as const, result: resultOf(true) };

function Offer() {
  useRecordedStage({
    show,
    reveal: { seen: show, onRisen: () => undefined },
    organiser: null,
    me: null,
    direct: () => Promise.resolve({ ok: true }),
  });
  return null;
}

describe('the stage offers its recorder', () => {
  it('holds a result without its secret and its assignment, in the show and in what the audience sees', () => {
    const { unmount } = render(<Offer />);
    const text = JSON.stringify(GAME_READ.read('stage'));
    expect(text).toContain('"winners"');
    expect(text).not.toContain('secret');
    expect(text).not.toContain('assignment');
    unmount();
  });
});
