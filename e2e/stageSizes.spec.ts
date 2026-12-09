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
 *                 covers another case or plate (the front case's lid and risen artifact may lie over the
 *                 dimmed rows, never over the owner tag, D131), every plate directly under its case and at least ten
 *                 characters wide, on a PC the rows' outermost cases at their spans' ends and no scrolling,
 *                 the pill no taller than the label and its text no larger, nothing outside the arena, the
 *                 owner tag with its owner's whole player figure; on a PC also the template (D129, D130):
 *                 the screen as the plan reports it (D135: as in the template, lower or left out) and uncovered, the rows' feet on their lines
 *                 (0.02 H of play; the rows may only part further), the front case 1.7 times a row case and
 *                 its label and meaning inside the arena (D133), a row case at the template's rule (D131) or
 *                 under it only where the planner says the ten-character plates need it after the screen has left (`data-limit`, D133, D135),
 *                 the tag's name no larger than the lead size, no text smaller than the
 *                 kit's small size. Every
 *                 look is held to all of it, with no exemption of any kind, at every PC size alike (D130);
 *                 `findings.json` keeps them for the report. The seal is the server's
 *                 own (website mode has no seed), so any artifact may lie in any case: the findings hold for
 *                 all. `SK_STAGE_SHOTS=<dir>` saves each look as `<size>-<theme>-<count>-<state>.png` and
 *                 the findings as `findings.json` there. The shows end at the end; the server keeps nothing.
 * Depends on:     @playwright/test, @seasonal/kit/testing, ./helpers.ts, ./standIn.ts, ./stubShared.ts,
 *                 ./stageGeometry.ts, ./stageReads.ts. Runs in the project `chromium` (CI).
 */
import { mkdirSync, writeFileSync } from 'node:fs';

import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { setTheme } from '@seasonal/kit/testing';

import { direct, OWN_PAGE } from './helpers.js';
import { stageFindings, type Findings } from './stageGeometry.js';
import { planSettled, readSet } from './stageReads.js';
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

// Local runs only: the sizes, counts and themes to keep, each a comma list (`SK_STAGE_ONLY=1024x600`,
// `SK_STAGE_COUNTS=24,30`, `SK_STAGE_THEMES=light`); unset, every look, as CI runs it.
const list = (name: string): string[] =>
  (process.env[name] ?? '').split(',').filter((v) => v !== '');
const ONLY = list('SK_STAGE_ONLY');
const COUNTS = list('SK_STAGE_COUNTS').map(Number);
const THEMES = list('SK_STAGE_THEMES');
const sizes = SIZES.filter(
  (s) => ONLY.length === 0 || ONLY.includes(`${String(s.width)}x${String(s.height)}`),
);
const shows = SHOWS.filter((s) => COUNTS.length === 0 || COUNTS.includes(s.cases));
const themes = (['light', 'dark'] as const).filter(
  (t) => THEMES.length === 0 || THEMES.includes(t),
);

