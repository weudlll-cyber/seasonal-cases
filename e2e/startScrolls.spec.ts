/**
 * @file   e2e/startScrolls.spec.ts
 * @brief  Asserts that the start screen with 30 cases and a full registration board is a normal scrolling page whose last
 *         line can be reached (step B, SC-N123; it replaces the fit test `startFits.spec.ts`).
 *
 * Responsibility: at every window of ./windows.ts, and the owner's first-report window 1920x934, the page is higher than
 *                 the window, has no scroll box of its own (`.sk-scroll-box`), does not scroll sideways, and once scrolled
 *                 to its end its last line ("All shows") lies above the chat strip. The window is checked to be the one
 *                 asked for, so a test that is not in it fails instead of passing.
 * Depends on:     @playwright/test, ./helpers.ts, ./windows.ts. Runs as the project `screens` (its own step in
 *                 CI's e2e job, after the journeys: the start page shows the show that is current, and a
 *                 journey's show must not be it).
 */
import { expect, test } from '@playwright/test';

import { advanceShow, openShow, signInApi } from './helpers.js';
import { setWindow, WINDOWS } from './windows.js';

test('the start screen with 30 cases scrolls as a page and its last line is reachable', async ({
  page,
}) => {
  await signInApi(page.request, 'Mia', 'organiser');
  const id = await openShow(page.request, 30, 3);
  await advanceShow(page.request, id, ['bots']);
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Registration board' })).toBeVisible();
  for (const size of [...WINDOWS, { width: 1920, height: 934, scale: 1, name: '1920x934' }]) {
    await setWindow(page, size);
    const at = `${String(size.width)}x${String(size.height)}`;
    await expect
      .poll(() => page.evaluate(() => `${String(innerWidth)}x${String(innerHeight)}`), {
        message: `${at}: the window`,
      })
      .toBe(at);
    await expect(page.locator('.sk-scroll-box'), `${at}: no box of its own`).toHaveCount(0);
    const read = await page.evaluate(async () => {
      const root = document.documentElement;
      root.scrollTop = root.scrollHeight;
      await new Promise((done) => requestAnimationFrame(done));
      const last = document.querySelector('.lobby')?.getBoundingClientRect();
      const strip = document.querySelector('.sk-chat-dock')?.getBoundingClientRect();
      return {
        higher: root.scrollHeight > innerHeight,
        sideways: root.scrollWidth - root.clientWidth,
        lastBottom: last?.bottom ?? null,
        stripTop: strip?.top ?? innerHeight,
      };
    });
    expect(read.higher, `${at}: the page is higher than the window`).toBe(true);
    expect(read.sideways, `${at}: no sideways scroll`).toBeLessThanOrEqual(0);
    expect(read.lastBottom, `${at}: the last line exists`).not.toBeNull();
    expect(
      read.lastBottom ?? 0,
      `${at}: the last line is above the chat strip`,
    ).toBeLessThanOrEqual(read.stripTop + 1);
  }
});
