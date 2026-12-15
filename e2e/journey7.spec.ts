/**
 * @file   e2e/journey7.spec.ts
 * @brief  Journey 7: taking over the direction (D111): organiser A starts a show, organiser B
 *         takes the direction over, A loses the bar and B has it.
 *
 * Responsibility: a Quick Test show (fixed seed) is begun by Mia; Noah, a second organiser in a
 *                 second browser context, sees "Mia directs this show." and the button "Take over
 *                 the direction" instead of the bar, is asked, and says yes; then the bar is Noah's
 *                 and Mia's screen says "You no longer direct this show." with the stage as a
 *                 viewer's (no bar, no clickable case) and her own way to take it back. A player
 *                 and a guest are never offered the button. Mia ends the show at the end: the journeys of
 *                 the next browser project run on the same server.
 * Depends on:     @playwright/test, ./helpers.ts
 */
import { expect, test, type Page } from '@playwright/test';

import { direct, endEarly, signInApi, signInUi, OWN_PAGE } from './helpers.js';

const SEED = 'sc-n1-01';
const TAKE = 'Take over the direction';

// The direction bar wherever the layout puts it: under the stage, or the phone's "Direction" button.
const directionOf = (page: Page) =>
  page
    .getByRole('navigation', { name: 'Direction' })
    .or(page.getByRole('button', { name: 'Direction', exact: true }));

test('an organiser takes the direction over; the former holder loses the bar', async ({
  page,
  browser,
}) => {
  await signInApi(page.request, 'Mia', 'organiser');
  const created = await page.request.post('/api/dev/quick-test', {
    data: { cases: 12, winners: 3, labels: [], seed: SEED },
    ...OWN_PAGE,
  });
  expect(created.ok()).toBe(true);
  await page.goto('/show');
  await page.getByRole('button', { name: 'Begin' }).click();
  await direct(page, (bar) => expect(bar).toBeVisible());
  // The holder is offered no take-over.
  await expect(page.getByRole('button', { name: TAKE })).toHaveCount(0);

  const noahContext = await browser.newContext();
  const noah = await noahContext.newPage();
  await signInUi(noah, 'Noah', 'organiser');
  await noah.goto('/show');
  const line = noah.getByRole('group', { name: 'Direction line' });
  await expect(line).toContainText('Mia directs this show.');
  await expect(noah.getByRole('navigation', { name: 'Direction' })).toHaveCount(0);

  // A player and a guest watch too and are never offered it.
  const anaContext = await browser.newContext();
  const ana = await anaContext.newPage();
  await signInUi(ana, 'Ana', 'player', 2);
  await ana.goto('/show');
  const guestContext = await browser.newContext();
  const guest = await guestContext.newPage();
  await guest.goto('/show');
  for (const watcher of [ana, guest]) {
    await expect(watcher.locator('.stage-screen')).toBeVisible();
    await expect(watcher.getByRole('button', { name: TAKE })).toHaveCount(0);
  }

  // Noah is asked first; "No" leaves the direction where it is.
  await line.getByRole('button', { name: TAKE }).click();
  await expect(line.getByText('Take over the direction?')).toBeVisible();
  await line.getByRole('button', { name: 'No' }).click();
  await expect(line).toContainText('Mia directs this show.');
  await expect(line.getByRole('button', { name: TAKE })).toBeVisible();
  // Yes moves it, whether or not Mia does anything.
  await line.getByRole('button', { name: TAKE }).click();
  await line.getByRole('button', { name: 'Yes, take over' }).click();
  await direct(noah, (bar) => expect(bar.getByRole('button', { name: 'End show' })).toBeVisible());
  await expect(noah.getByRole('button', { name: TAKE })).toHaveCount(0);

  // Mia's screen: no bar, the notice, a viewer's stage, and the way back.
  await expect(directionOf(page)).toHaveCount(0);
  const hers = page.getByRole('group', { name: 'Direction line' });
  await expect(hers.getByRole('status')).toHaveText('You no longer direct this show.');
  await expect(hers).toContainText('Noah directs this show.');
  await expect(page.locator('button.case-body')).toHaveCount(0);

  // Noah holds it: he opens a case; Mia sees it as a viewer and may take it back.
  await noah.locator('.case-token[data-case="3"] .case-body').click();
  await expect(page.locator('.stage-screen')).toHaveAttribute('data-step', 'selected');
  await hers.getByRole('button', { name: TAKE }).click();
  await hers.getByRole('button', { name: 'Yes, take over' }).click();
  await direct(page, (bar) => expect(bar).toBeVisible());
  await expect(directionOf(noah)).toHaveCount(0);
  await expect(noah.getByRole('group', { name: 'Direction line' })).toContainText(
    'Mia directs this show.',
  );
  // Ended here: a live show left over is the stage of the next project's journeys once theirs ends.
  await endEarly(page, 3);
  await noahContext.close();
  await anaContext.close();
  await guestContext.close();
});
