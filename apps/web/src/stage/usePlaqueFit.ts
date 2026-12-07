/**
 * @file   apps/web/src/stage/usePlaqueFit.ts
 * @brief  Sets the prize row's columns and marks each plaque narrower than its full text as short.
 *
 * Responsibility: the slim prize row (./Plaques.tsx, D126) gives each plaque an even share of the row:
 *                 one line where the plaques fit at their least width, balanced lines where they do not
 *                 (`--cols`, never a sideways scroll on a PC). Where that share is narrower than the
 *                 plaque's number and name, or its full state, the
 *                 plaque shows the dot, the number and the short state (./plaques.css). The full name and
 *                 state stay in the plaque's text, visually hidden, so their widths are measured in both
 *                 forms. Gives the screen the row's height (`--plaques-h`) for a phone's front layer.
 *                 Measures again when the row's size or the plaques' texts (`key`) change.
 * Depends on:     react
 */
import { useLayoutEffect, useRef, type RefObject } from 'react';

// The gap between the number and the name (./plaques.css `.plaque-head`).
const HEAD_GAP = 4;
// A plaque's least width in its font's em: the short form, "in play" beside the dot.
const LEAST_EM = 5.4;

/** Whether one plaque's full text is wider than the room its text has. */
function tooNarrow(li: HTMLElement): boolean {
  const text = li.querySelector<HTMLElement>('.plaque-text');
  const number = li.querySelector<HTMLElement>('.plaque-number');
  const name = li.querySelector<HTMLElement>('.plaque-name');
  const status = li.querySelector<HTMLElement>('.plaque-status');
  if (text === null || number === null || name === null || status === null) return false;
  const head = number.offsetWidth + HEAD_GAP + name.scrollWidth;
  return Math.max(head, status.scrollWidth) > text.clientWidth + 0.5;
}

/**
 * The row's columns: as many plaques as fit at their least width side by side; where more do not fit,
 * the lines are balanced (10 on 9 places: two lines of 5), so every plaque has the same width.
 */
function columns(list: HTMLElement): number {
  const n = list.children.length;
  const style = getComputedStyle(list);
  const least = parseFloat(style.fontSize) * LEAST_EM;
  const gap = parseFloat(style.columnGap) || 0;
  const fit = Math.max(1, Math.floor((list.clientWidth + gap) / (least + gap)));
  const lines = Math.ceil(n / Math.max(1, Math.min(n, fit)));
  return Math.max(1, Math.ceil(n / lines));
}

/** A ref for the plaques' list: it gets `--cols`, each plaque `data-short` "true" or "false". */
export function usePlaqueFit(key: string): RefObject<HTMLOListElement | null> {
  const ref = useRef<HTMLOListElement>(null);
  useLayoutEffect(() => {
    const list = ref.current;
    if (list === null) return undefined;
    const fit = (): void => {
      list.style.setProperty('--cols', String(columns(list)));
      // The row's height for a phone's front layer, which stands in sight under it (./stageParts.css).
      const row = list.closest<HTMLElement>('.plaques');
      const screen = list.closest<HTMLElement>('.stage-screen');
      const high = `${String(row?.offsetHeight ?? 0)}px`;
      if (screen !== null && screen.style.getPropertyValue('--plaques-h') !== high) {
        screen.style.setProperty('--plaques-h', high);
      }
      list.querySelectorAll<HTMLElement>('.plaque').forEach((li) => {
        li.dataset['short'] = String(tooNarrow(li));
      });
    };
    fit();
    // A test's DOM has no ResizeObserver.
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(fit);
    observer.observe(list);
    return () => {
      observer.disconnect();
    };
  }, [key]);
  return ref;
}
