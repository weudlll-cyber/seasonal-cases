/**
 * @file   e2e/glide.spec.ts
 * @brief  The cases' glide measured: frame timing and the machine's load during ten flights there and back
 *         (BACKLOG 103, D166).
 *
 * Responsibility: on a Quick Test show (seed `sc-n32-30`, 30 cases) at 1280x630 at 150 %, selects a case
 *                 (the others glide away), opens it, shows its owner and sends it back (the others glide
 *                 home), ten times with ten cases. In each flight, and while the case opens, it records the frames from
 *                 `requestAnimationFrame` (count, interval's median and 95th percentile, the longest, those over 33
 *                 and 50 ms), the page's long tasks (over 50 ms, the browser's own count, and the longest) and the whole machine's busy
 *                 share of its processors (`os.cpus` before and after the window). Writes one markdown table to
 *                 `SK_GLIDE_OUT`. Does nothing without it. It asserts nothing: the numbers are read, and the run
 *                 is only worth reading on a machine with no other game, build, test or compare running; every
 *                 number is read with the load beside it. "Open" and "Back to stage" are pressed inside the page (on a phone in the "Direction" panel, opened and
 *                 closed outside the measured window), and the
 *                 run is made with `--trace off` (Playwright's own trace snapshots stand 230 to 550 ms inside
 *                 the window). `SK_GLIDE_TRACE` marks each leg with `console.timeStamp` in the browser trace.
 * Depends on:     @playwright/test, node:fs, node:os, ./helpers.ts, ./windows.ts. Runs only as the project
 *                 `screens`.
 */
import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';

import { expect, test, type Page } from '@playwright/test';

import { direct, OWN_PAGE, signInApi } from './helpers.js';
import { OWNER_WINDOWS, setWindow } from './windows.js';

const OUT = process.env['SK_GLIDE_OUT'] ?? '';
// A browser trace of the flights (Chromium's timeline), for finding what a long frame waits for.
const TRACE = process.env['SK_GLIDE_TRACE'] ?? '';
// Ten cases spread over both rows, none at the middle where the front case stands.
const CASES = (process.env['SK_GLIDE_CASES'] ?? '22,5,14,27,9,18,3,25,11,29')
  .split(',')
  .map(Number);
// A flight takes under 3 s (the front case's travel); the window runs past its end.
const THERE_MS = 2600;
const BACK_MS = 3200;
// The case opens (the lid, the artifact, its label).
const OPEN_MS = 3000;

interface Leg {
  readonly frames: number;
  readonly median: number;
  readonly p95: number;
  readonly longest: number;
  readonly over33: number;
  readonly over50: number;
  readonly longTasks: number;
  // The longest of them, ms (0 where none).
  readonly longestTask: number;
  readonly slow: readonly string[];
  readonly load: number;
}

/** The machine's busy time and total time over all processors since boot, ms. */
function ticks(): { busy: number; total: number } {
  let [busy, total] = [0, 0];
  for (const { times } of cpus()) {
    const all = times.user + times.nice + times.sys + times.idle + times.irq;
    total += all;
    busy += all - times.idle;
  }
  return { busy, total };
}

/** Starts watching `ms` of frames in the page now; the answer is awaited after the action that starts the flight. */
function watch(page: Page, ms: number, label: string): Promise<Omit<Leg, 'load'>> {
  return page.evaluate(
    ([span, name]) => {
      // A mark in the browser's timeline (SK_GLIDE_TRACE) where the leg's window begins.
      console.timeStamp(`leg ${name}`);
      return new Promise<Omit<Leg, 'load'>>((resolve) => {
        let longTasks = 0;
        let longestTask = 0;
        const observer = new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (e.duration <= 50) continue;
            longTasks += 1;
            longestTask = Math.max(longestTask, e.duration);
          }
        });
        observer.observe({ entryTypes: ['longtask'] });
        // What a frame over half a second ran (the browser's long animation frames and their scripts).
        const slow: string[] = [];
        const frames = new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (e.duration < 500) continue;
            const scripts = (
              e as unknown as {
                scripts: {
                  sourceURL: string;
                  sourceFunctionName: string;
                  invoker: string;
                  duration: number;
                }[];
              }
            ).scripts;
            slow.push(
              `${String(Math.round(e.duration))} ms: ${scripts.map((s) => `${s.invoker} ${s.sourceFunctionName} ${s.sourceURL.split('/').pop() ?? ''} ${String(Math.round(s.duration))}`).join('; ')}`,
            );
          }
        });
        frames.observe({ type: 'long-animation-frame', buffered: false });
        const gaps: number[] = [];
        const start = performance.now();
        let last = start;
        const tick = (now: number): void => {
          gaps.push(now - last);
          last = now;
          if (now - start < span) {
            requestAnimationFrame(tick);
            return;
          }
          observer.disconnect();
          frames.disconnect();
          // The first gap is from the call to the first frame, not between frames.
          const sorted = gaps.slice(1).sort((a, b) => a - b);
          const at = (q: number): number =>
            sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] ?? 0;
          resolve({
            frames: sorted.length,
            median: Math.round(at(0.5) * 10) / 10,
            p95: Math.round(at(0.95) * 10) / 10,
            longest: Math.round(sorted[sorted.length - 1] ?? 0),
            over33: sorted.filter((g) => g > 33).length,
            over50: sorted.filter((g) => g > 50).length,
            longTasks,
            longestTask: Math.round(longestTask),
            slow,
          });
        };
        requestAnimationFrame(tick);
      });
    },
    [ms, label] as const,
  );
}

