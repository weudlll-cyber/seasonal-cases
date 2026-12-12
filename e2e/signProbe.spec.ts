/**
 * @file   e2e/signProbe.spec.ts
 * @brief  The kit's "More below" gate on every screen with a scroll box or a scrolling fitted screen: the probe's
 *         `signOverlaps`, `signJumps` and `signWords`, the ResizeObserver loop notices and the page's scroll
 *         (SC-N53 piece 3, kit v0.60.4 K170).
 *
 * Responsibility: at the kit's check sizes (./windows.ts without the 150 % windows, which run in the nightly sweep),
 *                 the default root font and 32 px, on the sign-in, privacy, account, admin, chronicle, "My matches",
 *                 the start page (a registration with 30 players, live, ended, and a guest's), the stage's idle,
 *                 selected, open and owner steps, the ceremony's end and the result: the kit's `probe` reports no
 *                 content under the sign, no box whose height depends on it and no word outside its strip, and no
 *                 `error` event says "ResizeObserver loop" while the window and the root font change (the way the kit's
 *                 sweep changes them). `SK_PROBE_OUT` names the file that gets the table (screen, window, font, the three
 *                 probe counts, the notices, the page's scroll in px) and, under it, what the probe named.
 * Depends on:     @playwright/test, @seasonal/kit/testing, ./helpers.ts, ./windows.ts. Runs only as the project `screens`.
 */
import { appendFileSync, writeFileSync } from 'node:fs';

import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { probe } from '@seasonal/kit/testing';

import { direct, endEarly, openShow, signInApi, OWN_PAGE } from './helpers.js';
import { setRootFont, setWindow, WINDOWS } from './windows.js';

const OUT = process.env['SK_PROBE_OUT'] ?? '';
// The kit's check sizes; `SK_PROBE_ONLY` (window names, comma list, with `SK_WINDOWS_COMPARE=1` for 1280x630 and
// 1279x663) narrows or changes them.
const ONLY = (process.env['SK_PROBE_ONLY'] ?? '').split(',').filter((v) => v !== '');
// `SK_PROBE_SCREENS` (screen names as the table writes them, comma list) walks only those screens: a re-check of one.
const SCREENS = (process.env['SK_PROBE_SCREENS'] ?? '').split(',').filter((v) => v !== '');
const SIZES = WINDOWS.filter((w) =>
  ONLY.length === 0 ? w.name !== '1920x1200' : ONLY.includes(w.name),
);
type Counter = { __roLoops: number };

/** Counts the loop notices of every page of the context on `window.__roLoops`. */
async function watch(context: BrowserContext): Promise<void> {
  await context.addInitScript(() => {
    (window as unknown as Counter).__roLoops = 0;
    window.addEventListener('error', (e) => {
      if (/ResizeObserver loop/.test(e.message)) (window as unknown as Counter).__roLoops += 1;
    });
  });
}

const loops = (page: Page): Promise<number> =>
  page.evaluate(() => (window as unknown as Counter).__roLoops);

/** The most the page or the docked screen scrolls, in px. */
const pageScroll = (page: Page): Promise<number> =>
  page.evaluate(() => {
    const root = document.scrollingElement ?? document.documentElement;
    const main = document.querySelector<HTMLElement>('.sk-docked-main');
    const over = (e: Element): number => Math.max(0, e.scrollHeight - e.clientHeight);
    return Math.round(Math.max(over(root), main === null ? 0 : over(main)));
  });

async function place(page: Page, width: number, height: number, font: number): Promise<void> {
  await setWindow(page, { width, height, scale: 1 });
  await setRootFont(page, font);
  await page.setViewportSize({ width, height: height - 1 });
  await setWindow(page, { width, height, scale: 1 });
  await page.waitForTimeout(1200);
}

let found = 0;

/** One screen at every size and both fonts; one table row each. */
async function walk(page: Page, screen: string): Promise<void> {
  if (SCREENS.length > 0 && !SCREENS.includes(screen)) return;
  for (const { width, height } of SIZES) {
    for (const font of [16, 32]) {
      const before = await loops(page);
      await place(page, width, height, font);
      const seen = await probe(page);
      const notices = (await loops(page)) - before;
      const scroll = await pageScroll(page);
      const bad =
        seen.signOverlaps.length + seen.signJumps.length + seen.signWords.length + notices;
      found += bad;
      if (OUT === '') continue;
      const row = `| ${screen} | ${String(width)}x${String(height)} | ${String(font)} | ${String(seen.signOverlaps.length)} | ${String(seen.signJumps.length)} | ${String(seen.signWords.length)} | ${String(notices)} | ${String(scroll)} |\n`;
      appendFileSync(OUT, row);
      if (bad > 0) {
        const named = [...seen.signOverlaps, ...seen.signJumps, ...seen.signWords].join('; ');
        appendFileSync(
          OUT,
          `|  | ${screen} ${String(width)}x${String(height)} ${String(font)} px | | | | | | ${named} |\n`,
        );
      }
    }
  }
  await setRootFont(page, null);
}

