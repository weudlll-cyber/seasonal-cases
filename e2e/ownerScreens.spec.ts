/**
 * @file   e2e/ownerScreens.spec.ts
 * @brief  Pictures of named screens at the owner's three windows, on a full show: the small test of a
 *         change of a screen (CLAUDE.md "The working routine", HOW-TO-CHECK 25).
 *
 * Responsibility: brings one show of thirty cases, every one owned by the demo show's longest names,
 *                 through its states on an in-memory server and pictures the states `SK_SCREENS`
 *                 names (a comma list; empty: all) as `<screen>-<window>.png` in `SK_SHOTS`, at
 *                 1280x630 and 1279x663 at 150 % and at 390x844. Does nothing unless `SK_SHOTS`
 *                 names the folder. It asserts nothing about the pictures: they are looked at.
 * Depends on:     @playwright/test, node:fs, ./helpers.ts, ./windows.ts, apps/server/src/demoShow.ts
 *                 (its names). Runs only as the project `screens`.
 */
import { mkdirSync } from 'node:fs';

import { expect, test, type Browser, type Page } from '@playwright/test';

import { DEMO_CASES, DEMO_OWNERS, DEMO_PLAYER_NAME } from '../apps/server/src/demoShow.js';
import { direct, openShow, OWN_PAGE, signInApi, type Role } from './helpers.js';
import { OWNER_WINDOWS, setWindow } from './windows.js';

const OUT = process.env['SK_SHOTS'] ?? '';
const WANTED = (process.env['SK_SCREENS'] ?? '').split(',').filter((v) => v !== '');

const wanted = (screen: string): boolean => WANTED.length === 0 || WANTED.includes(screen);

async function shoot(page: Page, screen: string): Promise<void> {
  if (!wanted(screen)) return;
  // The pointer of the last click would draw its hover ring on whatever lies under it in another window.
  await page.mouse.move(0, 0);
  for (const size of OWNER_WINDOWS) {
    await setWindow(page, size);
    // The kit fits, the planner measures and the plates take their places.
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}/${screen}-${size.name}.png` });
  }
}

/** A page of its own, signed in (`null`: a guest), in the first of the owner's windows. */
async function actor(browser: Browser, name: string | null, role: Role = 'player'): Promise<Page> {
  const base = test.info().project.use.baseURL ?? '';
  const context = await browser.newContext({ baseURL: base });
  if (name !== null) await signInApi(context.request, name, role, role === 'player' ? 1 : 0);
  const page = await context.newPage();
  const first = OWNER_WINDOWS[0];
  if (first !== undefined) await setWindow(page, first);
  return page;
}

async function open(page: Page, path: string, ready: string): Promise<Page> {
  await page.goto(path);
  await expect(page.locator(ready).first()).toBeVisible();
  return page;
}

/** Twenty-nine owners and the watching player claim their cases; returns the player's page. */
async function fill(browser: Browser, show: string): Promise<Page> {
  const claim = async (page: Page, n: number): Promise<void> => {
    const response = await page.request.post(`/api/shows/${show}/claim`, {
      data: { caseNumber: n },
      ...OWN_PAGE,
    });
    expect(response.ok()).toBe(true);
  };
  for (const [i, name] of DEMO_OWNERS.entries()) {
    const other = await actor(browser, name);
    await claim(other, i + 1);
    await other.context().close();
  }
  const player = await actor(browser, DEMO_PLAYER_NAME);
  await claim(player, DEMO_CASES);
  return player;
}

/** A page while the current show is still asked for. */
async function loading(page: Page, path: string, screen: string): Promise<void> {
  if (!wanted(screen)) return;
  let release = (): void => undefined;
  const held = new Promise<void>((done) => (release = done));
  await page.route('**/api/shows/current', async (route) => {
    await held;
    await route.continue();
  });
  await page.goto(path);
  await shoot(page, screen);
  release();
  // The held request goes on first; the route is taken away once it has.
  await page.unrouteAll({ behavior: 'wait' });
}

async function ended(organiser: Page, player: Page, viewer: Page, show: string): Promise<void> {
  await direct(organiser, async (bar) => {
    await bar.getByRole('button', { name: 'End show' }).click();
    await bar.getByRole('button', { name: 'End now' }).click();
  });
  await expect(player.getByRole('link', { name: 'See the result' })).toBeVisible({
    timeout: 90_000,
  });
  await shoot(player, 'ceremony-end');
  await shoot(await open(player, `/results/${show}`, 'h1'), 'result');
  await shoot(await open(organiser, `/results/${show}`, 'h1'), 'result-organiser');
  await shoot(await open(viewer, `/results/${show}`, 'h1'), 'result-viewer');
  await shoot(await open(player, '/', 'h1'), 'start-ended');
}

test('the owner windows', async ({ browser }) => {
  test.skip(OUT === '', 'SK_SHOTS names the folder for the pictures');
  test.setTimeout(900_000);
  mkdirSync(OUT, { recursive: true });

  const organiser = await actor(browser, 'Mia', 'organiser');
  const guest = await actor(browser, null);
  const show = await openShow(organiser.request, DEMO_CASES, 3);
  const player = await fill(browser, show);
  await shoot(await open(guest, '/', '.board-screen'), 'registration-guest');
  await shoot(await open(organiser, '/', '.board-screen'), 'registration-organiser');
  await shoot(await open(player, '/', '.board-screen'), 'registration-player');
  await loading(player, '/', 'start-loading');

  for (const what of ['close', 'seal', 'start']) {
    expect((await organiser.request.post(`/api/shows/${show}/${what}`, OWN_PAGE)).ok()).toBe(true);
  }
  await shoot(await open(player, '/', 'h1'), 'start-live');
  await open(organiser, '/show', '.stage-screen');
  await organiser.getByRole('button', { name: 'Begin' }).click();
  await expect(organiser.locator('.stage-screen')).toHaveAttribute('data-step', 'idle');
  await open(player, '/show', '.stage-screen[data-step="idle"]');
  await open(guest, '/show', '.stage-screen[data-step="idle"]');
  await shoot(player, 'stage-player');
  await shoot(guest, 'stage-viewer');
  await shoot(organiser, 'stage-organiser');

  await organiser.locator('.case-token[data-case="3"] .case-body').click();
  await direct(organiser, (bar) => bar.getByRole('button', { name: 'Open' }).click());
  await expect(player.locator('.centre .centre-meaning')).toBeVisible();
  await shoot(player, 'opened-player');
  await direct(organiser, (bar) => bar.getByRole('button', { name: 'Owner' }).click());
  await expect(player.locator('.owner-badge')).toBeVisible();
  await shoot(player, 'owner-player');
  await shoot(organiser, 'owner-organiser');
  await shoot(guest, 'owner-viewer');
  await direct(organiser, (bar) => bar.getByRole('button', { name: 'Back to stage' }).click());
  await expect(organiser.locator('.stage-screen')).toHaveAttribute('data-step', 'idle');

  // A page of its own: the loading picture leaves the player's stage open.
  await loading(await actor(browser, DEMO_PLAYER_NAME), '/show', 'stage-loading');
  await ended(organiser, player, guest, show);
});