/** One flight: the machine's load is read around the page's own window. */
async function flight(
  page: Page,
  ms: number,
  label: string,
  start: () => Promise<void>,
): Promise<Leg> {
  const before = ticks();
  const frames = watch(page, ms, label);
  await start();
  const seen = await frames;
  const after = ticks();
  return {
    ...seen,
    load: Math.round((100 * (after.busy - before.busy)) / (after.total - before.total)),
  };
}

/** Presses a bar button inside the page: the tool's own role search of the whole page (Playwright's
 * `visitNode`, 300 to 550 ms of the page's main thread at 30 cases) would stand inside the leg's window and
 * be counted as the game's. */
function press(page: Page, label: string): Promise<void> {
  return page.evaluate((text) => {
    const button = Array.from(document.querySelectorAll('.direction-bar button')).find(
      (b) => b.textContent.trim() === text,
    );
    if (!(button instanceof HTMLElement)) throw new Error(`no ${text} button`);
    button.click();
  }, label);
}

/** A phone's direction bar is a panel behind the "Direction" button: opened or closed; a PC's stands. */
async function phoneBar(page: Page, open: boolean): Promise<void> {
  const toggle = page.getByRole('button', { name: 'Direction', exact: true });
  if (!(await toggle.isVisible())) return;
  const panel = page.getByRole('complementary', { name: 'direction' });
  if ((await panel.isVisible()) === open) return;
  if (open) await toggle.click();
  else await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(open ? 1 : 0);
}

const row = (label: string, n: number, l: Leg): string =>
  `| ${label} | ${String(n)} | ${String(l.frames)} | ${String(l.median)} | ${String(l.p95)} | ${String(l.longest)} | ${String(l.over33)} | ${String(l.over50)} | ${String(l.longTasks)} | ${String(l.longestTask)} | ${String(l.load)} |`;

test('the glide', async ({ page, browser }) => {
  test.skip(OUT === '', 'SK_GLIDE_OUT names the file for the numbers');
  test.setTimeout(900_000);
  const size = OWNER_WINDOWS[Number(process.env['SK_GLIDE_WINDOW'] ?? '0')];
  if (size === undefined) throw new Error('no owner window');
  await setWindow(page, size);
  await signInApi(page.request, 'Mia', 'organiser');
  const made = await page.request.post('/api/dev/quick-test', {
    data: { cases: 30, winners: 3, labels: [], seed: 'sc-n32-30' },
    ...OWN_PAGE,
  });
  expect(made.ok()).toBe(true);
  await page.goto('/show');
  await page.getByRole('button', { name: 'Begin' }).click();
  await expect(page.locator('.stage-screen')).toHaveAttribute('data-step', 'idle');
  // The page settles after its first plan; the machine's busy share while the stage rests is the load that
  // other programs (and the test's own idle servers) put on it.
  await page.waitForTimeout(2500);
  const rest = ticks();
  await page.waitForTimeout(5000);
  const resting = ticks();
  const restLoad = Math.round((100 * (resting.busy - rest.busy)) / (resting.total - rest.total));

  const act = (label: string) =>
    direct(page, async (bar) => {
      await bar.getByRole('button', { name: label }).click();
    });
  if (TRACE !== '') {
    await browser.startTracing(page, {
      path: TRACE,
      categories: [
        'devtools.timeline',
        'toplevel',
        'blink',
        'cc',
        'viz',
        'gpu',
        'disabled-by-default-v8.cpu_profiler',
      ],
    });
  }
  const lines: string[] = [];
  const slows: string[] = [];
  for (const [i, n] of CASES.entries()) {
    const there = await flight(page, THERE_MS, `there ${String(n)}`, () =>
      page.locator(`.case-token[data-case="${String(n)}"] .case-body`).click(),
    );
    lines.push(row('there', n, there));
    slows.push(...there.slow.map((s) => `- there, case ${String(n)}: ${s}`));
    await phoneBar(page, true);
    const open = await flight(page, OPEN_MS, `open ${String(n)}`, () => press(page, 'Open'));
    await phoneBar(page, false);
    lines.push(row('open', n, open));
    slows.push(...open.slow.map((s) => `- open, case ${String(n)}: ${s}`));
    await act('Owner');
    await page.waitForTimeout(1500);
    await phoneBar(page, true);
    const back = await flight(page, BACK_MS, `back ${String(n)}`, () =>
      press(page, 'Back to stage'),
    );
    await phoneBar(page, false);
    lines.push(row('back', n, back));
    slows.push(...back.slow.map((s) => `- back, case ${String(n)}: ${s}`));
    await page.waitForTimeout(500 + i);
  }
  if (TRACE !== '') await browser.stopTracing();
  writeFileSync(
    OUT,
    [
      `# The glide, ${size.name}, 30 cases, seed sc-n32-30 (${String(cpus().length)} processors)`,
      '',
      `The machine was ${String(restLoad)} % busy over 5 s while the stage rested, before the first flight.`,
      '',
      '| leg | case | frames | median ms | p95 ms | longest ms | over 33 ms | over 50 ms | long tasks | longest task ms | machine busy % |',
      '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
      ...lines,
      '',
      "Frames over half a second (the browser's own account of what they ran):",
      ...(slows.length === 0 ? ['- none'] : slows),
      '',
    ].join('\n'),
  );
});
