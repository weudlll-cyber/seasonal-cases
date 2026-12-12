/**
 * @file   e2e/compare.spec.ts
 * @brief  The capture test of the kit's before/after comparison (`sk-compare`, K140): the game's
 *         screens as images at 1920 x 950 and 390 x 844, light, 16 px root font.
 *
 * Responsibility: call the kit's `captureScreens` with the screens of the sweep that stand on their
 *                 own, each with a `setup` that builds its state again (a fresh show driven to its
 *                 step, with a fixed seed) and an `open` that only looks at it, so a screen may be
 *                 opened twice. It does nothing unless `SK_COMPARE_OUT` names the folder, which
 *                 `sk-compare` sets; every normal run skips it. The data is fixed (names, the Quick
 *                 Test seed `sc-n1-01`); what no data pins, a show's id and the times the server
 *                 writes, carries `data-sk-volatile` in the app (HANDBOOK K140). The ceremony is taken at its
 *                 end with "Back to the call" beside "See the result", in website mode behind the kit's
 *                 stand-in website, whose shared call says it is live; the kit moves the fixed clock past
 *                 the ceremony's steps (`advanceClockMs`, kit v0.60.6). Its show is driven through the API
 *                 without a seed, so its artifacts may differ from run to run. The registration's mail page
 *                 is not taken, it needs the mail server.
 * Depends on:     @playwright/test, @seasonal/kit/testing, ./helpers.ts, ./standIn.ts. Runs only as the
 *                 project `screens`.
 */
import { expect, test, type Page } from '@playwright/test';
import { captureScreens, type SweepScreen } from '@seasonal/kit/testing';

import {
  boardCase,
  endEarly,
  openMenu,
  openShow,
  quickTestSealing,
  signInApi,
  OWN_PAGE,
} from './helpers.js';
import { gameAt, sayOnSharedCall, startSite, type WebsiteStandIn } from './standIn.js';

const OUT = process.env['SK_COMPARE_OUT'] ?? '';
const SEED = 'sc-n1-01';

/** A page of the app that shows `shown`, opened by its address. */
const at =
  (path: string, shown: (page: Page) => ReturnType<Page['locator']>): SweepScreen['open'] =>
  async (page) => {
    await page.goto(path);
    await expect(shown(page)).toBeVisible();
  };

/** A fresh Quick Test show on the stage of the organiser Mia, at its opening; returns its id. */
async function startShow(page: Page): Promise<string> {
  await page.setViewportSize({ width: 1280, height: 720 });
  await signInApi(page.request, 'Mia', 'organiser');
  const created = await page.request.post('/api/dev/quick-test', {
    data: { cases: 24, winners: 3, labels: ['Golden Ticket', '', 'Signed Poster'], seed: SEED },
    ...OWN_PAGE,
  });
  expect(created.ok()).toBe(true);
  await page.goto('/show');
  return ((await created.json()) as { id: string }).id;
}

/** A fresh show driven to `step`. */
function stageAt(step: 'opening' | 'selected' | 'open' | 'owner'): (page: Page) => Promise<void> {
  return async (page) => {
    await startShow(page);
    if (step === 'opening') return;
    await page.getByRole('button', { name: 'Begin' }).click();
    const main = quickTestSealing(SEED, 24, 3).get('prize-1');
    await page.locator(`.case-token[data-case="${String(main)}"] button`).click();
    const bar = page.getByRole('navigation', { name: 'Direction' });
    if (step === 'selected') return;
    await bar.getByRole('button', { name: 'Open' }).click();
    // The lid takes 1.6 s.
    await page.waitForTimeout(1800);
    if (step === 'open') return;
    await bar.getByRole('button', { name: 'Owner' }).click();
  };
}

/** An ended show: the organiser ends a fresh one early; its result page is the screen. */
async function endedShow(page: Page): Promise<string> {
  const id = await startShow(page);
  await page.getByRole('button', { name: 'Begin' }).click();
  const bar = page.getByRole('navigation', { name: 'Direction' });
  await bar.getByRole('button', { name: 'End show' }).click();
  await bar.getByRole('button', { name: 'End now' }).click();
  // The end arrives over the socket. Where the dev proxy drops the socket here (SC-N37: once under
  // load), the client reconnects and watches the show again (`lib/feed.ts`), which with socket.io's
  // backoff of up to 5 s per try takes longer than the default 10 s.
  await expect(page.getByRole('region', { name: 'The winners' })).toBeVisible({ timeout: 30_000 });
  return id;
}

