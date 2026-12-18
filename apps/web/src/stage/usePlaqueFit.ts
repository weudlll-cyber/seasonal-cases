/**
 * @file   apps/web/src/stage/usePlaqueFit.ts
 * @brief  Sets the prize row's columns and marks each plaque narrower than its full state as short.
 *
 * Responsibility: the slim prize row (./Plaques.tsx, D126) gives each plaque an even share of the row:
 *                 one line where the plaques fit at their least width (the number and artifact name whole, D136,
 *                 and a winner's first ten characters, D155), balanced lines where they do not
 *                 (`--cols`, never a sideways scroll on a PC), at most two shown, one on a low screen (the
 *                 kit's mark), the rest scrolling down in the row (`capLines`). Where that share is narrower
 *                 than the plaque's full state, the plaque shows the dot, the number, the name and the
 *                 short state (./plaques.css). The full state stays in the plaque's text, visually hidden,
 *                 so its width is measured in both forms. On a phone every plaque is short and `--cols` is how many
 *                 whole plaques the row shows at once, the others swiped to (SC-N74); where narrow plaques would make
 *                 the row taller than a quarter of the screen, they are wider and fewer show (`keepLow`). Gives the
 *                 screen the row's height (`--plaques-h`) for a phone's front layer.
 *                 Marks the row's scroll box while plaques lie beyond an edge (`data-more-left`,
 *                 `data-more-right`).
 *                 Whether the row may stay pinned is the kit's answer (`usePinFit`, the row's
 *                 `data-sk-pin`, ./plaques.css): a phone's row that is half the room in sight or more is
 *                 not pinned, so the cases can be seen under it; the hook takes its answer and writes the height
 *                 (0 where free). The row has no observer on the screen and no read of its height.
 *                 Measures again when the size of the row or a plaque's text, the texts themselves (`key`) or
 *                 the room in sight change.
 * Depends on:     react, @seasonal/kit/react (PinFit), @sc/ui, ../lib/PlayerName.js
 */
import type { PinFit } from '@seasonal/kit/react';
import { onNextFrame } from '@sc/ui';
import { useLayoutEffect, useRef, type RefObject } from 'react';

import { fullWidth, leastWidth } from '../lib/PlayerName.js';

// The gap between the number and the name (./plaques.css `.plaque-head`).
const HEAD_GAP = 4;
// A plaque's least width in its font's em: the short form, "in play" beside the dot.
const LEAST_EM = 5.4;
// A phone plaque's least width in that em: its words wrap under the dot and the figure, a long one staying whole.
const PHONE_EM = 7;
// The least width of a phone plaque in a row kept low: the dot and the figure stand beside the text. The row is
// kept low above this share of its screen.
const WIDE_EM = 10;
const LOW_SHARE = 0.25;
// The body's border and padding around a phone plaque's text.
const PHONE_FRAME = 12;
// The layout is the kit's (K164, K167): a phone swipes its row sideways; a PC under the kit's low-strip height
// (the mark `data-sk-low-strip` on <html>) gets one line.
const root = (): HTMLElement => document.documentElement;

/** Whether one plaque's full state is wider than the room its text has (the name is always shown, D136). */
function tooNarrow(li: HTMLElement): boolean {
  const text = li.querySelector<HTMLElement>('.plaque-text');
  const status = li.querySelector<HTMLElement>('.plaque-status');
  if (text === null || status === null) return false;
  return wholeWidth(status) > text.clientWidth + 0.5;
}

/** The width of a plaque's full state with nothing cut: a winner's name gives way in the line, so it counts whole. */
function wholeWidth(status: HTMLElement): number {
  const name = status.querySelector<HTMLElement>('.player-name');
  if (name === null) return status.scrollWidth;
  const where = status.querySelector<HTMLElement>('.plaque-where');
  return (where?.offsetWidth ?? 0) + fullWidth(name);
}

/** The width one plaque needs to show its number and name whole (D136) and its winner's first ten characters
 * (D155): the widest of the two lines and what stands around the text (dot, figure, padding, border). */
function headWidth(list: HTMLElement): number {
  return Math.max(
    0,
    ...[...list.children].map((li) => {
      const text = li.querySelector<HTMLElement>('.plaque-text');
      const number = li.querySelector<HTMLElement>('.plaque-number');
      const name = li.querySelector<HTMLElement>('.plaque-name');
      if (text === null || number === null || name === null) return 0;
      const head = number.offsetWidth + HEAD_GAP + name.scrollWidth;
      const winner = li.querySelector<HTMLElement>('.plaque-status .player-name');
      const need = Math.max(head, winner === null ? 0 : leastWidth(winner));
      return need + (li as HTMLElement).offsetWidth - text.clientWidth;
    }),
  );
}

/** A phone plaque's least width: `em` of its font, or more where a winner's first ten characters need it (D155). */
function phoneWidth(list: HTMLElement, fontSize: number, em: number): number {
  const winners = [...list.querySelectorAll<HTMLElement>('.plaque-status .player-name')];
  return Math.max(fontSize * em, ...winners.map((w) => leastWidth(w) + PHONE_FRAME));
}

