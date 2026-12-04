/**
 * @file   apps/web/src/shell/FocusBar.test.tsx
 * @brief  Tests the focus bar's panels: a bar button opens its panel, Escape from anywhere on
 *         the page closes it and hands the focus back to the button; the sound is the kit's
 *         toggle; the players' names with a case number only once revealed; "Your case N" for the
 *         owner alone; no chat button; in website mode the way back to Seasonal Entertainment stays in the bar (D62).
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ANA, liveView } from '../testing/views.js';
import { FocusBar, type FocusBarProps } from './FocusBar.js';

afterEach(cleanup);

const bar = (more: Partial<FocusBarProps> = {}) => (
  <FocusBar
    show={liveView('idle')}
    organiser={null}
    me={ANA}
    direct={vi.fn(() => Promise.resolve({ ok: true as const }))}
    target={createRef<HTMLElement>()}
    sound={{ on: false, toggle: vi.fn() }}
    website={false}
    {...more}
  />
);

describe('the focus bar panels', () => {
  it('opens the players panel from the bar and closes it on Escape', () => {
    render(bar());
    const button = screen.getByRole('button', { name: 'Players' });
    fireEvent.click(button);
    expect(screen.getByRole('complementary', { name: 'players' })).toBeDefined();
    // From the page, not from inside the panel: the focus may be anywhere.
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(screen.queryByRole('complementary', { name: 'players' })).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it('switches the sound with the kit toggle, which says whether it is on', () => {
    const toggle = vi.fn();
    const { rerender } = render(bar({ sound: { on: false, toggle } }));
    const sound = screen.getByRole('button', { name: 'Sound' });
    expect(sound.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(sound);
    expect(toggle).toHaveBeenCalledTimes(1);
    rerender(bar({ sound: { on: true, toggle } }));
    expect(screen.getByRole('button', { name: 'Sound' }).getAttribute('aria-pressed')).toBe('true');
  });

  it("lists the players by name, a case number only from that case's Owner step (D103)", () => {
    const { unmount } = render(bar({ show: liveView('open') }));
    fireEvent.click(screen.getByRole('button', { name: 'Players' }));
    const names = (): string[] =>
      screen.getAllByRole('listitem').map((li) => li.textContent.trim());
    expect(names()).toEqual(expect.arrayContaining(['Ana', 'bot-1']));
    expect(names().some((t) => /^\d/.test(t))).toBe(false);
    expect(names().indexOf('Ana')).toBeLessThan(names().indexOf('bot-1'));
    unmount();
    render(bar({ show: liveView('owner') }));
    fireEvent.click(screen.getByRole('button', { name: 'Players' }));
    expect(names()).toContain('7 Ana');
  });

  it('tells the owner alone which case is theirs', () => {
    const { unmount } = render(bar());
    expect(screen.getByText('Your case 7')).toBeDefined();
    unmount();
    render(bar({ me: { ...ANA, id: 'someone-else' } }));
    expect(screen.queryByText(/Your case/)).toBeNull();
  });

  it('sends the applause with the kit press button, which opens no panel', () => {
    const sent: string[] = [];
    const direct: FocusBarProps['direct'] = (event) => {
      sent.push(event);
      return Promise.resolve({ ok: true as const });
    };
    render(bar({ direct }));
    const applaud = screen.getByRole('button', { name: /Applaud/ });
    expect(applaud.getAttribute('aria-pressed')).toBeNull();
    expect(applaud.getAttribute('aria-expanded')).toBeNull();
    fireEvent.click(applaud);
    expect(sent).toEqual(['show:applaud']);
    expect(screen.queryByRole('complementary')).toBeNull();
  });

  it('has no chat button: the dock keeps the chat and its unread count (D106)', () => {
    render(bar());
    expect(screen.queryByRole('button', { name: /Chat/ })).toBeNull();
  });

  it('puts the game’s emblem before its name in the bar’s lead (D108)', () => {
    const { container } = render(bar());
    const lead = container.querySelector('.focus-lead');
    expect(lead?.textContent).toBe('Seasonal Cases');
    expect(lead?.firstElementChild?.tagName).toBe('IMG');
  });
});

describe('the way back', () => {
  it('stays in the bar in website mode and is not there otherwise', () => {
    const { unmount } = render(bar({ website: true }));
    expect(screen.getByTestId('back-link').getAttribute('href')).toBe('/games');
    unmount();
    render(bar());
    expect(screen.queryByTestId('back-link')).toBeNull();
  });
});
