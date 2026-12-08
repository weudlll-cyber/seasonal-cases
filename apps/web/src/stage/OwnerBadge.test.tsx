/**
 * @file   apps/web/src/stage/OwnerBadge.test.tsx
 * @brief  Tests the owner's badge (D125, D128): only at the "Owner" step; the owner's whole player
 *         figure, else the found artifact's season figure, or all four for an artifact of no single
 *         season; "Case N belongs to <name>" with the rank chip; its name in the lead size, never the
 *         title size, and its place the plan's (D129).
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import type { PublicShowView } from '@sc/contracts';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { KEY, liveView, STONE } from '../testing/views.js';
import { OwnerBadge } from './OwnerBadge.js';

afterEach(cleanup);

// A path, not a URL object: jsdom replaces the URL class, which node:fs does not take.
const CSS = readFileSync(
  path.join(path.dirname(fileURLToPath(import.meta.url)), 'ownerBadge.css'),
  'utf8',
);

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

  it('names the owner in the lead size, never the title size, where the plan puts it', () => {
    expect(CSS).toMatch(/\.badge-name \{\s*font-size: var\(--sk-fit-font-size-lead,/);
    expect(CSS).not.toMatch(/font-size-title/);
    expect(CSS).toMatch(/bottom: var\(--tag-bottom, 4%\);/);
    expect(CSS).toMatch(/\.stage\[data-tag='below'\] \.owner-badge \{\s*left: 50%;/);
  });
});
