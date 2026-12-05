/**
 * @file   apps/web/src/stage/Plaques.test.tsx
 * @brief  Tests the prize plaques from a given view: in play, found with the owner still to come,
 *         found with the owner named, the plaque lit at the front, the count and the commitment.
 */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { KEY, LEAF, liveView, STONE } from '../testing/views.js';
import { Plaques, plaques } from './Plaques.js';

afterEach(cleanup);

const rows = (show: Parameters<typeof plaques>[0]) =>
  plaques(show).map((p) => [p.artifact.name, p.state, p.status]);

describe('plaques', () => {
  it('shows every prize in slot order, none for the blank, all in play before anything is opened', () => {
    expect(rows(liveView('selected'))).toEqual([
      ['Halving Stone', 'play', 'in play'],
      ['Season Key', 'play', 'in play'],
    ]);
  });

  it('lights a prize when its case opens, and names the owner only from the "Owner" step', () => {
    expect(rows(liveView('open'))[0]).toEqual(['Halving Stone', 'lit', 'case 7 · owner next']);
    expect(rows(liveView('owner'))[0]).toEqual(['Halving Stone', 'lit', 'case 7 · Ana']);
  });

  it('keeps a found prize readable with its case and owner once the case has left the front', () => {
    // Case 3 held the Season Key and is back on the stage; case 7 is selected now.
    const show = liveView('selected', STONE, { 3: KEY });
    expect(rows(show)[1]).toEqual(['Season Key', 'found', 'case 3 · bot-3']);
  });

  it('has no plaque for the artifact without a prize, however often it is found', () => {
    expect(rows(liveView('open', LEAF))).toHaveLength(2);
  });
});

describe('Plaques', () => {
  it('renders a plaque per prize with its title and where it stands, the count and the commitment', () => {
    render(<Plaques show={liveView('selected', STONE, { 3: KEY })} />);
    const list = screen.getByRole('list', { name: 'Prizes' }).querySelectorAll('li');
    expect([...list].map((li) => li.getAttribute('data-state'))).toEqual(['play', 'found']);
    expect(list[0]?.textContent).toContain('Prize 1 · Gold');
    expect(list[1]?.textContent).toContain('case 3 · bot-3');
    expect(screen.getByText('1 of 2 found')).toBeDefined();
    expect(screen.getByText(/^commitment c0ffee/)).toBeDefined();
  });

  it('says every image once: the name is written by the plaque, not twice by the emblem', () => {
    const { container } = render(<Plaques show={liveView('selected')} />);
    expect(container.querySelectorAll('.plaque .artifact-name')).toHaveLength(0);
    expect(container.querySelectorAll('.plaque .artifact-shape')).toHaveLength(2);
  });

  it('is not there before sealing', () => {
    const { container } = render(<Plaques show={{ ...liveView('idle'), commitment: null }} />);
    expect(container.innerHTML).toBe('');
  });
});
