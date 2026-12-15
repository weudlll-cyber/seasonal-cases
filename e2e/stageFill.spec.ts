/**
 * @file   e2e/stageFill.spec.ts
 * @brief  How the stage uses its height (SC-N57): pictures and numbers of a full stage, every case's owner
 *         shown, as the organiser and as a player, at the owner's PC windows.
 *
 * Responsibility: only with `SK_FILL_OUT` (a folder) it plays the 24-case show (seed `sc-n40-24`) and the
 *                 30-case show (seed `sc-n32-30`) on the dev-mode test server, opens every case with its
 *                 owner, goes back to the stage and takes `<window>-<cases>-<role>.png` with a line in
 *                 `index.md`: the studio screen's, the stage's, the host bar's and the chat strip's
 *                 height, the gap above the chat strip, the floor under the lowest name line and the
 *                 front edge's height (px). It asserts nothing; ./stageSizes.spec.ts holds the rules.
 * Depends on:     @playwright/test, ./helpers.ts, ./stageReads.ts, ./windows.ts. Runs only as the project
 *                 `screens`.
 */
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';

import { expect, test, type Browser, type Page } from '@playwright/test';

import { direct, signInApi, OWN_PAGE } from './helpers.js';
import { planSettled } from './stageReads.js';
import { setWindow, type GameWindow } from './windows.js';

const OUT = process.env['SK_FILL_OUT'] ?? '';

const WINDOWS: readonly GameWindow[] = [
  { width: 1280, height: 630, scale: 1.5, name: '1280x630@1.5' },
  { width: 1279, height: 663, scale: 1.5, name: '1279x663@1.5' },
  { width: 1920, height: 950, scale: 1, name: '1920x950' },
  { width: 1920, height: 1200, scale: 1, name: '1920x1200' },
];

const SHOWS = [
  { cases: 24, seed: 'sc-n40-24' },
  { cases: 30, seed: 'sc-n32-30' },
];

/** A Quick Test show on the organiser's stage with every case opened and its owner shown. */
async function fullShow(page: Page, show: (typeof SHOWS)[number]): Promise<void> {
  await setWindow(page, { width: 1280, height: 720, scale: 1 });
  const made = await page.request.post('/api/dev/quick-test', {
    data: { cases: show.cases, winners: 3, labels: [], seed: show.seed },
    ...OWN_PAGE,
  });
  expect(made.ok()).toBe(true);
  await page.goto('/show');
  await page.getByRole('button', { name: 'Begin' }).click();
  const stage = page.locator('.stage-screen');
  for (let n = 1; n <= show.cases; n += 1) {
    await page.locator(`.case-token[data-case="${String(n)}"] .case-body`).click();
    await expect(stage).toHaveAttribute('data-step', 'selected');
    await direct(page, (bar) => bar.getByRole('button', { name: 'Open' }).click());
    await direct(page, (bar) => bar.getByRole('button', { name: 'Owner' }).click());
    await expect(page.locator('.owner-badge')).toBeVisible();
    await direct(page, (bar) => bar.getByRole('button', { name: 'Back to stage' }).click());
    await expect(stage).toHaveAttribute('data-step', 'idle');
  }
}

/** The heights of one look, px. */
function measure(page: Page): Promise<Record<string, number | null>> {
  return page.evaluate(() => {
    const rect = (selector: string): DOMRect | null =>
      document.querySelector(selector)?.getBoundingClientRect() ?? null;
    const round = (n: number): number => Math.round(n * 10) / 10;
    const screen = rect('.sg-screen');
    const stage = rect('.stage');
    const bar = rect('.direction-bar');
    const chat = rect('.sk-chat-dock');
    // The front edge is gone since D144 (0); the column stays so tables of before and after line up.
    const front = rect('.sg-front');
    const plates = Array.from(document.querySelectorAll('.case-owner'), (p) =>
      p.getBoundingClientRect(),
    );
    const lowest = Math.max(...plates.map((p) => p.bottom));
    const above = bar ?? stage;
    return {
      canvas: screen === null ? 0 : round(screen.height),
      stage: stage === null ? null : round(stage.height),
      bar: bar === null ? null : round(bar.height),
      chat: chat === null ? null : round(chat.height),
      gap: above === null || chat === null ? null : round(chat.top - above.bottom),
      floor: stage === null || plates.length === 0 ? null : round(stage.bottom - lowest),
      edge: stage === null || front === null ? 0 : round(stage.bottom - front.top),
    };
  });
}

async function look(
  page: Page,
  window: GameWindow,
  cases: number,
  role: 'organiser' | 'player',
): Promise<void> {
  await setWindow(page, window);
  await expect.poll(() => planSettled(page), { timeout: 15_000 }).toBe(true);
  await page.waitForTimeout(800);
  const m = await measure(page);
  const name = `${window.name}-${String(cases)}-${role}`;
  await page.screenshot({ path: `${OUT}/${name}.png` });
  const cell = (key: string): string => (m[key] == null ? '-' : String(m[key]));
  appendFileSync(
    `${OUT}/index.md`,
    `| ${name}.png | ${['canvas', 'stage', 'bar', 'chat', 'gap', 'floor', 'edge'].map(cell).join(' | ')} |\n`,
  );
}

/** A second browser context's page, signed in as a player, on the same show. */
async function playerPage(browser: Browser): Promise<Page> {
  const context = await browser.newContext();
  const page = await context.newPage();
  await signInApi(page.request, 'Lena', 'player', 2);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/show');
  return page;
}

test('the full stage in numbers and pictures', async ({ page, browser }) => {
  test.skip(OUT === '', 'SK_FILL_OUT names the folder; without it there is nothing to take');
  test.setTimeout(1_800_000);
  mkdirSync(OUT, { recursive: true });
  writeFileSync(
    `${OUT}/index.md`,
    '| picture | canvas | stage | host bar | chat strip | gap above chat | floor under lowest name | front edge |\n|---|---|---|---|---|---|---|---|\n',
  );
  await signInApi(page.request, 'Mia', 'organiser');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const show of SHOWS) {
    await fullShow(page, show);
    const player = await playerPage(browser);
    for (const window of WINDOWS) {
      await look(page, window, show.cases, 'organiser');
      await look(player, window, show.cases, 'player');
    }
    await player.context().close();
  }
});
