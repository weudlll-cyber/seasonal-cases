/**
 * @file   e2e/review.spec.ts
 * @brief  The look-through of every screen as a viewer sees it (SC-N48): pictures of each screen and state, in
 *         each role that sees it, at the kit's check sizes and the owner's (./windows.ts), into the folder
 *         `SK_REVIEW_OUT`.
 *
 * Responsibility: drives the game in local mode (the project `screens`, in-memory) through its screens: the
 *                 sign-in, the start page (no show, upcoming named show, registration, 30 players, live, ended),
 *                 the stage (opening, idle, selected, opened, owner, back to stage, last case, panels, end-show
 *                 question), the result, the chronicle, my matches, the admin page (also with a name typed into
 *                 the show form), the account (data download, deletion question) and the privacy page, as the
 *                 organiser, a player (with their own case) and a viewer. Each scene is shot at every window,
 *                 light, and dark at four of them, as `<screen>/<size>-<theme>-<role>-<state>.png`;
 *                 `scrolls.json` lists, per picture, every box that scrolls. Does nothing unless `SK_REVIEW_OUT`
 *                 names the folder; a scene that fails is written to `errors.txt` there and the run goes on.
 *                 Test data lives in the in-memory server and goes with it.
 * Depends on:     @playwright/test, node:fs, ./helpers.ts, ./scrollingBoxes.ts. Runs only as the project `screens`.
 */
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';

import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { setTheme } from '@seasonal/kit/testing';

import { direct, OWN_PAGE } from './helpers.js';
import { scrollingBoxes, scrollMoreBoxes } from './scrollingBoxes.js';
import { setRootFont, setWindow, WINDOWS } from './windows.js';

const OUT = process.env['SK_REVIEW_OUT'] ?? '';
// The windows are the kit's check sizes and the owner's (./windows.ts, D137); `SK_REVIEW_ONLY` (a comma list of
// names such as 1280x720,390x844) narrows a local run. Dark is shot where the kit's layouts differ most.
const ONLY = (process.env['SK_REVIEW_ONLY'] ?? '').split(',').filter((v) => v !== '');
const SIZES = WINDOWS.filter((w) => ONLY.length === 0 || ONLY.includes(w.name));
const FONT = Number(process.env['SK_REVIEW_FONT'] ?? '') || null; // `SK_REVIEW_FONT=32`: the root font in px
const DARK_AT = new Set(['1920x950', '1280x720', '1280x630@1.5', '390x844']);
const PLAYERS = [
  'Annabel Whitfield',
  'Bartholomew Reyes',
  'Cordelia Hartmann',
  'Dominik Castellano',
  'Evangeline Moreau',
  'Lena',
];
const scrolls: Record<string, string[]> = {};

/** One scene at every size (and its themes): `screen` the folder, `role` and `state` the file's words. */
async function shoot(
  page: Page,
  at: { screen: string; role: string; state: string; end?: boolean },
): Promise<void> {
  for (const size of SIZES) {
    await setWindow(page, size);
    await setRootFont(page, FONT);
    await page.waitForTimeout(700);
    const themes = DARK_AT.has(size.name) ? (['light', 'dark'] as const) : (['light'] as const);
    for (const theme of themes) {
      await setTheme(page, theme);
      await page.waitForTimeout(300);
      const name = `${size.name}-${theme}-${at.role}-${at.state}`;
      const path = `${at.screen}/${name}.png`;
      mkdirSync(`${OUT}/${at.screen}`, { recursive: true });
      await page.screenshot({ path: `${OUT}/${path}` });
      scrolls[path] = await scrollingBoxes(page);
      // Where the kit's "More below" sign is up, a second picture with every such box scrolled to its end: the last
      // row then lies clear above the sign's own line (kit v0.60.3, SC-N52).
      if (at.end === true && (await scrollMoreBoxes(page, 'end')) > 0) {
        await page.waitForTimeout(250);
        await page.screenshot({ path: `${OUT}/${path.replace(/\.png$/, '-end.png')}` });
        await scrollMoreBoxes(page, 'top');
      }
    }
    await setTheme(page, 'light');
  }
}

