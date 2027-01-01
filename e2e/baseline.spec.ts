/**
 * @file   e2e/baseline.spec.ts
 * @brief  The baseline pictures of every Cases screen, drawn from the checked-in recordings on the screen bench (kit K308, K319).
 *
 * Responsibility: one test for each recording in `e2e/recordings/` (`<state>.json`, a screen as the recorder wrote it: made-up
 *                 names, no secret, checked by the kit's `parseRecording`). The bench draws it (`/dev/bench`, the recording
 *                 handed to the page before it loads, nothing asked of the server) and the kit's `capture` takes it at the
 *                 owner's three windows (1280x630@1.5, 1279x663@1.5, 412x915@2.625), in the light and the dark scheme, with the
 *                 root font at 16 px and at 32 px (the root font at 200 %, as ./headerSteps.spec.ts sets it). The pictures are
 *                 kept in the test's output folder, `<state>/16px` and `<state>/32px`. A test restarts alone: a state is one
 *                 test. The run is the workflow `Baseline` (.github/workflows/baseline.yml), never this PC. A recording that
 *                 cannot be drawn shows one line saying why (the page's `data-sk-bench-error`), which fails the test.
 * Depends on:     node:fs, node:path, @playwright/test, @seasonal/kit/testing
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { expect, test } from '@playwright/test';
import { capture, parseRecording } from '@seasonal/kit/testing';

// The repository root is the working folder of `pnpm e2e`.
const FOLDER = join(process.cwd(), 'e2e', 'recordings');
// The owner's three windows (D160).
const WINDOWS = [
  { width: 1280, height: 630, scale: 1.5 },
  { width: 1279, height: 663, scale: 1.5 },
  { width: 412, height: 915, scale: 2.625 },
];
const ROOT_FONTS = [
  { name: '16px', fontSize: '' },
  { name: '32px', fontSize: '200%' },
] as const;

test.beforeEach(() => {
  // Twelve pictures of a state, each with its settling: the first run on GitHub says the normal time.
  test.setTimeout(300_000);
});

for (const file of readdirSync(FOLDER).filter((f) => f.endsWith('.json'))) {
  const state = file.replace(/\.json$/, '');
  test(`the bench draws ${state} in three windows, two schemes, two root fonts`, async ({
    browser,
  }, info) => {
    const json = readFileSync(join(FOLDER, file), 'utf8');
    expect(() => parseRecording(JSON.parse(json))).not.toThrow();
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.addInitScript((text: string) => {
      Reflect.set(globalThis, '__skBenchRecording', JSON.parse(text));
    }, json);
    for (const { name, fontSize } of ROOT_FONTS) {
      const taken = await capture(
        page,
        [
          {
            name: state,
            open: async (p) => {
              await p.goto('/dev/bench');
              await expect(p.locator('[data-sk-bench-error]')).toHaveCount(0);
              await p.evaluate((size: string) => {
                document.documentElement.style.fontSize = size;
              }, fontSize);
            },
          },
        ],
        { sizes: WINDOWS, schemes: ['light', 'dark'], out: info.outputPath(state, name) },
      );
      expect(taken).toHaveLength(WINDOWS.length * 2);
    }
    await context.close();
  });
}
