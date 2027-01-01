/**
 * @file   e2e/benchPages.spec.ts
 * @brief  The screen bench's proof for Cases, the other pages: the start page (registration open, show live), the admin page,
 *         the account pages, the privacy page, the chronicle and the two mail-link pages, drawn from what the page offers its
 *         recorder, are the live pages' pictures, byte for byte, at two of the owner's windows (kit K308, K319).
 *
 * Responsibility: one test per page state, each with the few things it needs (a show, a claimed case) and nothing else, so
 *                 a restart repeats only the test that stopped. The pages read the server: the bench answers from the
 *                 recording's `answers`, so the proof also shows that nothing a page reads is left out of its recording.
 *                 The stage and the result are proved in ./bench.spec.ts. The proof itself is ./benchProof.ts (project
 *                 `screens`).
 * Depends on:     @playwright/test, ./benchProof.ts, ./helpers.ts
 */
import { expect, test, type Page } from '@playwright/test';

import { expectSamePicture, LAPTOP, type ProofAt } from './benchProof.js';
import { actorPage, beginQuickTest, endEarly, openShow, signInApi } from './helpers.js';

// A state's proof takes the show's setup, two pictures of the live page and two of the bench's: the first run on GitHub
// says the normal time (HOW-TO-CHECK, "Time limits and restarts"); the limit is well over it.
test.beforeEach(() => {
  test.setTimeout(300_000);
});

/** The screen `screen` at `path`, proved once `ready` shows. */
const at = (screen: string, state: string, path: string, ready: string): ProofAt => ({
  screen,
  state,
  path,
  ready,
});

/** A player who picked case 1 of a show whose registration is open. */
async function pickedCase(show: string, browserPage: Page): Promise<void> {
  await signInApi(browserPage.request, 'Ana', 'player', 1);
  const claimed = await browserPage.request.post(`/api/shows/${show}/claim`, {
    data: { caseNumber: 1 },
    headers: { 'sec-fetch-site': 'same-origin' },
  });
  expect(claimed.ok()).toBe(true);
}

test('the bench draws the start page with the registration open', async ({ browser }, info) => {
  const host = await actorPage(browser, { name: 'Mia', role: 'organiser' });
  const show = await openShow(host.page.request, 12, 3);
  const viewer = await actorPage(browser, { name: 'Ana', role: 'player' });
  await pickedCase(show, viewer.page);
  await expectSamePicture(
    viewer.context,
    at('start', 'start-registration', '/', '[aria-label="Registration board"]'),
    info,
  );
});

test('the bench draws the start page with the show live', async ({ browser }, info) => {
  const host = await actorPage(browser, { name: 'Mia', role: 'organiser' });
  await beginQuickTest(host.page, { cases: 12, seed: 'sc-n119-bench' });
  const viewer = await actorPage(browser, { name: 'Ana', role: 'player' });
  // BACKLOG 180: at 1280x630@1.5 the start card's fit scale changes over three frames after the window is set (the kit's
  // `settle`, src/fitSettle.ts; `unrest-live.json` of Bench run 53162965600), so the kit reports the picture not comparable.
  await expectSamePicture(
    viewer.context,
    { ...at('start', 'start-live', '/', 'a:has-text("Go to the stage")'), leftOut: [LAPTOP] },
    info,
  );
  await endEarly(host.page);
});

test('the bench draws the admin page', async ({ browser }, info) => {
  const host = await actorPage(browser, { name: 'Mia', role: 'organiser' });
  await openShow(host.page.request, 12, 3);
  await expectSamePicture(
    host.context,
    at('admin', 'admin', '/admin', '[aria-label="Shows"] li'),
    info,
  );
});

test('the bench draws my matches and my account', async ({ browser }, info) => {
  const host = await actorPage(browser, { name: 'Mia', role: 'organiser' });
  const show = await openShow(host.page.request, 12, 3);
  const viewer = await actorPage(browser, { name: 'Ana', role: 'player' });
  await pickedCase(show, viewer.page);
  await expectSamePicture(
    viewer.context,
    at('matches', 'matches', '/matches', '.match-list'),
    info,
  );
  await expectSamePicture(
    viewer.context,
    at('account', 'account', '/account', '[aria-label="My account"]'),
    info,
  );
});

test('the bench draws the chronicle with an ended show', async ({ browser }, info) => {
  const host = await actorPage(browser, { name: 'Mia', role: 'organiser' });
  await beginQuickTest(host.page, { cases: 12, seed: 'sc-n119-chronicle' });
  await endEarly(host.page);
  const guest = await actorPage(browser);
  await expectSamePicture(
    guest.context,
    at('chronicle', 'chronicle', '/chronicle', '.chronicle-entry'),
    info,
  );
});

test('the bench draws the privacy page and the two mail-link pages', async ({ browser }, info) => {
  const guest = await actorPage(browser);
  const { context } = guest;
  await expectSamePicture(context, at('privacy', 'privacy', '/privacy', '.privacy-page'), info);
  await expectSamePicture(
    context,
    at('reset', 'reset', '/reset', '[aria-label="Choose a new password"]'),
    info,
  );
  await expectSamePicture(
    context,
    at('confirm', 'confirm', '/confirm', '[aria-label="Confirm your account"]'),
    info,
  );
});
