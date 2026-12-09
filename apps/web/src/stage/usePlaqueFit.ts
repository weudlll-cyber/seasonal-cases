/**
 * @file   apps/web/src/stage/usePlaqueFit.ts
 * @brief  Sets the prize row's columns and marks each plaque narrower than its full state as short.
 *
 * Responsibility: the slim prize row (./Plaques.tsx, D126) gives each plaque an even share of the row:
 *                 one line where the plaques fit at their least width (the number and name whole, D136), balanced lines where they do not
 *                 (`--cols`, never a sideways scroll on a PC), at most two shown, one on a screen under
 *                 700 px high, the rest scrolling down in the row (`capLines`). Where that share is narrower
 *                 than the plaque's full state, the plaque shows the dot, the number, the name and the
 *                 short state (./plaques.css). The full state stays in the plaque's text, visually hidden,
 *                 so its width is measured in both forms. Gives the screen the row's height (`--plaques-h`) for a phone's front layer.
 *                 Measures again when the row's size or the plaques' texts (`key`) change.
 * Depends on:     react
 */
import { useLayoutEffect, useRef, type RefObject } from 'react';

// The gap between the number and the name (./plaques.css `.plaque-head`).
const HEAD_GAP = 4;
// A plaque's least width in its font's em: the short form, "in play" beside the dot.
const LEAST_EM = 5.4;
// A phone (CSS: under 700 px wide) swipes its row sideways; a PC screen under 700 px high gets one line.
const PHONE_BELOW = 700;
const LOW_SCREEN = 700;

/** Whether one plaque's full state is wider than the room its text has (the name is always shown, D136). */
function tooNarrow(li: HTMLElement): boolean {
  const text = li.querySelector<HTMLElement>('.plaque-text');
  const status = li.querySelector<HTMLElement>('.plaque-status');
  if (text === null || status === null) return false;
  return status.scrollWidth > text.clientWidth + 0.5;
}

/** The width one plaque needs to show its number and name whole (D136): the widest head and what stands
 * around the text (dot, figure, padding, border). */
function headWidth(list: HTMLElement): number {
  return Math.max(
    0,
    ...[...list.children].map((li) => {
      const text = li.querySelector<HTMLElement>('.plaque-text');
      const number = li.querySelector<HTMLElement>('.plaque-number');
      const name = li.querySelector<HTMLElement>('.plaque-name');
      if (text === null || number === null || name === null) return 0;
      const head = number.offsetWidth + HEAD_GAP + name.scrollWidth;
      return head + (li as HTMLElement).offsetWidth - text.clientWidth;
    }),
  );
}

/**
 * The row's columns: as many plaques as fit at their least width (the short form, or the number and name
 * whole where that is wider) side by side; where more do not fit, the lines are balanced (10 on 9 places: two
 * lines of 5), so every plaque has the same width.
 */
function columns(list: HTMLElement): number {
  const n = list.children.length;
  const style = getComputedStyle(list);
  const least = Math.max(parseFloat(style.fontSize) * LEAST_EM, headWidth(list));
  const gap = parseFloat(style.columnGap) || 0;
  const fit = Math.max(1, Math.floor((list.clientWidth + gap) / (least + gap)));
  const lines = Math.ceil(n / Math.max(1, Math.min(n, fit)));
  return Math.max(1, Math.ceil(n / lines));
}

/**
 * A PC's row shows at most two lines of plaques, one on a screen under 700 px high; more scroll down
 * inside it (SC-N39 piece 5: the arena keeps the height its cases need). The cap is the measured top of
 * the first line that does not fit, so a plaque whose short state wraps is never cut.
 */
function capLines(list: HTMLElement): void {
  const phone = window.innerWidth < PHONE_BELOW;
  const allowed = window.innerHeight < LOW_SCREEN ? 1 : 2;
  const tops = [...new Set([...list.children].map((li) => (li as HTMLElement).offsetTop))];
  tops.sort((a, b) => a - b);
  const first = tops[0] ?? 0;
  const next = tops[allowed];
  const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
  list.style.maxHeight = phone || next === undefined ? '' : `${String(next - first - gap)}px`;
}

/** A ref for the plaques' list: it gets `--cols` and its line cap, each plaque `data-short`. */
export function usePlaqueFit(key: string): RefObject<HTMLOListElement | null> {
  const ref = useRef<HTMLOListElement>(null);
  useLayoutEffect(() => {
    const list = ref.current;
    if (list === null) return undefined;
    const fit = (): void => {
      list.style.setProperty('--cols', String(columns(list)));
      list.querySelectorAll<HTMLElement>('.plaque').forEach((li) => {
        li.dataset['short'] = String(tooNarrow(li));
      });
      capLines(list);
      // The row's height for a phone's front layer, which stands in sight under it (./stageParts.css).
      const row = list.closest<HTMLElement>('.plaques');
      const screen = list.closest<HTMLElement>('.stage-screen');
      const high = `${String(row?.offsetHeight ?? 0)}px`;
      if (screen !== null && screen.style.getPropertyValue('--plaques-h') !== high) {
        screen.style.setProperty('--plaques-h', high);
      }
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
