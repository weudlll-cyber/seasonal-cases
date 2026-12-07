/**
 * @file   e2e/noScroll.spec.ts
 * @brief  Asserts that the PC stage never scrolls: not the arena, not the page (SC-N31 piece 8, D120).
 *
 * Responsibility: with the kit's chat dock and call place present (the e2e stack has them), at the three
 *                 PC sizes (1920x950, 1280x720, 1024x600) and 30 cases, in light and dark: the arena's
 *                 scroll box equals its client box and the page's scroll box equals the window, while
 *                 idle, while a case flies to the front and is held, and while it returns. Nothing the
 *                 stage draws may reach past the arena's box either. Phones are not asserted: their
 *                 screen scrolls down (D118, D126).
 * Depends on:     @playwright/test, @seasonal/kit/testing, ./helpers.ts. Runs only as the project `screens`.
 */
import { expect, test, type Page } from '@playwright/test';
import { setTheme } from '@seasonal/kit/testing';

import { direct, signInApi, OWN_PAGE } from './helpers.js';

const SIZES = [
  { width: 1920, height: 950 },
  { width: 1280, height: 720 },
  { width: 1024, height: 600 },
];

/** The arena's and the page's overflow in px (0 or less: none) and how far a case reaches past the arena. */
async function overflow(page: Page): Promise<{ arena: number[]; page: number[]; past: number }> {
  return page.evaluate(() => {
    const scroller = document.querySelector<HTMLElement>('.arena-scroll');
    const root = document.documentElement;
    const box = scroller?.getBoundingClientRect();
    const past = Array.from(document.querySelectorAll('.case-token'))
      .map((el) => {
        const r = el.getBoundingClientRect();
        return box === undefined
          ? 0
          : Math.max(
              box.left - r.left,
              r.right - box.right,
              box.top - r.top,
              r.bottom - box.bottom,
            );
      })
      .reduce((a, b) => Math.max(a, b), 0);
    return {
      arena: [
        (scroller?.scrollWidth ?? 0) - (scroller?.clientWidth ?? 0),
        (scroller?.scrollHeight ?? 0) - (scroller?.clientHeight ?? 0),
      ],
      page: [root.scrollWidth - root.clientWidth, root.scrollHeight - root.clientHeight],
      past: Math.round(past * 10) / 10,
    };
  });
}

// A case moving between two plans may brush the arena's edge by a pixel on the way; at rest it never does.
const MOVING = 1.5;
const RESTING = 0.5;

async function expectNone(page: Page, when: string, tolerance = RESTING): Promise<void> {
  const o = await overflow(page);
  expect({ arena: o.arena, page: o.page }, when).toEqual({ arena: [0, 0], page: [0, 0] });
  expect(o.past, `${when}: a case past the arena`).toBeLessThanOrEqual(tolerance);
}

test('the PC stage never scrolls, idle, held, in flight and back (dock present)', async ({
  page,
}) => {
  test.setTimeout(600_000);
  await signInApi(page.request, 'Mia', 'organiser');
  const made = await page.request.post('/api/dev/quick-test', {
    data: { cases: 30, winners: 3, labels: [], seed: 'sc-n1-01' },
    ...OWN_PAGE,
  });
  expect(made.ok()).toBe(true);
  await page.goto('/show');
  await page.getByRole('button', { name: 'Begin' }).click();
  // Each round selects another case: an opened case cannot be selected again.
  let next = 1;
  for (const theme of ['light', 'dark'] as const) {
    await setTheme(page, theme);
    for (const size of SIZES) {
      await page.setViewportSize(size);
      await page.waitForTimeout(700);
      const at = `${theme} ${String(size.width)}x${String(size.height)}`;
      await expectNone(page, `${at} idle`);
      await page.locator(`.case-token[data-case="${String(next)}"] .case-body`).click();
      next += 4;
      // Four looks while the case flies and the others make room, then held.
      for (let i = 0; i < 4; i += 1) {
        await page.waitForTimeout(250);
        await expectNone(page, `${at} flight ${String(i)}`, MOVING);
      }
      await expect(page.locator('.stage-screen')).toHaveAttribute('data-step', 'selected');
      await expectNone(page, `${at} held`);
      for (const label of ['Open', 'Owner']) {
        await direct(page, (bar) => bar.getByRole('button', { name: label }).click());
        await page.waitForTimeout(label === 'Open' ? 1800 : 400);
        await expectNone(page, `${at} ${label}`);
      }
      await direct(page, (bar) => bar.getByRole('button', { name: 'Back to stage' }).click());
      for (let i = 0; i < 4; i += 1) {
        await page.waitForTimeout(250);
        await expectNone(page, `${at} return ${String(i)}`, MOVING);
      }
      await page.waitForTimeout(900);
      await expectNone(page, `${at} idle again`);
    }
  }
});
