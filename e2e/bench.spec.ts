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

import { expectSamePicture, PHONE } from './benchProof.js';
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
  // BACKLOG 180: the owner at 412x915@2.625 differs in some GitHub runs (the kit's `watchBar`, src/barFit.ts:46-58, does not
  // measure again when the header moves; fix in kit v0.70.0). Not built around.
  await expectSamePicture(
    viewer.context,
    { ...STAGE, state: 'stage-owner', ready: '.owner-badge', leftOut: [PHONE] },
    info,
  );
  // The show is ended: the next test's viewer follows the current show, which would be this live one.
  await direct(host.page, (bar) => bar.getByRole('button', { name: 'Back to stage' }).click());
  await endEarly(host.page);
});

// BACKLOG 180: the result differs in some GitHub runs in both windows, the same text each time, the commitment line (1280x630@1.5:
// 857 pixels; 412x915@2.625: 862 pixels in a 100x11 box at x 41, y 194, Bench run 53137295045); the kit's `watchBar`,
// src/barFit.ts:46-58, fix in kit v0.70.0. Not built around.
test.fixme('the bench draws the result page as the live result page is drawn', async ({
  browser,
}, info) => {
  test.setTimeout(600_000);
  const host = await actorPage(browser, { name: 'Mia', role: 'organiser' });
  const show = await beginQuickTest(host.page, { cases: 12, seed: 'sc-n113-bench' });
  const viewer = await actorPage(browser, { name: 'Ana', role: 'player' });
  await viewer.page.goto('/show');
  await expect(viewer.page.locator('.stage-screen[data-step="idle"]')).toBeVisible();
  await endEarly(host.page);
  await expect(viewer.page.getByRole('link', { name: 'See the result' })).toBeVisible({
    timeout: 90_000,
  });
  const at = { screen: 'result', state: 'result', path: `/results/${show}`, ready: 'h1' };
  await expectSamePicture(viewer.context, at, info);
});
