/**
 * @file   apps/web/src/stage/Stage.test.tsx
 * @brief  Tests the stage: every step state rendered from a given view, the live region that
 *         says the opened artifact at once (D52), and the direction bar for the direction holder
 *         only (after the end: ./moments.test.tsx).
 */
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ANA, KEY, LEAF, liveView, MIA, organiserOf, NOAH } from '../testing/views.js';
import { StageUnderTest } from '../testing/StageUnderTest.js';

afterEach(cleanup);

const direct = vi.fn(() => Promise.resolve({ ok: true as const }));

function renderStage(
  step: Parameters<typeof liveView>[0],
  artifact = liveView('idle').artifactTable[0],
) {
  const show = liveView(step, artifact);
  return render(<StageUnderTest show={show} organiser={null} me={ANA} direct={direct} />);
}

describe('the step states', () => {
  it('idle: every case on the stage with its number and owner, nothing dimmed', () => {
    const { container } = renderStage('idle');
    expect(container.querySelectorAll('.case-token')).toHaveLength(12);
    // Ana owns case 7 and sees "Yours"; every other case shows its number alone (D103, D104).
    expect(screen.getByLabelText('Case 7, Yours')).toBeDefined();
    expect(screen.getByLabelText('Case 3')).toBeDefined();
    expect(container.textContent).not.toContain('bot-');
    expect(container.querySelector('.stage-screen')?.getAttribute('data-dimmed')).toBe('false');
    expect(container.querySelector('.centre')).toBeNull();
  });

  it('selected: the case comes to the front, the lights go down, no content yet', () => {
    const { container } = renderStage('selected');
    expect(container.querySelector('.stage-screen')?.getAttribute('data-dimmed')).toBe('true');
    const centre = container.querySelector('.centre');
    expect(centre?.querySelector('.cp-number')?.textContent).toBe('7');
    expect(centre?.querySelector('.case-picture')?.getAttribute('data-state')).toBe('closed');
    expect(centre?.querySelector('.artifact')).toBeNull();
    // No meaning yet: only its room, held empty and hidden, so the case stands where it will open (SC-N42).
    expect(centre?.querySelector('.centre-meaning:not(.is-held)')).toBeNull();
    const held = centre?.querySelectorAll('.is-held') ?? [];
    expect(held).toHaveLength(2);
    for (const p of held) {
      expect(p.textContent.trim()).toBe('');
      expect(p.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('open: the artifact appears with its meaning, "Prize 1 · Gold"', () => {
    const { container } = renderStage('open');
    expect(container.querySelector('.centre [data-artifact]')?.getAttribute('data-artifact')).toBe(
      'Halving Stone',
    );
    expect(container.querySelector('.centre-meaning')?.textContent).toBe('Prize 1 · Gold');
    expect(container.querySelector('.owner-badge')).toBeNull();
  });

  it('open: the meaning is a new line, so its fade starts when it is revealed', () => {
    const at = (step: 'selected' | 'open') => (
      <StageUnderTest show={liveView(step)} organiser={null} me={ANA} direct={direct} />
    );
    const { container, rerender } = render(at('selected'));
    const held = container.querySelector('.centre-meaning');
    rerender(at('open'));
    expect(container.querySelector('.centre-meaning')).not.toBe(held);
  });

  it('open on a prize without a label: "Prize 2"; on a blank: "No prize"', () => {
    const { container } = renderStage('open', KEY);
    expect(container.querySelector('.centre-meaning')?.textContent).toBe('Prize 2');
    cleanup();
    const blank = renderStage('open', LEAF);
    expect(blank.container.querySelector('.centre-meaning')?.textContent).toBe('No prize');
  });

  it('owner: the lower third with the name and rank badge, confetti on the main prize', () => {
    const { container } = renderStage('owner');
    const lower = screen.getByRole('status');
    expect(lower.textContent).toContain('Ana');
    expect(within(lower).getByText('Rank 3')).toBeDefined();
    expect(container.querySelector('.confetti')).not.toBeNull();
  });

  it('owner on a blank: the lower third without confetti', () => {
    const { container } = renderStage('owner', LEAF);
    expect(screen.getByRole('status').textContent).toContain('Ana');
    expect(container.querySelector('.confetti')).toBeNull();
  });
});

describe('the direction bar', () => {
  it('appears for the direction holder, with the next step enabled', () => {
    const show = liveView('selected');
    render(
      <StageUnderTest show={show} organiser={organiserOf(show, MIA)} me={MIA} direct={direct} />,
    );
    const bar = screen.getByRole('navigation', { name: 'Direction' });
    expect(within(bar).getByRole('button', { name: 'Open' }).hasAttribute('disabled')).toBe(false);
    expect(within(bar).getByRole('button', { name: 'Owner' }).hasAttribute('disabled')).toBe(true);
    fireEvent.click(within(bar).getByRole('button', { name: 'Open' }));
    expect(direct).toHaveBeenCalledWith('direction:step', { showId: 'show-1', step: 'open' });
  });

  it('lets the holder select a case by clicking it', () => {
    const show = liveView('idle');
    render(
      <StageUnderTest show={show} organiser={organiserOf(show, MIA)} me={MIA} direct={direct} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Select Case 3' }));
    expect(direct).toHaveBeenCalledWith('direction:select', { showId: 'show-1', caseNumber: 3 });
  });

  it('does not appear for another organiser, a player or a guest', () => {
    const show = liveView('selected');
    for (const [me, organiser] of [
      [NOAH, organiserOf(show, MIA)],
      [ANA, null],
      [null, null],
    ] as const) {
      render(<StageUnderTest show={show} organiser={organiser} me={me} direct={direct} />);
      expect(screen.queryByRole('navigation', { name: 'Direction' })).toBeNull();
      expect(screen.queryByRole('button', { name: /^Select Case/ })).toBeNull();
      cleanup();
    }
  });
});

describe('the opened artifact for a screen reader (D52)', () => {
  it('is said at the open step, in a polite live region already there at "selected"', () => {
    const view = (step: 'selected' | 'open') => (
      <StageUnderTest show={liveView(step)} organiser={null} me={ANA} direct={direct} />
    );
    const { container, rerender } = render(view('selected'));
    const region = container.querySelector('.centre [aria-live="polite"]');
    expect(region?.className).toBe('sk-visually-hidden');
    expect(region?.textContent).toBe('');
    rerender(view('open'));
    // The same element, so the change is announced; text at once, not after the picture.
    expect(container.querySelector('.centre [aria-live="polite"]')).toBe(region);
    expect(region?.textContent).toBe('Case 7: Halving Stone, Prize 1 · Gold');
  });
});

describe('the reveal', () => {
  // The artifact's rise as a browser would run it: it ends when the test says so.
  function rising() {
    let end = () => {};
    const finished = new Promise<void>((resolve) => {
      end = resolve;
    });
    Object.defineProperty(Element.prototype, 'getAnimations', {
      configurable: true,
      value(this: Element) {
        return this.classList.contains('cp-content') ? [{ finished }] : [];
      },
    });
    return () =>
      act(async () => {
        end();
        await finished;
      });
  }

  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'getAnimations');
  });

  const outcome = (container: HTMLElement) => ({
    cases: screen.getByText(/cases? left$/).textContent,
    prizes: screen.getByText(/prizes? left$/).textContent,
    plaque: container.querySelector('.plaque')?.getAttribute('data-state'),
    name: container.querySelector('.rise-label:not(.is-held)')?.textContent ?? null,
    meaning: container.querySelector('.centre-meaning:not(.is-held)')?.textContent ?? null,
  });

  it('tells nothing from Open until the artifact has risen, then all of it at once', async () => {
    const risen = rising();
    const at = (step: 'selected' | 'open') => (
      <StageUnderTest
        show={liveView(step)}
        organiser={null}
        me={ANA}
        direct={direct}
        sound={{ on: false, toggle: () => {} }}
      />
    );
    const { container, rerender } = render(at('selected'));
    const before = outcome(container);
    rerender(at('open'));
    expect(container.querySelector('.case-picture.is-opening')).not.toBeNull();
    expect(outcome(container)).toEqual(before);
    await risen();
    const after = outcome(container);
    expect(after.cases).not.toBe(before.cases);
    expect(after.prizes).not.toBe(before.prizes);
    expect(after.plaque).toBe('lit');
    expect(after.name).toBe('Halving Stone');
    expect(after.meaning).toBe('Prize 1 · Gold');
  });
});