/**
 * The row's columns: as many plaques as fit at their least width (the short form, or the number and name
 * whole where that is wider) side by side; where more do not fit, the lines are balanced (10 on 9 places: two
 * lines of 5), so every plaque has the same width. A phone's row is one line that swipes: its columns are the
 * whole plaques that fit at once, so none is cut at the edge.
 */
function columns(list: HTMLElement, phoneEm = PHONE_EM): number {
  const n = list.children.length;
  const style = getComputedStyle(list);
  const phone = root().dataset['skView'] === 'phone';
  const fontSize = parseFloat(style.fontSize);
  const least = phone
    ? phoneWidth(list, fontSize, phoneEm)
    : Math.max(fontSize * LEAST_EM, headWidth(list));
  const gap = parseFloat(style.columnGap) || 0;
  const fit = Math.max(1, Math.floor((list.clientWidth + gap) / (least + gap)));
  if (phone) return Math.max(1, Math.min(n, fit));
  const lines = Math.ceil(n / Math.max(1, Math.min(n, fit)));
  return Math.max(1, Math.ceil(n / lines));
}

/** A phone's row that is taller than `LOW_SHARE` of the room in sight takes wider plaques, one whole at the least, so
 * the front case and its owner's badge stay in sight under it (SC-N74). */
function keepLow(list: HTMLElement, row: HTMLElement | null, room: number): void {
  if (root().dataset['skView'] !== 'phone' || row === null) return;
  if (row.offsetHeight <= room * LOW_SHARE) return;
  list.style.setProperty('--cols', String(columns(list, WIDE_EM)));
}

/**
 * A PC's row shows at most two lines of plaques, one on a low screen (the kit's mark); more scroll down
 * inside it (SC-N39 piece 5: the arena keeps the height its cases need). The cap is the measured top of
 * the first line that does not fit, so a plaque whose short state wraps is never cut.
 */
function capLines(list: HTMLElement): void {
  const phone = root().dataset['skView'] === 'phone';
  const allowed = root().hasAttribute('data-sk-low-strip') ? 1 : 2;
  const tops = [...new Set([...list.children].map((li) => (li as HTMLElement).offsetTop))];
  tops.sort((a, b) => a - b);
  const first = tops[0] ?? 0;
  const next = tops[allowed];
  const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
  list.style.maxHeight = phone || next === undefined ? '' : `${String(next - first - gap)}px`;
}

/** Says on the row's scroll box whether plaques lie beyond its left or its right edge: a phone shows a chevron
 * at that edge (./plaques.css). Less than a pixel of rounding is nothing. */
function markMore(box: HTMLElement): void {
  box.dataset['moreLeft'] = String(box.scrollLeft > 1);
  box.dataset['moreRight'] = String(box.scrollWidth - box.clientWidth - box.scrollLeft > 1);
}

/**
 * A ref for the plaques' list: it gets `--cols` and its line cap, each plaque `data-short`. `pin` is the kit's
 * answer for the row (`usePinFit`, ./Plaques.tsx); the screen gets the row's height under it.
 */
export function usePlaqueFit(key: string, pin: PinFit | null): RefObject<HTMLOListElement | null> {
  const ref = useRef<HTMLOListElement>(null);
  const room = pin?.room ?? 0;
  useLayoutEffect(() => {
    const list = ref.current;
    if (list === null) return undefined;
    const box = list.parentElement;
    const swiped = (): void => {
      if (box !== null) markMore(box);
    };
    const fit = (): void => {
      list.style.setProperty('--cols', String(columns(list)));
      const phone = root().dataset['skView'] === 'phone';
      list.querySelectorAll<HTMLElement>('.plaque').forEach((li) => {
        li.dataset['short'] = String(phone || tooNarrow(li));
      });
      capLines(list);
      if (room > 0) keepLow(list, list.closest<HTMLElement>('.plaques'), room);
      swiped();
    };
    fit();
    box?.addEventListener('scroll', swiped, { passive: true });
    const unswiped = (): void => box?.removeEventListener('scroll', swiped);
    // A test's DOM has no ResizeObserver.
    if (typeof ResizeObserver === 'undefined') return unswiped;
    // On the next frame: the fit writes sizes that the row's observers read.
    const later = onNextFrame(fit);
    const observer = new ResizeObserver(later.ask);
    observer.observe(list);
    // A text's room changes under the same row too: a winner's figure takes its size after the plaque is drawn.
    list.querySelectorAll('.plaque-text').forEach((text) => {
      observer.observe(text);
    });
    return () => {
      unswiped();
      observer.disconnect();
      later.cancel();
    };
  }, [key, room]);
  // The row's height for a phone's front layer, which stands in sight under it (./stageParts.css). A row that is
  // not pinned scrolls away with the page, so the layer has nothing to stand under (the kit's answer).
  const high = pin === null ? null : pin.pinned ? pin.height : 0;
  useLayoutEffect(() => {
    const screen = ref.current?.closest<HTMLElement>('.stage-screen');
    if (screen === null || screen === undefined || high === null) return undefined;
    screen.style.setProperty('--plaques-h', `${String(high)}px`);
    return () => {
      screen.style.removeProperty('--plaques-h');
    };
  }, [high]);
  return ref;
}
