/**
 * @file   e2e/scrollingBoxes.ts
 * @brief  Which boxes of a page scroll now, for the look-through's `scrolls.json` (./review.spec.ts).
 *
 * Responsibility: one function, `scrollingBoxes`: every element whose content is taller than its box by more than
 *                 a pixel and that scrolls vertically (or is the page), or wider and scrolls sideways, as a short
 *                 description (tag, class, scroll over client size).
 * Depends on:     @playwright/test (types)
 */
import type { Page } from '@playwright/test';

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
