/**
 * @file   e2e/bench.spec.ts
 * @brief  The screen bench's proof for Cases, the show's screens: the stage and the result page, drawn from what the page offers
 *         its recorder, are the live screens' pictures, byte for byte, at two of the owner's windows (kit K308, K319).
 *
 * Responsibility: two tests, each with a Quick Test show of twelve cases of its own, so a restart repeats only the part that
 *                 stopped: the stage at "idle" and at "owner", and the result. The other pages are proved in
 *                 ./benchPages.spec.ts. The proof itself is ./benchProof.ts (project `screens`).
 * Depends on:     @playwright/test, ./benchProof.ts, ./helpers.ts
 */
import { expect, test } from '@playwright/test';

import { expectSamePicture } from './benchProof.js';
import { actorPage, beginQuickTest, direct, endEarly } from './helpers.js';

const STAGE = { screen: 'stage', path: '/show' } as const;

test('the bench draws the stage as the live stage is drawn', async ({ browser }, info) => {
  test.setTimeout(600_000);
  const host = await actorPage(browser, { name: 'Mia', role: 'organiser' });
  await beginQuickTest(host.page, { cases: 12, seed: 'sc-n113-bench' });
  const viewer = await actorPage(browser, { name: 'Ana', role: 'player' });
  await viewer.page.goto('/show');
  await expect(viewer.page.locator('.stage-screen[data-step="idle"]')).toBeVisible();
  const idle = { ...STAGE, state: 'stage-idle', ready: '.stage-screen[data-step="idle"]' };
  await expectSamePicture(viewer.context, idle, info);

  await host.page.locator('.case-token[data-case="3"] .case-body').click();
  await direct(host.page, (bar) => bar.getByRole('button', { name: 'Open' }).click());
  await direct(host.page, (bar) => bar.getByRole('button', { name: 'Owner' }).click());
  await expect(viewer.page.locator('.owner-badge')).toBeVisible();
  await expectSamePicture(
    viewer.context,
    { ...STAGE, state: 'stage-owner', ready: '.owner-badge' },
    info,
  );
});

test('the bench draws the result page as the live result page is drawn', async ({
  browser,
}, info) => {
  test.setTimeout(600_000);
  const host = await actorPage(browser, { name: 'Mia', role: 'organiser' });
  const show = await beginQuickTest(host.page, { cases: 12, seed: 'sc-n113-bench' });
  const viewer = await actorPage(browser, { name: 'Ana', role: 'player' });
  await viewer.page.goto('/show');
  await expect(viewer.page.locator('.stage-screen[data-step="idle"]')).toBeVisible();
  // The show ends as it did when the owner step was shown: a case opened, then back to the stage, then the end.
  await host.page.locator('.case-token[data-case="3"] .case-body').click();
  await direct(host.page, (bar) => bar.getByRole('button', { name: 'Open' }).click());
  await direct(host.page, (bar) => bar.getByRole('button', { name: 'Owner' }).click());
  await expect(viewer.page.locator('.owner-badge')).toBeVisible();
  await direct(host.page, (bar) => bar.getByRole('button', { name: 'Back to stage' }).click());
  // The viewer is back on the stage before the show is ended: ending it mid-step left the case open on the stage.
  await expect(viewer.page.locator('.owner-badge')).toBeHidden();
  await endEarly(host.page);
  await expect(viewer.page.getByRole('link', { name: 'See the result' })).toBeVisible({
    timeout: 90_000,
  });
  const at = { screen: 'result', state: 'result', path: `/results/${show}`, ready: 'h1' };
  await expectSamePicture(viewer.context, at, info);
});
