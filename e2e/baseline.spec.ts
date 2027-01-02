/**
 * @file   e2e/baseline.spec.ts
 * @brief  The baseline pictures of every Cases screen, drawn from the checked-in recordings on the screen bench (kit K308, K319).
 *
 * Responsibility: one test for each recording in `e2e/recordings/` (`<state>.json`, a screen as the recorder wrote it: made-up
 *                 names, no secret, checked by the kit's `parseRecording`). The bench draws it (`/dev/bench`, the recording
 *                 handed to the page before it loads, nothing asked of the server) and the kit's `capture` takes it at the
 *                 owner's windows (1280x630@1.5, 1279x663@1.5, 412x915@2.625 and 390x844), in the light and the dark scheme, at the root
 *                 font of 16 px and of 32 px (`rootFontPx`, kit K362). A scrolling page has a second picture of each, scrolled to its end (`<state>-end`); `<state>/heights.json` says per window and font whether the page fits or scrolls, with its height. The pictures are kept in the test's output
 *                 folder, `<state>/font-16` and `<state>/font-32`. A test restarts alone: a state is one test. The run is the workflow `Baseline` (.github/workflows/baseline.yml), never this PC. A recording that
 *                 cannot be drawn shows one line saying why (the page's `data-sk-bench-error`), which fails the test.
 * Depends on:     node:fs, node:path, @playwright/test, @seasonal/kit/testing
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { expect, test, type Browser, type Page } from '@playwright/test';
import { capture, parseRecording } from '@seasonal/kit/testing';

// The repository root is the working folder of `pnpm e2e`.
const FOLDER = join(process.cwd(), 'e2e', 'recordings');
// The owner's three windows (D160) and the small phone window 390x844 (scale 1, HOW-TO-CHECK).
const WINDOWS = [
  { width: 1280, height: 630, scale: 1.5 },
  { width: 1279, height: 663, scale: 1.5 },
  { width: 412, height: 915, scale: 2.625 },
  { width: 390, height: 844, scale: 1 },
];

// The root font of 16 px and of 32 px (the owner's large-font setting), each in its own folder (`font-16`, `font-32`).
const ROOT_FONTS = [16, 32];

test.beforeEach(() => {
  // Twelve pictures of a state, each with its settling: the runs on GitHub say the normal time.
  test.setTimeout(600_000);
});

type Heights = Record<string, { page: number; window: number; scrolls: boolean }>;

// The height of the page against the window, each window and root font. Every window is a context of its own (the
// kit's `capture` fixes the window it draws in, a `setViewportSize` after it would not hold); the scheme changes no height.
async function heightsOf(browser: Browser, json: string): Promise<Heights> {
  const heights: Heights = {};
  for (const rootFontPx of ROOT_FONTS) {
    for (const w of WINDOWS) {
      const context = await browser.newContext({
        viewport: { width: w.width, height: w.height },
        deviceScaleFactor: w.scale,
      });
      const page = await context.newPage();
      await page.addInitScript((text: string) => {
        Reflect.set(globalThis, '__skBenchRecording', JSON.parse(text));
      }, json);
      await page.goto('/dev/bench');
      // The bench draws after the load: wait for the first drawn text, then let the page settle at the new font.
      await page.waitForFunction(() => document.body.innerText.trim().length > 0, null, {
        timeout: 30_000,
      });
      await page.evaluate((px: number) => {
        document.documentElement.style.fontSize = `${String(px)}px`;
      }, rootFontPx);
      await page.waitForTimeout(1000);
      const size = await page.evaluate(() => ({
        page: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight),
        window: window.innerHeight,
      }));
      heights[`${String(w.width)}x${String(w.height)}@font-${String(rootFontPx)}`] = {
        ...size,
        scrolls: size.page > size.window,
      };
      await context.close();
    }
  }
  return heights;
}

for (const file of readdirSync(FOLDER).filter((f) => f.endsWith('.json'))) {
  const state = file.replace(/\.json$/, '');
  test(`the bench draws ${state} in three windows, two schemes`, async ({ browser }, info) => {
    const json = readFileSync(join(FOLDER, file), 'utf8');
    expect(() => parseRecording(JSON.parse(json))).not.toThrow();
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.addInitScript((text: string) => {
      Reflect.set(globalThis, '__skBenchRecording', JSON.parse(text));
    }, json);
    const open = async (p: Page) => {
      await p.goto('/dev/bench');
      await expect(p.locator('[data-sk-bench-error]')).toHaveCount(0);
    };
    const openEnd = async (p: Page) => {
      await open(p);
      // A one-pixel mark at the document's very foot (the page's own box, not the window's): scrolled to the top of the
      // window it stops the page at its end whatever is taller than the window, as a real reader does.
      await p.evaluate(() => {
        document.documentElement.style.position = 'relative';
        const end = document.createElement('i');
        end.dataset['skEnd'] = '';
        end.style.cssText = 'position:absolute;left:0;bottom:0;width:1px;height:1px';
        document.documentElement.append(end);
      });
    };
    // A scrolling page is also taken scrolled to its end (`<state>-end`), so that its last line is seen to be reachable
    // above the chat strip; the show stage does not scroll.
    const screens = state.startsWith('stage')
      ? [{ name: state, open }]
      : [
          { name: state, open },
          { name: `${state}-end`, open: openEnd, scrollTo: '[data-sk-end]' },
        ];
    for (const rootFontPx of ROOT_FONTS) {
      const taken = await capture(page, screens, {
        sizes: WINDOWS,
        schemes: ['light', 'dark'],
        rootFontPx,
        out: info.outputPath(state, `font-${String(rootFontPx)}`),
      });
      expect(taken).toHaveLength(WINDOWS.length * 2 * screens.length);
    }
    // Fits or scrolls (D214): written as `heights.json` beside the pictures.
    writeFileSync(
      info.outputPath(state, 'heights.json'),
      JSON.stringify(await heightsOf(browser, json), null, 2),
    );
    await context.close();
  });
}
