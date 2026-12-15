/**
 * @file   apps/web/src/stage/Plaques.test.tsx
 * @brief  Tests the prize plaques from a given view: in play, found with the owner still to come,
 *         found with the owner named, the plaque lit at the front, the short state, a tap showing the
 *         full name (D126), the commitment; after the end, each winner only once the ceremony has
 *         shown its prize (D150).
 */
import type { PublicShowView } from '@sc/contracts';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { figureFor, KEY, LEAF, liveView, resultOf, STONE } from '../testing/views.js';
import { Plaques, plaques } from './Plaques.js';

afterEach(cleanup);

const rows = (show: Parameters<typeof plaques>[0]) =>
  plaques(show).map((p) => [p.artifact.name, p.state, p.status]);
const shorts = (show: Parameters<typeof plaques>[0]) => plaques(show).map((p) => p.short);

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

  it('has a short state for a short plaque: in play, owner next, or the winner (D126)', () => {
    expect(shorts(liveView('selected'))).toEqual(['in play', 'in play']);
    expect(shorts(liveView('open'))[0]).toBe('owner next');
    expect(shorts(liveView('owner'))[0]).toBe('Ana');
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

// Three prizes, all still in closed cases when the show ends.
const CROWN = { id: 'prize-3', name: 'Frost Crown', season: 'winter', prizeSlot: 3 } as const;
const ended = (): PublicShowView => {
  const base = liveView('idle');
  const result = resultOf(true);
  const third = {
    slot: 3,
    label: '',
    artifact: CROWN,
    caseNumber: 11,
    ownerName: null,
    ownerFigure: figureFor('nobody'),
  };
  return {
    ...base,
    state: 'ended',
    artifactTable: [STONE, KEY, CROWN, LEAF],
    result: { ...result, winners: [...result.winners, third] },
  };
};

describe('the plaques in the ceremony', () => {
  const statuses = (shown: number) => plaques(ended(), shown).map((p) => p.status);

  it('are all in play before the ceremony has shown a prize', () => {
    expect(statuses(0)).toEqual(['in play', 'in play', 'in play']);
  });

  it('show prize 3 alone once it is revealed, then prize 2, then all', () => {
    expect(statuses(1)).toEqual(['in play', 'in play', 'case 11 · not won']);
    expect(statuses(2)).toEqual(['in play', 'case 9 · bot-9', 'case 11 · not won']);
    expect(statuses(3)).toEqual(['case 4 · Ana', 'case 9 · bot-9', 'case 11 · not won']);
  });

  it('keep an owner not yet shown in play for the ceremony', () => {
    const atOpen: PublicShowView = { ...liveView('open'), state: 'ended' };
    expect(plaques(atOpen)[0]?.status).toBe('case 7 · owner next');
    const atOwner: PublicShowView = { ...liveView('owner'), state: 'ended' };
    expect(plaques(atOwner)[0]?.status).toBe('case 7 · Ana');
  });
});

describe('Plaques', () => {
  it('renders a plaque per prize with its number, name, title and where it stands, and the commitment', () => {
    render(<Plaques show={liveView('selected', STONE, { 3: KEY })} />);
    const list = screen.getByRole('list', { name: 'Prizes' }).querySelectorAll('li');
    expect([...list].map((li) => li.getAttribute('data-state'))).toEqual(['play', 'found']);
    expect(list[0]?.getAttribute('title')).toContain('Prize 1 · Gold');
    expect(list[0]?.querySelector('.plaque-number')?.textContent).toBe('1');
    expect(list[0]?.querySelector('.plaque-name')?.textContent).toBe('Halving Stone');
    expect(list[1]?.textContent).toContain('case 3 · bot-3');
    expect(screen.getByText(/^commitment c0ffee/)).toBeDefined();
  });

  it('shows the full name on a tap', () => {
    render(<Plaques show={liveView('selected')} />);
    const first = screen.getAllByRole('button')[0];
    expect(first?.getAttribute('aria-expanded')).toBe('false');
    if (first !== undefined) fireEvent.click(first);
    expect(first?.getAttribute('aria-expanded')).toBe('true');
    expect(first?.closest('li')?.getAttribute('data-open')).toBe('true');
  });

  it('marks the edge of the row that has plaques beyond it, and takes the mark off at the end', () => {
    const { container } = render(<Plaques show={liveView('selected')} />);
    const row = container.querySelector<HTMLElement>('.plaque-row');
    if (row === null) throw new Error('no plaque row');
    expect(row.dataset['moreRight']).toBe('false');
    Object.defineProperty(row, 'scrollWidth', { value: 500 });
    Object.defineProperty(row, 'clientWidth', { value: 300 });
    fireEvent.scroll(row);
    expect([row.dataset['moreLeft'], row.dataset['moreRight']]).toEqual(['false', 'true']);
    row.scrollLeft = 200;
    fireEvent.scroll(row);
    expect([row.dataset['moreLeft'], row.dataset['moreRight']]).toEqual(['true', 'false']);
  });

  it('is not there before sealing', () => {
    const { container } = render(<Plaques show={{ ...liveView('idle'), commitment: null }} />);
    expect(container.innerHTML).toBe('');
  });
});
