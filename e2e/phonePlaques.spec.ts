/**
 * @file   e2e/phonePlaques.spec.ts
 * @brief  The phone prize row's plaques hold their numbers at both phone windows and both root fonts (SC-N52 piece 2).
 *
 * Responsibility: the goal, in numbers (K169 2), at 390x844 and 320x568, at the default root font and at 32 px, on the
 *                 idle, selected, open and owner screens of a show with 30 cases: every plaque stands whole inside the
 *                 row or wholly beyond it (none cut at an edge, SC-N74), its text is whole (the text box has nothing past its edge), and at the default font no word is
 *                 broken in the middle of its letters. `PLAQUE_NEEDS` is the least a plaque may be (its dot and its
 *                 padding plus one letter), far above the 14 px the kit's probe once named for a collapsed plaque
 *                 (a `.plaque-body` 14 x 747 px). The row's swipe is looked at in the look-through's pictures.
 * Depends on:     @playwright/test, ./helpers.ts, ./windows.ts. Runs only as the project `screens`.
 */
import { expect, test, type Page } from '@playwright/test';

import { direct, signInApi, OWN_PAGE } from './helpers.js';
import { setRootFont, setWindow } from './windows.js';

// A plaque is never narrower than this many px: the body's border and padding, the dot and one letter at 16 px.
const PLAQUE_NEEDS = 40;

interface Look {
  readonly plaque: number;
  /** Part of the plaque is inside the row and part beyond an edge. */
  readonly sliced: boolean;
  readonly cut: boolean;
  readonly broken: string[];
  readonly words: string;
}

/** Each plaque's width, its row's, whether its text box holds more than it shows and which words break mid-letter. */
function looks(page: Page): Promise<Look[]> {
  return page.evaluate(() => {
    const row = document.querySelector<HTMLElement>('.plaque-row')?.getBoundingClientRect();
    const sliced = (box: DOMRect): boolean => {
      if (row === undefined) return false;
      const inside = Math.min(box.right, row.right) - Math.max(box.left, row.left);
      return inside > 1 && inside < box.width - 1;
    };
    // A word whose letters stand on more than one line was broken in the middle.
    const broken = (el: Element): string[] => {
      const found: string[] = [];
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
        const text = node.textContent ?? '';
        for (const word of text.matchAll(/\S+/g)) {
          const range = document.createRange();
          range.setStart(node, word.index);
          range.setEnd(node, word.index + word[0].length);
          const lines = new Set(Array.from(range.getClientRects()).map((r) => Math.round(r.top)));
          if (lines.size > 1) found.push(word[0]);
        }
      }
      return found;
    };
    return Array.from(document.querySelectorAll<HTMLElement>('.plaque')).map((p) => {
      const text = p.querySelector<HTMLElement>('.plaque-text');
      return {
        plaque: p.getBoundingClientRect().width,
        sliced: sliced(p.getBoundingClientRect()),
        cut: text !== null && text.scrollWidth > text.clientWidth + 1,
        broken: text === null ? [] : broken(text),
        words: text?.innerText.replace(/\n/g, ' / ') ?? '',
      };
    });
  });
}

async function expectHolds(page: Page, step: string): Promise<void> {
  for (const [width, height] of [
    [390, 844],
    [320, 568],
  ] as const) {
    await setWindow(page, { width, height, scale: 1 });
    for (const font of [16, 32]) {
      // The page's own size logic hears the font change, and a pixel off the height and back makes it measure again.
      await setRootFont(page, font);
      await page.setViewportSize({ width, height: height - 1 });
      await setWindow(page, { width, height, scale: 1 });
      await page.waitForTimeout(1000);
      const at = `${step} ${String(width)}x${String(height)} ${String(font)}px`;
      const seen = await looks(page);
      expect(seen.length, `${at}: the plaques`).toBeGreaterThan(0);
      for (const p of seen) {
        expect(p.plaque, `${at}: "${p.words}" is wide enough`).toBeGreaterThanOrEqual(PLAQUE_NEEDS);
        expect(p.sliced, `${at}: "${p.words}" is not cut at the row's edge`).toBe(false);
        expect(p.cut, `${at}: "${p.words}" is whole`).toBe(false);
        if (font === 16) expect(p.broken, `${at}: no word broken mid-letters`).toEqual([]);
      }
    }
  }
  await setRootFont(page, null);
  await setWindow(page, { width: 390, height: 844, scale: 1 });
  await page.waitForTimeout(600);
}

test('the phone prize row keeps its numbers at both phone windows and both fonts', async ({
  page,
}) => {
  test.setTimeout(400_000);
  await signInApi(page.request, 'Mia', 'organiser');
  const made = await page.request.post('/api/dev/quick-test', {
    data: { cases: 30, winners: 3, labels: [], seed: 'sc-n32-30' },
    ...OWN_PAGE,
  });
  expect(made.ok()).toBe(true);
  await page.goto('/show');
  await page.getByRole('button', { name: 'Begin' }).click();
  await expectHolds(page, 'idle');
  await page.locator('.case-token[data-case="2"] .case-body').click();
  await page.waitForTimeout(1500);
  await expectHolds(page, 'selected');
  await direct(page, (bar) => bar.getByRole('button', { name: 'Open' }).click());
  await page.waitForTimeout(2000);
  await expectHolds(page, 'open');
  await direct(page, (bar) => bar.getByRole('button', { name: 'Owner' }).click());
  await page.waitForTimeout(800);
  await expectHolds(page, 'owner');
});
