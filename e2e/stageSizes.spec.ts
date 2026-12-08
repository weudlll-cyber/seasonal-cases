/**
 * @file   e2e/stageSizes.spec.ts
 * @brief  The all-sizes stage test (D128): in website mode with the dock, at every check size, light and
 *         dark, with 12, 24 and 30 cases, idle with owners revealed in both rows and with a case open at the
 *         front at its Owner step, nothing of one case lies over another case or plate.
 *
 * Responsibility: the organiser (member 8) and ten owners (members 20 to 29, names longer than ten
 *                 characters) sign in through the kit's stand-in website; per show the owners pick their
 *                 cases, the organiser closes, seals and starts it and reveals the chosen cases in both rows
 *                 (the 24's are the plan chat's of 2026-12-08: 4, 6, 7, 8 over 16, 18, 19, 20). At each size
 *                 and theme, once the planner has planned for the arena's box and nothing moves
 *                 (./stageReads.ts `planSettled`), it asserts ./stageGeometry.ts's findings: nothing
 *                 covers another case or plate, every plate directly under its case and at least ten
 *                 characters wide, on a PC the rows' outermost cases at their spans' ends and no scrolling,
 *                 the pill no taller than the label, nothing outside the arena: wherever the plan says it
 *                 fits (`data-fits`), and at 1920x950 the idle rows must fit every show; in every look the
 *                 owner tag shows its owner's whole player figure inside it; the looks where even the
 *                 least case does not fit are kept in `findings.json` for the report. The seal is the server's
 *                 own (website mode has no seed), so any artifact may lie in any case: the findings hold for
 *                 all. `SK_STAGE_SHOTS=<dir>` saves each look as `<size>-<theme>-<count>-<state>.png` and
 *                 the findings as `findings.json` there. The shows end at the end; the server keeps nothing.
 * Depends on:     @playwright/test, @seasonal/kit/testing, ./helpers.ts, ./standIn.ts, ./stubShared.ts,
 *                 ./stageGeometry.ts, ./stageReads.ts. Runs in the project `chromium` (CI).
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';

import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { setTheme } from '@seasonal/kit/testing';

import { direct, OWN_PAGE } from './helpers.js';
import { stageFindings, type Findings } from './stageGeometry.js';
import { planSettled } from './stageReads.js';
import { gameAt, startSite, type WebsiteStandIn } from './standIn.js';
import { OWNER_FIRST, OWNERS } from './stubShared.js';

const SHOTS = process.env['SK_STAGE_SHOTS'] ?? '';

// The PC sizes (the dock beside the stage), then the phones (D128).
const SIZES = [
  { width: 1920, height: 950 },
  { width: 1280, height: 720 },
  { width: 1024, height: 600 },
  { width: 900, height: 800 },
  { width: 390, height: 844 },
  { width: 320, height: 568 },
];
const PHONE_BELOW = 700;

// Per show: the cases revealed (back row, then front row) and the case brought to the front.
const SHOWS = [
  { cases: 12, open: [1, 3, 4, 6, 7, 9, 10, 12], front: 8 },
  { cases: 24, open: [1, 4, 6, 7, 8, 16, 18, 19, 20], front: 14 },
  { cases: 30, open: [1, 7, 8, 14, 15, 21, 22, 23, 30], front: 20 },
];

interface Look {
  readonly size: string;
  readonly theme: string;
  readonly cases: number;
  readonly state: 'idle' | 'opened';
  // The plan's own word (`data-fits`): false where even the least case leaves a lid, the front case, a
  // plate's ten characters or the badge's band without its room (./apps/web/src/stage/rowsPlan.ts).
  readonly fits: boolean;
  // How far the opened cases' lids or artifacts reach above their pictures, in picture widths (the
  // plans' `LID_RISE`, ./apps/web/src/stage/caseBox.ts).
  readonly rise: number;
  readonly findings: Findings;
}

let site: WebsiteStandIn;
let GAME = '';
let organiser: Page;
const owners: BrowserContext[] = [];
const looks: Look[] = [];

/** A member signed in through the stand-in website: its session cookie, then the game's sign-in. */
async function member(context: BrowserContext, id: number): Promise<void> {
  await context.addCookies([site.sessionCookie(id)]);
  const answer = await context.request.get(`${GAME}auth/website`);
  expect(answer.ok(), `member ${String(id)} signs in`).toBe(true);
}

test.beforeAll(async ({ browser }) => {
  if (SHOTS !== '') {
    rmSync(SHOTS, { recursive: true, force: true });
    mkdirSync(SHOTS, { recursive: true });
  }
  site = await startSite();
  GAME = gameAt(site);
  const host = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await member(host, 8);
  organiser = await host.newPage();
  for (let i = 0; i < OWNERS.length; i += 1) {
    const context = await browser.newContext();
    await member(context, OWNER_FIRST + i);
    owners.push(context);
  }
});

test.afterAll(async () => {
  await organiser.context().close();
  for (const c of owners) await c.close();
  await site.close();
  if (SHOTS !== '') writeFileSync(`${SHOTS}/findings.json`, JSON.stringify(looks, null, 1));
});

