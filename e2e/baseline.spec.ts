/**
 * @file   e2e/baseline.spec.ts
 * @brief  The baseline pictures of every Cases screen, drawn from the checked-in recordings on the screen bench (kit K308, K319).
 *
 * Responsibility: one test for each recording in `e2e/recordings/` (`<state>.json`, a screen as the recorder wrote it: made-up
 *                 names, no secret, checked by the kit's `parseRecording`). The bench draws it (`/dev/bench`, the recording
 *                 handed to the page before it loads, nothing asked of the server) and the kit's `capture` takes it at the
 *                 owner's three windows (1280x630@1.5, 1279x663@1.5, 412x915@2.625), in the light and the dark scheme, at the root
 *                 font of 16 px: the kit's `capture` sets the root font to 16 px after a screen opened (`settle` in src/testing/capture.ts), so a 32 px picture cannot be taken with it (a kit finding; the
 *                 first run drew every 32 px picture byte for byte as its 16 px one). The pictures are kept in the test's output
 *                 folder, `<state>`. A test restarts alone: a state is one test. The run is the workflow `Baseline` (.github/workflows/baseline.yml), never this PC. A recording that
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

test.beforeEach(() => {
  // Six pictures of a state, each with its settling: the runs on GitHub say the normal time.
  test.setTimeout(300_000);
});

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
    const taken = await capture(
      page,
      [
        {
          name: state,
          open: async (p) => {
            await p.goto('/dev/bench');
            await expect(p.locator('[data-sk-bench-error]')).toHaveCount(0);
          },
        },
      ],
      { sizes: WINDOWS, schemes: ['light', 'dark'], out: info.outputPath(state) },
    );
    expect(taken).toHaveLength(WINDOWS.length * 2);
    await context.close();
  });
}
