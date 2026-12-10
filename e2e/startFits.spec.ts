/**
 * @file   e2e/startFits.spec.ts
 * @brief  Asserts that the start screen with 30 cases and a full registration board does not scroll as a page
 *         (SC-N49 piece 1b, D137; SC-N50 piece 2d: it runs in CI's e2e job).
 *
 * Responsibility: at every desktop window of ./windows.ts from 1024x600 up (and 1920x934, the window of the
 *                 owner's first report) the board takes its column, the kit's fit mark on it says "fit", and the
 *                 docked screen's scroll box is its client box (the cases scroll inside their own box). The window
 *                 is checked to be the one asked for, so a test that is not in it fails instead of passing.
 * Depends on:     @playwright/test, ./helpers.ts, ./windows.ts. Runs as the project `screens` (its own step in
 *                 CI's e2e job, after the journeys: the start page shows the show that is current, and a
 *                 journey's show must not be it).
 */
import { expect, test, type Page } from '@playwright/test';

import { signInApi, OWN_PAGE } from './helpers.js';
import { fitsOnDesktop, setWindow, WINDOWS } from './windows.js';

// The windows where the kit promises a fit: its check sizes and the owner's from 1024x600 up (./windows.ts).
const DESKTOP = WINDOWS.filter(fitsOnDesktop);

/** The docked screen's overflow in px: the start page's own scroll (its cases scroll inside their box). */
async function mainOverflow(page: Page): Promise<number> {
  return page.evaluate(() => {
    const main = document.querySelector<HTMLElement>('.sk-docked-main');
    return (main?.scrollHeight ?? 0) - (main?.clientHeight ?? 0);
  });
}

test('the start screen with 30 cases and a full board does not scroll as a page (D137)', async ({
  page,
}) => {
  await signInApi(page.request, 'Mia', 'organiser');
  const made = await page.request.post('/api/shows', {
    data: { cases: 30, winners: 3, labels: [] },
    ...OWN_PAGE,
  });
  const { id } = (await made.json()) as { id: string };
  for (const what of ['open', 'bots']) {
    expect((await page.request.post(`/api/shows/${id}/${what}`, OWN_PAGE)).ok()).toBe(true);
  }
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Registration board' })).toBeVisible();
  for (const size of [...DESKTOP, { width: 1920, height: 934, scale: 1, name: '1920x934' }]) {
    await setWindow(page, size);
    const at = `${String(size.width)}x${String(size.height)}`;
    // The window is the one asked for before anything is judged in it.
    await expect
      .poll(() => page.evaluate(() => `${String(innerWidth)}x${String(innerHeight)}`), {
        message: `${at}: the window`,
      })
      .toBe(at);
    // The board takes its column, so the kit's fit does not mark it (or the card) as scrolling.
    await expect(page.locator('.board-screen'), `${at}: the board's fit mark`).toHaveAttribute(
      'data-sk-fit',
      'fit',
    );
    await expect
      .poll(() => mainOverflow(page), { message: `${at}: the start screen scrolls as a page` })
      .toBeLessThanOrEqual(1);
  }
  // Live, with no board: the card (name, state, link, facts) needs no inner scroll at any desktop window (SC-N51).
  for (const step of ['close', 'seal', 'start']) {
    expect((await page.request.post(`/api/shows/${id}/${step}`, OWN_PAGE)).ok()).toBe(true);
  }
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Go to the stage' })).toBeVisible();
  for (const size of DESKTOP) {
    await setWindow(page, size);
    await expect(
      page.locator('.sk-start-card'),
      `${size.name}: the live card's fit mark`,
    ).toHaveAttribute('data-sk-fit', 'fit');
  }
});