/** A show with an owner on each chosen case, started, its owners' cases revealed. */
async function readyShow(show: (typeof SHOWS)[number]): Promise<void> {
  const api = organiser.request;
  const made = await api.post(`${GAME}api/shows`, {
    data: { cases: show.cases, winners: 3, labels: [] },
    ...OWN_PAGE,
  });
  expect(made.ok()).toBe(true);
  const { id } = (await made.json()) as { id: string };
  expect((await api.post(`${GAME}api/shows/${id}/open`, OWN_PAGE)).ok()).toBe(true);
  const picks = [...show.open, show.front];
  for (const [i, caseNumber] of picks.entries()) {
    const owner = owners[i];
    if (owner === undefined) throw new Error('more picks than owners');
    const claimed = await owner.request.post(`${GAME}api/shows/${id}/claim`, {
      data: { caseNumber },
      ...OWN_PAGE,
    });
    expect(claimed.ok(), `case ${String(caseNumber)} claimed`).toBe(true);
  }
  for (const step of ['close', 'seal', 'start']) {
    expect((await api.post(`${GAME}api/shows/${id}/${step}`, OWN_PAGE)).ok()).toBe(true);
  }
  await organiser.setViewportSize({ width: 1280, height: 720 });
  await organiser.goto(`${GAME}show`);
  await organiser.getByRole('button', { name: 'Begin' }).click();
  for (const n of show.open) await reveal(n);
}

/** Selects a case and opens it; with `back` it goes on to its owner and back to the stage. */
async function reveal(n: number, back = true): Promise<void> {
  const page = organiser;
  await page.locator(`.case-token[data-case="${String(n)}"] .case-body`).click();
  await expect(page.locator('.stage-screen')).toHaveAttribute('data-step', 'selected');
  await direct(page, (bar) => bar.getByRole('button', { name: 'Open' }).click());
  await expect(page.locator('.centre .centre-meaning')).toBeVisible();
  await direct(page, (bar) => bar.getByRole('button', { name: 'Owner' }).click());
  await expect(page.locator('.owner-badge')).toBeVisible();
  if (!back) return;
  await direct(page, (bar) => bar.getByRole('button', { name: 'Back to stage' }).click());
  await expect(page.locator('.stage-screen')).toHaveAttribute('data-step', 'idle');
}

/** Ends the show, asking or not (a prize may still be hidden). */
async function endShow(): Promise<void> {
  const page = organiser;
  await page.setViewportSize({ width: 1280, height: 720 });
  await direct(page, async (bar) => {
    await bar.getByRole('button', { name: 'End show' }).click();
    const now = bar.getByRole('button', { name: 'End now' });
    const result = page.getByRole('region', { name: 'The winners' });
    await expect(now.or(result)).toBeVisible();
    if (await now.isVisible()) await now.click();
  });
  await expect(page.getByRole('region', { name: 'The winners' })).toBeVisible();
}

/** Waits until the plan is the arena's now and no finite animation runs. */
async function settled(page: Page): Promise<void> {
  await expect.poll(() => planSettled(page), { timeout: 15_000 }).toBe(true);
  await expect
    .poll(
      () =>
        page.evaluate(() =>
          document
            .getAnimations()
            .every(
              (a) => a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity,
            ),
        ),
      { timeout: 15_000 },
    )
    .toBe(true);
}

/** Looks at the stage at every size and theme. */
async function lookAll(cases: number, state: Look['state']): Promise<void> {
  const page = organiser;
  for (const size of SIZES) {
    await page.setViewportSize(size);
    for (const theme of ['light', 'dark'] as const) {
      await setTheme(page, theme);
      await settled(page);
      if (state === 'idle') await expect(page.locator('.centre')).toHaveCount(0);
      else await expect(page.locator('.owner-badge')).toBeVisible();
      const name = `${String(size.width)}x${String(size.height)}`;
      const { findings, rise } = await stageFindings(page, size.width >= PHONE_BELOW);
      const fits = (await page.locator('.arena-scroll').getAttribute('data-fits')) === 'true';
      looks.push({ size: name, theme, cases, state, fits, rise, findings });
      if (SHOTS !== '') {
        await page.screenshot({ path: `${SHOTS}/${name}-${theme}-${String(cases)}-${state}.png` });
      }
    }
  }
}

// One test for the three shows: the sign-ins of `beforeAll` happen once (the website's sign-in budget), and
// every show is looked at before the findings are asserted.
test('every size, 12, 24 and 30 cases: nothing over another case or plate', async () => {
  test.setTimeout(2_400_000);
  for (const show of SHOWS) {
    await readyShow(show);
    await lookAll(show.cases, 'idle');
    await organiser.setViewportSize({ width: 1280, height: 720 });
    await settled(organiser);
    await reveal(show.front, false);
    await lookAll(show.cases, 'opened');
    await endShow();
  }
  // Where the plan fits, nothing may be found; where it says it does not, the findings are the report's
  // (`findings.json`). At the owner's main size every show's rows fit (idle); with a case at the front the
  // owner badge's band for the longest name may not be free (./apps/web/src/stage/rowsShift.ts), which
  // the look then reports as not fitting.
  // The owner tag's figure (D128) does not hang on the plan: it is asserted in every look.
  const faults = looks.flatMap((l) =>
    (Object.keys(l.findings) as (keyof Findings)[])
      .filter((kind) => l.fits || kind === 'tag')
      .flatMap((kind) =>
        l.findings[kind].map(
          (line) => `${l.size} ${l.theme} ${String(l.cases)} ${l.state} ${kind}: ${line}`,
        ),
      ),
  );
  expect(faults).toEqual([]);
  expect(looks.filter((l) => l.size === '1920x950' && l.state === 'idle' && !l.fits)).toEqual([]);
});
