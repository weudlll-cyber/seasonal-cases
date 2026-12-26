/**
 * @file   apps/web/src/stage/OwnerBadge.test.tsx
 * @brief  Tests the owner's badge (D125, D128): only at the "Owner" step; the owner's whole player
 *         figure, else the found artifact's season figure, or all four for an artifact of no single
 *         season; "Case N belongs to <name>" with the rank chip, and the name kept whole in its title.
 *         The badge's size and place are CSS (./ownerBadge.css), shown by the pictures, not read here.
 */
import type { PublicShowView } from '@sc/contracts';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { KEY, liveView, STONE } from '../testing/views.js';
import { OwnerBadge } from './OwnerBadge.js';

afterEach(cleanup);

const seasons = (root: HTMLElement): (string | null)[] =>
  [...root.querySelectorAll('.sk-season-icon')].map((el) => el.getAttribute('data-sk-season'));

// The view with no owner figure on any case (a deleted owner, say).
const withoutFigures = (view: PublicShowView): PublicShowView => ({
  ...view,
  cases: view.cases.map((c) => ({ ...c, ownerFigure: null })),
});

describe('the owner’s badge', () => {
  it('shows nothing before the "Owner" step', () => {
    const { container } = render(<OwnerBadge show={liveView('open', KEY)} />);
    expect(container.firstChild).toBeNull();
  });

  it('waits while the reveal signal still holds the case closed ("Owner" set before the rise)', () => {
    const view = liveView('owner', KEY);
    const held = {
      ...view,
      cases: view.cases.map((c) => ({ ...c, opened: false, artifact: null })),
    };
    const { container } = render(<OwnerBadge show={held} />);
    expect(container.firstChild).toBeNull();
  });

  it('names the case and its owner, with the rank chip and the owner’s whole figure', () => {
    const { container } = render(<OwnerBadge show={liveView('owner', KEY)} />);
    const badge = screen.getByRole('status');
    expect(badge.textContent).toBe('Case 7 belongs toAnaRank 3');
    // The owner's whole player figure replaces the season figure (D128); the name stands beside it,
    // so the figure says nothing to a screen reader.
    expect(container.querySelectorAll('.player-figure.is-full')).toHaveLength(1);
    expect(screen.queryByRole('img', { name: /figure/ })).toBeNull();
    expect(seasons(container)).toEqual([]);
  });

  it('shows the artifact’s season where no owner figure is given, all four for an artifact of all', () => {
    const { container, rerender } = render(
      <OwnerBadge show={withoutFigures(liveView('owner', KEY))} />,
    );
    expect(seasons(container)).toEqual(['autumn']);
    rerender(<OwnerBadge show={withoutFigures(liveView('owner', STONE))} />);
    expect(seasons(container)).toEqual(['spring', 'summer', 'autumn', 'winter']);
  });

  it('keeps the name, its step badges and the rank together, the whole name in its title', () => {
    const { container } = render(<OwnerBadge show={liveView('owner', KEY)} />);
    const who = container.querySelector('.badge-who');
    const name = who?.querySelector('.badge-name');
    // Cut, where at all, by the shared name rule (D155).
    expect(name?.classList.contains('player-name')).toBe(true);
    expect(name?.getAttribute('title')).toBe(name?.textContent);
    expect(who?.querySelector('.rank-badge')).not.toBeNull();
  });
});