interface Look {
  readonly size: string;
  readonly theme: string;
  readonly cases: number;
  readonly state: 'idle' | 'opened';
  // A row case's picture width (px), from the stage.
  readonly rowCase: number | null;
  // The studio screen's height (px), null where it is left out (D135); kept for the report.
  readonly screen: number | null;
  // What the plan was made for, "width:height:fit" of the arena (`data-plan`), kept for the report.
  readonly plan: string | null;
  // The plan's own word (`data-fits`), kept for the report: false where even the least case leaves a lid,
  // the front case, a plate's ten characters or the tag without its room (./apps/web/src/stage/rowsPlan.ts).
  // The findings are asserted either way (D129).
  readonly fits: boolean;
  // The planner's reason for the row case's size (`data-limit`, D133): `rule`, `screen-lower`, `screen-out` (the rule kept by the screen yielding) or `plates` where the ten-character
  // plates, the ajar lids and the screen need more room than the template's rule leaves; null on a phone.
  readonly limit: string | null;
  readonly findings: Findings;
  // What the front case and the owner tag lie over in the dimmed rows, allowed while a case stands open at
  // the front (D131, 2026-12-08), kept for the report: a view with an entry here passes only by that rule.
  readonly allowed: string[];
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
  // The pictures' folder is made where it is missing and never emptied: a picture replaces only its own
  // earlier file (a folder outside the repository may hold other things; a `.local/screens/` topic is cleared
  // by whoever runs the test, CLAUDE.md).
  if (SHOTS !== '') mkdirSync(SHOTS, { recursive: true });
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

/** The start screen at every PC size: neither the page nor the docked content scrolls (D136); `when` names
 * the state. */
async function startScreenFits(when: string): Promise<void> {
  const page = organiser;
  for (const size of sizes.filter((z) => z.width >= PHONE_BELOW)) {
    await page.setViewportSize(size);
    await page.goto(GAME);
    await expect(page.locator('.start-page .sk-start-card, .start-page h1').first()).toBeVisible();
    await page.waitForLoadState('networkidle');
    const scroll = await page.evaluate(() =>
      [document.scrollingElement, document.querySelector('.sk-docked-main')]
        .filter((e): e is Element => e !== null)
        .filter((e) => e.scrollHeight > e.clientHeight + 1)
        .map(
          (e) =>
            `${e.tagName.toLowerCase()}.${e.className} ${String(e.scrollHeight)}/${String(e.clientHeight)}`,
        ),
    );
    const where = `${when} at ${String(size.width)}x${String(size.height)}`;
    expect(scroll, `the start screen ${where} scrolls`).toEqual([]);
  }
}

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
  await startScreenFits('while registration is open');
  await startScreenFits('while registration is open');
  for (const step of ['close', 'seal', 'start']) {
    expect((await api.post(`${GAME}api/shows/${id}/${step}`, OWN_PAGE)).ok()).toBe(true);
  }
  await startScreenFits('while a show is live');
  await startScreenFits('while a show is live');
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
  for (const size of sizes) {
    await page.setViewportSize(size);
    for (const theme of themes) await lookAt(page, { size, theme, cases, state });
  }
}

/** One look: its findings, and its picture where pictures are asked for. */
async function lookAt(
  page: Page,
  at: { size: { width: number; height: number }; theme: 'light' | 'dark' } & Pick<
    Look,
    'cases' | 'state'
  >,
): Promise<void> {
  const { size, theme, cases, state } = at;
  await setTheme(page, theme);
  await settled(page);
  if (state === 'idle') await expect(page.locator('.centre')).toHaveCount(0);
  else await expect(page.locator('.owner-badge')).toBeVisible();
  const name = `${String(size.width)}x${String(size.height)}`;
  const { findings, allowed } = await stageFindings(page, {
    pc: size.width >= PHONE_BELOW,
    idle: state === 'idle',
    count: cases,
  });
  const scroller = page.locator('.arena-scroll');
  const fits = (await scroller.getAttribute('data-fits')) === 'true';
  const plan = await scroller.getAttribute('data-plan');
  const limit = await scroller.getAttribute('data-limit');
  const set = await readSet(page);
  const screen = set.screen === null ? null : Math.round(set.screen.b - set.screen.t);
  looks.push({
    size: name,
    theme,
    cases,
    state,
    rowCase: set.rowCase,
    screen,
    plan,
    fits,
    limit,
    findings,
    allowed,
  });
  if (SHOTS === '') return;
  await page.screenshot({ path: `${SHOTS}/${name}-${theme}-${String(cases)}-${state}.png` });
}

// One test for the three shows: the sign-ins of `beforeAll` happen once (the website's sign-in budget), and
// every show is looked at before the findings are asserted.
test('every size, 12, 24 and 30 cases: nothing over another case or plate', async () => {
  test.setTimeout(2_400_000);
  for (const show of shows) {
    await readyShow(show);
    await lookAll(show.cases, 'idle');
    await organiser.setViewportSize({ width: 1280, height: 720 });
    await settled(organiser);
    await reveal(show.front, false);
    await lookAll(show.cases, 'opened');
    await endShow();
  }
  // Every look, every assertion, whatever the plan says (D129): nothing may be found.
  const faults = looks.flatMap((l) =>
    (Object.keys(l.findings) as (keyof Findings)[]).flatMap((kind) =>
      l.findings[kind].map(
        (line) => `${l.size} ${l.theme} ${String(l.cases)} ${l.state} ${kind}: ${line}`,
      ),
    ),
  );
  expect(faults).toEqual([]);
});