async function actor(browser: Browser, base: string, name: string, role: Role) {
  const context = await browser.newContext({ baseURL: base });
  await watch(context);
  if (role !== 'guest') await signInApi(context.request, name, role);
  return { context, page: await context.newPage() };
}
type Role = 'guest' | 'admin' | 'organiser' | 'player';

test('"More below" is clean on every screen that scrolls (kit v0.60.4 gate)', async ({
  browser,
}) => {
  test.setTimeout(5_400_000);
  if (OUT !== '') {
    writeFileSync(
      OUT,
      '| screen | window | font | signOverlaps | signJumps | signWords | loop notices | page scroll px |\n|---|---|---|---|---|---|---|---|\n',
    );
  }
  const base = test.info().project.use.baseURL ?? 'http://127.0.0.1:3980';
  const guest = await actor(browser, base, '', 'guest');
  const admin = await actor(browser, base, 'Ada', 'admin');
  const org = await actor(browser, base, 'Mia', 'organiser');
  const player = await actor(browser, base, 'Lena', 'player');

  // Pages that need no show.
  await guest.page.goto('/');
  await expect(guest.page.getByRole('form', { name: 'Sign in' })).toBeVisible();
  await walk(guest.page, 'sign-in');
  await admin.page.goto('/privacy');
  await expect(admin.page.getByRole('heading', { name: 'Privacy', level: 1 })).toBeVisible();
  await walk(admin.page, 'privacy');
  await admin.page.goto('/account');
  await expect(admin.page.getByRole('button', { name: 'Download my data' })).toBeVisible();
  await walk(admin.page, 'account');
  await admin.page.goto('/admin');
  await expect(admin.page.getByRole('form', { name: 'Settings' })).toBeVisible();
  await walk(admin.page, 'admin');
  await org.page.goto('/chronicle');
  await expect(org.page.locator('main, .page').first()).toBeVisible();
  await walk(org.page, 'chronicle');
  await player.page.goto('/matches');
  await expect(player.page.locator('main, .page').first()).toBeVisible();
  await walk(player.page, 'matches');

  // The start page: a registration with 30 players (a guest, an organiser and a player see it), then the stage.
  const open = await openShow(org.context.request, 30, 3);
  expect((await org.context.request.post(`/api/shows/${open}/bots`, OWN_PAGE)).ok()).toBe(true);
  for (const [who, name] of [
    [guest, 'start guest'],
    [org, 'start organiser'],
    [player, 'start player'],
  ] as const) {
    await who.page.goto('/');
    await expect(who.page.locator('.lobby-scroll')).toBeVisible();
    await walk(who.page, `${name} registration`);
  }
  const made = await org.context.request.post('/api/dev/quick-test', {
    data: { cases: 30, winners: 3, labels: [], seed: 'sc-n32-30' },
    ...OWN_PAGE,
  });
  expect(made.ok()).toBe(true);
  await org.page.goto('/');
  await expect(org.page.getByRole('link', { name: 'Go to the stage' })).toBeVisible();
  await walk(org.page, 'start organiser live');
  await org.page.goto('/show');
  await org.page.getByRole('button', { name: 'Begin' }).click();
  await walk(org.page, 'stage idle');
  await org.page.locator('.case-token[data-case="2"] .case-body').click();
  await org.page.waitForTimeout(1500);
  await walk(org.page, 'stage selected');
  await direct(org.page, (bar) => bar.getByRole('button', { name: 'Open' }).click());
  await org.page.waitForTimeout(2000);
  await walk(org.page, 'stage open');
  await direct(org.page, (bar) => bar.getByRole('button', { name: 'Owner' }).click());
  await org.page.waitForTimeout(800);
  await walk(org.page, 'stage owner');
  // The end: the ceremony as it stands at its last step, then the result, then the start page of an ended show.
  await setWindow(org.page, { width: 1280, height: 720, scale: 1 });
  await endEarly(org.page, 3);
  const seeResult = org.page.getByRole('link', { name: 'See the result' });
  await expect(seeResult).toBeVisible({ timeout: 90_000 });
  await walk(org.page, 'ceremony');
  await seeResult.click();
  await expect(org.page.getByRole('heading', { level: 1, name: 'The winners' })).toBeVisible();
  await walk(org.page, 'result');
  await org.page.goto('/');
  await expect(org.page.locator('.lobby-scroll')).toBeVisible();
  await walk(org.page, 'start organiser ended');
  expect(found, 'probe findings and loop notices (all must be 0)').toBe(0);
  for (const who of [guest, admin, org, player]) await who.context.close();
});
