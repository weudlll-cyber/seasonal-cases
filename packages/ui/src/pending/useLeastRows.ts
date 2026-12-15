/**
 * @file   packages/ui/src/pending/useLeastRows.ts
 * @brief  A list panel's least height: its chrome, its first rows and, where more follow, the kit's strip.
 *
 * Pending:        waits for the kit: a list box has no "least rows" (its whole rows, v0.62.0, only cut; SC-N60 kit
 *                 finding c, docs/BACKLOG.md).
 * Responsibility: measured from the rows themselves, never guessed: writes `--least-rows` on the panel, the panel's
 *                 height without its scroll box plus the first `ROWS` rows (all of a shorter list), plus
 *                 `--sk-scroll-fade-height` where more follow. The panel's CSS takes it as its `min-height`. Writes on
 *                 the next frame after a change, never inside the observer's delivery.
 * Depends on:     react, ../nextFrame.js; the panel holds one kit ScrollBox (`.sk-scroll-box`) with `li` rows.
 */
import { useLayoutEffect, type RefObject } from 'react';

import { onNextFrame } from '../nextFrame.js';

// D141: two whole rows.
const ROWS = 2;

/** `count` is how many rows the list has: the effect runs again when it changes. */
export function useLeastRows(panel: RefObject<HTMLElement | null>, count: number): void {
  useLayoutEffect(() => {
    const el = panel.current;
    const box = el?.querySelector<HTMLElement>('.sk-scroll-box') ?? null;
    if (el === null || box === null) return undefined;
    const write = (): void => {
      const rows = box.querySelectorAll('li');
      const first = rows[0];
      const last = rows[Math.min(ROWS, rows.length) - 1];
      if (first === undefined || last === undefined) return;
      const height = last.getBoundingClientRect().bottom - first.getBoundingClientRect().top;
      const least = `${String(Math.ceil(el.offsetHeight - box.offsetHeight + height))}px`;
      const more = rows.length > ROWS ? ` + var(--sk-scroll-fade-height)` : '';
      el.style.setProperty('--least-rows', `calc(${least}${more})`);
    };
    write();
    // A test's DOM has no ResizeObserver.
    if (typeof ResizeObserver === 'undefined') return undefined;
    const later = onNextFrame(write);
    const observer = new ResizeObserver(later.ask);
    observer.observe(el);
    observer.observe(box);
    box.querySelectorAll('ul, ol').forEach((list) => {
      observer.observe(list);
    });
    return () => {
      observer.disconnect();
      later.cancel();
    };
  }, [panel, count]);
}
