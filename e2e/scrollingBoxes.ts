/**
 * @file   e2e/scrollingBoxes.ts
 * @brief  Which boxes of a page scroll now, for the look-through's `scrolls.json` (./review.spec.ts).
 *
 * Responsibility: `dockedOverflow` (how far the docked screen scrolls), `scrollMoreBoxes` (the look-through's second picture, a box scrolled to its end, SC-N52) and
 *                 `scrollingBoxes`: every element whose content is taller than its box by more than
 *                 a pixel and that scrolls vertically (or is the page), or wider and scrolls sideways, as a short
 *                 description (tag, class, scroll over client size).
 * Depends on:     @playwright/test (types)
 */
import type { Page } from '@playwright/test';

/** Scrolls every box of the kit's "More below" (`data-sk-scrolls`) to its end or back to its top; how many there are. */
export function scrollMoreBoxes(page: Page, to: 'end' | 'top'): Promise<number> {
  return page.evaluate((where) => {
    const boxes = Array.from(document.querySelectorAll<HTMLElement>('[data-sk-scrolls="true"]'));
    for (const box of boxes) box.scrollTop = where === 'end' ? box.scrollHeight : 0;
    return boxes.length;
  }, to);
}

/**
 * How far the docked screen (`.sk-docked-main`, the game inside the kit's dock) is taller than its window, in px:
 * above 0 it scrolls, 0 or less it fits (none on the page: 0).
 */
export function dockedOverflow(page: Page): Promise<number> {
  return page.evaluate(() => {
    const main = document.querySelector<HTMLElement>('.sk-docked-main');
    return (main?.scrollHeight ?? 0) - (main?.clientHeight ?? 0);
  });
}

/** The boxes of the page that scroll vertically or sideways now. */
export function scrollingBoxes(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [document.scrollingElement, ...Array.from(document.querySelectorAll('*'))]
      .filter((e): e is Element => e !== null)
      .filter((e) => {
        const s = getComputedStyle(e);
        const y =
          e.scrollHeight > e.clientHeight + 1 &&
          (/(auto|scroll)/.test(s.overflowY) || e === document.scrollingElement);
        const x = e.scrollWidth > e.clientWidth + 1 && /(auto|scroll)/.test(s.overflowX);
        return y || x;
      })
      .map(
        (e) =>
          `${e.tagName.toLowerCase()}.${e.className.slice(0, 30)} ${String(e.scrollHeight)}/${String(e.clientHeight)} x${String(e.scrollWidth)}/${String(e.clientWidth)}`,
      ),
  );
}