/** A scene that may fail without ending the run. */
async function scene(name: string, run: () => Promise<void>): Promise<void> {
  try {
    await run();
  } catch (error) {
    appendFileSync(
      `${OUT}/errors.txt`,
      `${name}: ${error instanceof Error ? (error.message.split('\n')[0] ?? '') : String(error)}\n`,
    );
  }
}

async function actor(
  browser: Browser,
  base: string,
  name: string,
  role: 'player' | 'organiser' | 'admin' | 'viewer',
): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ baseURL: base });
  const page = await context.newPage();
  const response = await context.request.post('/api/dev/sign-in', {
    data: { name, role, rank: role === 'player' ? 1 : 0 },
    ...OWN_PAGE,
  });
  expect(response.ok()).toBe(true);
  return { context, page };
}

const step = async (page: Page, show: string, what: string): Promise<void> => {
  expect((await page.request.post(`/api/shows/${show}/${what}`, OWN_PAGE)).ok(), what).toBe(true);
};

/** Selects a case, opens it, shows its owner and goes back (`last`: stops at the opened case). */
async function reveal(page: Page, n: number): Promise<void> {
  await page.locator(`.case-token[data-case="${String(n)}"] .case-body`).click();
  await direct(page, (bar) => bar.getByRole('button', { name: 'Open' }).click());
  await expect(page.locator('.centre .centre-meaning')).toBeVisible();
}

// A control that is not there fails the scene in 20 s, not the whole run in half an hour.
test.use({ actionTimeout: 20_000 });

