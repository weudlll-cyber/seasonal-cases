/**
 * @file   apps/web/src/stage/CaseToken.test.tsx
 * @brief  Pins the cause of the back glide's stutter (SC-N69): a holder's case keeps its element, and so its drawn
 *         picture, when the step stops it being selectable and when it may be selected again.
 *
 * Responsibility: the direction holder's unopened case is one button throughout; `disabled` and its name follow
 *                 `onSelect`. A div that became a button was a new element: React drew all thirty pictures anew
 *                 (126 renders of `CasePicture` in "Back to stage", 2 in a selection).
 * Depends on:     @testing-library/react, vitest, ./CaseToken.js, ../testing/views.js
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { liveView } from '../testing/views.js';
import { CaseToken, type CaseTokenProps } from './CaseToken.js';

afterEach(cleanup);

const view = liveView('idle').cases[0];
if (view === undefined) throw new Error('the test show has no case');

const props = (more: Partial<CaseTokenProps>): CaseTokenProps => ({
  showId: 'show-1',
  view,
  owner: null,
  spot: null,
  plate: null,
  away: false,
  ...more,
});

const list = (p: CaseTokenProps) => (
  <ol>
    <CaseToken {...p} />
  </ol>
);

describe("a case on the direction holder's stage", () => {
  it('is the same element, with the same picture, when it may not be selected and when it may', () => {
    const select = vi.fn();
    const { container, rerender } = render(list(props({ holder: true, onSelect: select })));
    const body = container.querySelector('.case-body');
    const picture = container.querySelector('.case-picture');
    expect(body?.tagName).toBe('BUTTON');

    rerender(list(props({ holder: true })));
    expect(container.querySelector('.case-body')).toBe(body);
    expect(container.querySelector('.case-picture')).toBe(picture);
    expect(screen.queryByRole('button', { name: /^Select Case/ })).toBeNull();
    expect((body as HTMLButtonElement).disabled).toBe(true);

    rerender(list(props({ holder: true, onSelect: select })));
    expect(container.querySelector('.case-body')).toBe(body);
    expect(container.querySelector('.case-picture')).toBe(picture);
    fireEvent.click(screen.getByRole('button', { name: 'Select Case 1' }));
    expect(select).toHaveBeenCalledWith(1);
  });

  it('is plain content for everyone else, whatever the step', () => {
    const { container } = render(list(props({})));
    expect(container.querySelector('button')).toBeNull();
  });
});