/**
 * The ceremony of a show ended early, with a shared call live. The organiser drives it from nothing
 * each time: a freshly loaded stage does not show an ended show.
 */
const ceremony = (site: WebsiteStandIn): SweepScreen => ({
  name: 'ceremony',
  // Past the ceremony's steps (three winners, 2.5 s each).
  advanceClockMs: 15_000,
  open: async (page) => {
    const game = gameAt(site);
    await page.context().clearCookies();
    site.signInAs(8);
    await page.goto(game);
    await openMenu(page);
    await page.getByRole('link', { name: 'Sign in' }).click();
    await expect(page.getByTestId('signed-in-as')).toBeAttached();
    const api = `${game}api/shows`;
    const data = { cases: 24, winners: 3, labels: [] };
    const created = await page.request.post(api, { data, ...OWN_PAGE });
    expect(created.ok()).toBe(true);
    const { id } = (await created.json()) as { id: string };
    for (const step of ['open', 'close', 'seal', 'start']) {
      expect((await page.request.post(`${api}/${id}/${step}`, OWN_PAGE)).ok()).toBe(true);
    }
    await page.goto(`${game}show`);
    await page.getByRole('button', { name: 'Begin' }).click();
    await endEarly(page, 3);
    await expect(page.getByRole('region', { name: 'The winners' })).toBeVisible({
      timeout: 30_000,
    });
    await sayOnSharedCall(page, 'ready', { call: 7, status: 'live', signedIn: true });
    await expect(page.getByTestId('back-to-call')).toBeAttached({ timeout: 30_000 });
  },
});

const stage = (name: string, step: Parameters<typeof stageAt>[0], shown: string): SweepScreen => ({
  name,
  setup: stageAt(step),
  open: at('/show', (page) => page.locator(shown)),
});

test('capture for sk-compare', async ({ page }) => {
  test.skip(
    OUT === '',
    'sk-compare names the folder in SK_COMPARE_OUT; without it there is nothing to take',
  );
  test.setTimeout(1_200_000);
  let resultPath = '/';
  const screens: SweepScreen[] = [
    {
      name: 'sign-in',
      setup: async (p) => {
        await p.context().clearCookies();
      },
      open: at('/', (p) => p.getByRole('form', { name: 'Sign in' })),
    },
    {
      name: 'privacy',
      setup: (p) => signInApi(p.request, 'Ada', 'admin'),
      open: at('/privacy', (p) => p.getByRole('heading', { name: 'Privacy', level: 1 })),
    },
    {
      name: 'account',
      setup: (p) => signInApi(p.request, 'Ada', 'admin'),
      open: at('/account', (p) => p.getByRole('button', { name: 'Download my data' })),
    },
    {
      name: 'start',
      setup: async (p) => {
        await signInApi(p.request, 'Ada', 'admin');
        await openShow(p.request, 24, 3);
        await signInApi(p.request, 'Lena', 'player', 2);
      },
      open: at('/', (p) => boardCase(p, 7)),
    },
    stage('opening', 'opening', '.stage-screen'),
    stage('selected', 'selected', '.stage-screen[data-step="selected"]'),
    stage('open', 'open', '.stage-screen[data-step="open"]'),
    // The owner's badge since SC-N38 (D125); a base before it shows the lower third.
    stage('owner', 'owner', '.owner-badge, .lower-third'),
    {
      name: 'result',
      setup: async (p) => {
        resultPath = `/results/${await endedShow(p)}`;
      },
      open: async (p) => {
        await p.goto(resultPath);
        await expect(p.locator('.result-seal')).toContainText('verified');
      },
    },
    {
      name: 'admin-settings',
      setup: (p) => signInApi(p.request, 'Ada', 'admin'),
      open: at('/admin', (p) => p.getByRole('form', { name: 'Settings' })),
    },
  ];
  const site = await startSite();
  try {
    await captureScreens(page, [...screens, ceremony(site)], { out: OUT });
  } finally {
    await site.close();
  }
});