test('the look-through', async ({ page, browser }) => {
  test.skip(OUT === '', 'SK_REVIEW_OUT names the folder for the pictures');
  test.setTimeout(5_400_000);
  mkdirSync(OUT, { recursive: true });
  const base = test.info().project.use.baseURL ?? 'http://127.0.0.1:3980';

  // Start and sign-in with nothing yet: a guest, an empty chronicle and my matches before any show.
  await scene('no show', async () => {
    await page.goto('/');
    await expect(page.locator('main')).toBeVisible();
    await shoot(page, { screen: 'start', role: 'guest', state: 'no-show' });
  });
  const org = await actor(browser, base, 'Mia', 'organiser');
  const pl = await actor(browser, base, 'Lena', 'player');
  const view = await actor(browser, base, 'Vera', 'viewer');
  await scene('chronicle empty', async () => {
    await org.page.goto('/chronicle');
    await expect(org.page.locator('main, .page').first()).toBeVisible();
    await shoot(org.page, { screen: 'chronicle', role: 'organiser', state: 'empty' });
  });
  await scene('matches empty', async () => {
    await pl.page.goto('/matches');
    await expect(pl.page.locator('main, .page').first()).toBeVisible();
    await shoot(pl.page, { screen: 'matches', role: 'player', state: 'empty' });
  });

  // A show in registration: empty, then with picks (Lena's own case 7 and a conflict).
  const made = await org.page.request.post('/api/shows', {
    data: { cases: 12, winners: 3, labels: [] },
    ...OWN_PAGE,
  });
  expect(made.ok()).toBe(true);
  const { id } = (await made.json()) as { id: string };
  await step(org.page, id, 'open');
  await scene('registration empty', async () => {
    await org.page.goto('/');
    await expect(org.page.locator('.board-screen')).toBeVisible();
    await shoot(org.page, { screen: 'start', role: 'organiser', state: 'registration-empty' });
  });
  const claim = async (who: { context: BrowserContext }, n: number): Promise<void> => {
    expect(
      (
        await who.context.request.post(`/api/shows/${id}/claim`, {
          data: { caseNumber: n },
          ...OWN_PAGE,
        })
      ).ok(),
    ).toBe(true);
  };
  const others: Awaited<ReturnType<typeof actor>>[] = [];
  for (const [i, name] of PLAYERS.slice(0, 5).entries()) {
    const other = await actor(browser, base, name, 'player');
    await claim(other, i + 1);
    others.push(other);
  }
  await claim(pl, 7);
  await scene('registration picks', async () => {
    for (const who of [
      { a: pl, role: 'player', state: 'registration-yours' },
      { a: org, role: 'organiser', state: 'registration-picks' },
      { a: view, role: 'viewer', state: 'registration-picks' },
    ]) {
      await who.a.page.goto('/');
      await expect(who.a.page.locator('.board-screen')).toBeVisible();
      await shoot(who.a.page, { screen: 'start', role: who.role, state: who.state, end: true });
    }
  });

  // The show is sealed and live: the opening, then the stage.
  for (const what of ['close', 'seal', 'start']) await step(org.page, id, what);
  await scene('start live', async () => {
    for (const who of [
      { a: org, role: 'organiser' },
      { a: pl, role: 'player' },
      { a: view, role: 'viewer' },
    ]) {
      await who.a.page.goto('/');
      await expect(who.a.page.locator('h1').first()).toBeVisible();
      await shoot(who.a.page, { screen: 'start', role: who.role, state: 'live' });
    }
  });
  await org.page.goto('/show');
  await scene('stage opening', async () => {
    await expect(org.page.getByRole('button', { name: 'Begin' })).toBeVisible();
    await shoot(org.page, { screen: 'stage', role: 'organiser', state: 'opening' });
  });
  await org.page.getByRole('button', { name: 'Begin' }).click();
  await expect(org.page.locator('.stage-screen')).toHaveAttribute('data-step', 'idle');
  await scene('stage idle', async () => {
    await shoot(org.page, { screen: 'stage', role: 'organiser', state: 'idle' });
    for (const who of [
      { a: pl, role: 'player' },
      { a: view, role: 'viewer' },
    ]) {
      await who.a.page.goto('/show');
      await expect(who.a.page.locator('.stage-screen')).toBeVisible();
      await shoot(who.a.page, { screen: 'stage', role: who.role, state: 'idle' });
    }
  });
  await scene('stage panels', async () => {
    await setWindow(org.page, { width: 1280, height: 720, scale: 1 });
    await org.page.getByRole('button', { name: 'Players' }).click();
    await shoot(org.page, { screen: 'stage', role: 'organiser', state: 'players-panel' });
    await org.page.keyboard.press('Escape');
  });
  await scene('stage selected', async () => {
    await org.page.locator('.case-token[data-case="2"] .case-body').click();
    await expect(org.page.locator('.stage-screen')).toHaveAttribute('data-step', 'selected');
    await shoot(org.page, { screen: 'stage', role: 'organiser', state: 'selected' });
    await pl.page.goto('/show');
    await shoot(pl.page, { screen: 'stage', role: 'player', state: 'selected' });
  });
  await scene('stage opened', async () => {
    await direct(org.page, (bar) => bar.getByRole('button', { name: 'Open' }).click());
    await expect(org.page.locator('.centre .centre-meaning')).toBeVisible();
    await org.page.waitForTimeout(1800);
    await shoot(org.page, { screen: 'stage', role: 'organiser', state: 'opened' });
    await shoot(pl.page, { screen: 'stage', role: 'player', state: 'opened' });
  });
  await scene('stage owner', async () => {
    await direct(org.page, (bar) => bar.getByRole('button', { name: 'Owner' }).click());
    await expect(org.page.locator('.owner-badge')).toBeVisible();
    await shoot(org.page, { screen: 'stage', role: 'organiser', state: 'owner', end: true });
    await shoot(view.page, { screen: 'stage', role: 'viewer', state: 'owner', end: true });
  });
  await scene('stage back', async () => {
    await direct(org.page, (bar) => bar.getByRole('button', { name: 'Back to stage' }).click());
    await expect(org.page.locator('.stage-screen')).toHaveAttribute('data-step', 'idle');
    await shoot(org.page, {
      screen: 'stage',
      role: 'organiser',
      state: 'back-to-stage',
    });
  });
  await scene('stage own case', async () => {
    await reveal(org.page, 7);
    await direct(org.page, (bar) => bar.getByRole('button', { name: 'Owner' }).click());
    await expect(org.page.locator('.owner-badge')).toBeVisible();
    await shoot(pl.page, { screen: 'stage', role: 'player', state: 'own-case-owner' });
    await direct(org.page, (bar) => bar.getByRole('button', { name: 'Back to stage' }).click());
    await shoot(pl.page, { screen: 'stage', role: 'player', state: 'own-case-back' });
  });
  await scene('end show question', async () => {
    await setWindow(org.page, { width: 1280, height: 720, scale: 1 });
    await direct(org.page, (bar) => bar.getByRole('button', { name: 'End show' }).click());
    await shoot(org.page, { screen: 'stage', role: 'organiser', state: 'end-show-question' });
  });
  await scene('end show', async () => {
    // The shots end at the phone size; the question is answered on the PC's bar.
    await setWindow(org.page, { width: 1280, height: 720, scale: 1 });
    // The resizes may have reset the question, so it is asked again when it is gone.
    await direct(org.page, async (bar) => {
      const now = bar.getByRole('button', { name: 'End now' });
      if (!(await now.isVisible())) await bar.getByRole('button', { name: 'End show' }).click();
      await now.click();
    });
    // The ceremony plays on the stage; it is shot when its last step, "See the result", is there.
    const seeResult = org.page.getByRole('link', { name: 'See the result' });
    await expect(seeResult).toBeVisible({ timeout: 60_000 });
    await shoot(org.page, { screen: 'ceremony', role: 'organiser', state: 'ended', end: true });
    await seeResult.click();
    const winners = (page: Page) => page.getByRole('heading', { level: 1, name: 'The winners' });
    await expect(winners(org.page)).toBeVisible();
    await shoot(org.page, { screen: 'result', role: 'organiser', state: 'ended' });
    await pl.page.goto(`/results/${id}`);
    await expect(winners(pl.page)).toBeVisible();
    await shoot(pl.page, { screen: 'result', role: 'player', state: 'ended' });
    await view.page.goto(`/results/${id}`);
    await expect(winners(view.page)).toBeVisible();
    await shoot(view.page, { screen: 'result', role: 'viewer', state: 'ended' });
  });
  await scene('start ended', async () => {
    await org.page.goto('/');
    await expect(org.page.locator('h1').first()).toBeVisible();
    await shoot(org.page, { screen: 'start', role: 'organiser', state: 'ended' });
  });
  await scene('chronicle', async () => {
    await org.page.goto('/chronicle');
    await shoot(org.page, { screen: 'chronicle', role: 'organiser', state: 'one-show' });
  });
  await scene('matches', async () => {
    await pl.page.goto('/matches');
    await shoot(pl.page, { screen: 'matches', role: 'player', state: 'one-show' });
  });

  // A named show not opened yet, before the next goes live (the start page shows the live one).
  await scene('start upcoming', async () => {
    const named = await org.page.request.post('/api/shows', {
      data: { name: 'Autumn gala', cases: 12, winners: 3, labels: [] },
      ...OWN_PAGE,
    });
    expect(named.ok()).toBe(true);
    for (const who of [
      { a: org, role: 'organiser' },
      { a: pl, role: 'player' },
      { a: view, role: 'viewer' },
    ]) {
      await who.a.page.goto('/');
      await expect(who.a.page.locator('h1').first()).toBeVisible();
      await shoot(who.a.page, { screen: 'start', role: who.role, state: 'upcoming' });
    }
  });

  // 30 players on the board must not scroll the page (D137); the two-case show below goes live, so it is shown after.
  await scene('registration full board', async () => {
    const full = await org.page.request.post('/api/shows', {
      data: { cases: 30, winners: 3, labels: [] },
      ...OWN_PAGE,
    });
    const { id: thirty } = (await full.json()) as { id: string };
    await step(org.page, thirty, 'open');
    await step(org.page, thirty, 'bots');
    for (const who of [
      { a: org, role: 'organiser' },
      { a: view, role: 'viewer' },
    ]) {
      await who.a.page.goto('/');
      await expect(who.a.page.locator('.board-screen')).toBeVisible();
      await shoot(who.a.page, { screen: 'start', role: who.role, state: 'registration-30-full' });
    }
  });

  // The last case: a show of two cases, one opened.
  await scene('last case', async () => {
    const small = await org.page.request.post('/api/shows', {
      data: { cases: 2, winners: 1, labels: [] },
      ...OWN_PAGE,
    });
    const { id: two } = (await small.json()) as { id: string };
    await step(org.page, two, 'open');
    for (const what of ['close', 'seal', 'start']) await step(org.page, two, what);
    await org.page.goto('/show');
    await org.page.getByRole('button', { name: 'Begin' }).click();
    await org.page.getByRole('button', { name: 'Players' }).click();
    await shoot(org.page, { screen: 'stage', role: 'organiser', state: 'players-panel-empty' });
    await org.page.keyboard.press('Escape');
    await reveal(org.page, 1);
    await direct(org.page, (bar) => bar.getByRole('button', { name: 'Owner' }).click());
    await direct(org.page, (bar) => bar.getByRole('button', { name: 'Back to stage' }).click());
    await shoot(org.page, { screen: 'stage', role: 'organiser', state: 'last-case' });
  });

  // Admin, account, privacy and the sign-in, as the admin.
  const admin = await actor(browser, base, 'Ada', 'admin');
  await scene('admin', async () => {
    await admin.page.goto('/admin');
    await expect(admin.page.getByRole('form', { name: 'Settings' })).toBeVisible();
    await shoot(admin.page, { screen: 'admin', role: 'admin', state: 'settings' });
  });
  await scene('admin show form with a name', async () => {
    await admin.page.goto('/admin');
    await admin.page.getByLabel('Show name (optional)').fill('Winter gala with a long name');
    await shoot(admin.page, { screen: 'admin', role: 'admin', state: 'show-form-named' });
    await org.page.goto('/admin');
    await expect(org.page.getByRole('form', { name: 'Show setup' })).toBeVisible();
    await shoot(org.page, { screen: 'admin', role: 'organiser', state: 'shows' });
  });
  await scene('account', async () => {
    await admin.page.goto('/account');
    await expect(admin.page.getByRole('button', { name: 'Download my data' })).toBeVisible();
    await shoot(admin.page, { screen: 'account', role: 'admin', state: 'page' });
    // The download starts a file; its click shows what the page says after it.
    await admin.page.getByRole('button', { name: 'Download my data' }).click();
    await admin.page.waitForTimeout(500);
    await shoot(admin.page, { screen: 'account', role: 'admin', state: 'data-download' });
    await admin.page
      .getByRole('button', { name: /^Delete/ })
      .first()
      .click();
    await shoot(admin.page, { screen: 'account', role: 'admin', state: 'delete-question' });
  });
  await scene('privacy', async () => {
    await view.page.goto('/privacy');
    await shoot(view.page, { screen: 'privacy', role: 'viewer', state: 'page' });
  });
  await scene('sign-in', async () => {
    const guest = await browser.newContext({ baseURL: base });
    const gp = await guest.newPage();
    await gp.goto('/');
    await shoot(gp, { screen: 'sign-in', role: 'guest', state: 'form' });
    await guest.close();
  });
  writeFileSync(`${OUT}/scrolls.json`, JSON.stringify(scrolls, null, 1));
});
