/**
 * @file   apps/web/src/stage/OwnerBadge.test.tsx
 * @brief  Tests the owner's badge (D125): only at the "Owner" step; the found artifact's season figure,
 *         or all four for an artifact of no single season; "Case N belongs to <name>" with the rank chip.
 */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { KEY, liveView, STONE } from '../testing/views.js';
import { OwnerBadge } from './OwnerBadge.js';

afterEach(cleanup);

const seasons = (root: HTMLElement): (string | null)[] =>
  [...root.querySelectorAll('.sk-season-icon')].map((el) => el.getAttribute('data-sk-season'));

describe('the owner’s badge', () => {
  it('shows nothing before the "Owner" step', () => {
    const { container } = render(<OwnerBadge show={liveView('open', KEY)} />);
    expect(container.firstChild).toBeNull();
  });

  it('names the case and its owner, with the rank chip and the artifact’s season', () => {
    const { container } = render(<OwnerBadge show={liveView('owner', KEY)} />);
    const badge = screen.getByRole('status');
    expect(badge.textContent).toBe('Case 7 belongs toAnaRank 3');
    expect(seasons(container)).toEqual(['autumn']);
  });

  it('shows the four seasons for an artifact of all of them', () => {
    const { container } = render(<OwnerBadge show={liveView('owner', STONE)} />);
    expect(seasons(container)).toEqual(['spring', 'summer', 'autumn', 'winter']);
  });
});
