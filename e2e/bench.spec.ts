/**
 * @file   e2e/bench.spec.ts
 * @brief  The screen bench's proof for Cases: the stage and the result page, drawn from what the page offers its recorder,
 *         are the live screens' pictures, byte for byte, at two of the owner's windows (kit K308, K319).
 *
 * Responsibility: brings one Quick Test show of twelve cases to three states (the stage at "idle", the stage at "owner",
 *                 the result) for a signed-in viewer. In each state it reads the screen as the recorder does
 *                 (`window.__game`, ./screenRecorder.ts), checks the kit would accept it as a recording
 *                 (`parseRecording`: no secret, no address, no long token), hands it to a second page of the same context before
 *                 that page loads (`/dev/bench`, `globalThis.__skBenchRecording`) and compares that page's picture with the live
 *                 page's at 1280x630 at 150 % and at 390x844. The pictures are kept in the test's output folder (`<state>/live`, `<state>/bench`). The real names of a recording are not replaced here (the recorder does that in a
 *                 played match, a text substitution); the rest of what the recorder writes is what is drawn.
 * Depends on:     @playwright/test, @seasonal/kit/testing, ./helpers.ts
 *                 (project `screens`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { capture, parseRecording, RECORDING_VERSION } from '@seasonal/kit/testing';

import { actorPage, beginQuickTest, direct, endEarly } from './helpers.js';

// The owner's laptop window at 150 % and a phone (D160).
const WINDOWS = [
  { width: 1280, height: 630, scale: 1.5 },
  { width: 390, height: 844, scale: 1 },
];

/** What the page offers its recorder for `screen` now (apps/web/src/lib/gameRead.ts), as a recording of it. */
async function recordingOf(page: Page, screen: string): Promise<unknown> {
  const read = await page.evaluate(
    (name) => (globalThis as { __game?: { read(s: string): unknown } }).__game?.read(name),
    screen,
  );
  expect(read, `the page offers no "${screen}"`).toBeTruthy();
  return { version: RECORDING_VERSION, screen, ...(read as object) };
}

/**
 * The live screen's picture and the bench's, in each window: the same bytes, both taken by the kit's `capture` (stills, no
 * motion). `path` is the screen's address, `ready` what shows it is there.
 */
async function expectSamePicture(
  context: BrowserContext,
  at: { screen: string; state: string; path: string; ready: string },
  info: { outputPath: (...parts: string[]) => string },
): Promise<void> {
  const { screen, state, path, ready } = at;
  const options = { sizes: WINDOWS, schemes: ['light'] as const };
  const live = await context.newPage();
  const open = async (page: Page): Promise<void> => {
    await page.goto(path);
    await expect(page.locator(ready)).toBeVisible();
  };
  await open(live);
  const recording = await recordingOf(live, screen);
  // The kit's own check of what a recorder may write: a secret, an address or a long token is refused by its path.
  expect(() => parseRecording(JSON.parse(JSON.stringify(recording)))).not.toThrow();
  const seen = await capture(live, [{ name: state, open }], {
    ...options,
    out: info.outputPath(state, 'live'),
  });
  const bench = await context.newPage();
  await bench.addInitScript((json: string) => {
    Reflect.set(globalThis, '__skBenchRecording', JSON.parse(json));
  }, JSON.stringify(recording));
  const drawn = await capture(
    bench,
    [{ name: state, open: (page) => page.goto('/dev/bench').then(() => undefined) }],
    { ...options, out: info.outputPath(state, 'bench') },
  );
  expect(seen).toHaveLength(WINDOWS.length);
  expect(drawn.map((e) => e.file)).toEqual(seen.map((e) => e.file));
  for (const e of [...seen, ...drawn]) expect(e.notComparable, e.file).toBeUndefined();
  for (const { file } of seen) {
    const same = readFileSync(join(info.outputPath(state, 'live'), file)).equals(
      readFileSync(join(info.outputPath(state, 'bench'), file)),
    );
    expect
      .soft(same, `${state} ${file}: the bench's picture differs from the live screen's`)
      .toBe(true);
  }
  await live.close();
  await bench.close();
}

test('the bench draws the stage and the result page as the live screens are drawn', async ({
  browser,
}, info) => {
  test.setTimeout(600_000);
  const host = await actorPage(browser, { name: 'Mia', role: 'organiser' });
  const show = await beginQuickTest(host.page, { cases: 12, seed: 'sc-n113-bench' });
  const viewer = await actorPage(browser, { name: 'Ana', role: 'player' });
  const { context } = viewer;
  const stage = { screen: 'stage', path: '/show' } as const;
  await viewer.page.goto('/show');
  await expect(viewer.page.locator('.stage-screen[data-step="idle"]')).toBeVisible();
  await expectSamePicture(
    context,
    { ...stage, state: 'stage-idle', ready: '.stage-screen[data-step="idle"]' },
    info,
  );

  await host.page.locator('.case-token[data-case="3"] .case-body').click();
  await direct(host.page, (bar) => bar.getByRole('button', { name: 'Open' }).click());
  await direct(host.page, (bar) => bar.getByRole('button', { name: 'Owner' }).click());
  await expect(viewer.page.locator('.owner-badge')).toBeVisible();
  await expectSamePicture(context, { ...stage, state: 'stage-owner', ready: '.owner-badge' }, info);

  await direct(host.page, (bar) => bar.getByRole('button', { name: 'Back to stage' }).click());
  await endEarly(host.page);
  await expect(viewer.page.getByRole('link', { name: 'See the result' })).toBeVisible({
    timeout: 90_000,
  });
  await expectSamePicture(
    context,
    { screen: 'result', state: 'result', path: `/results/${show}`, ready: 'h1' },
    info,
  );
});
