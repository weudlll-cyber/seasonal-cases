/**
 * @file   e2e/benchProof.ts
 * @brief  The screen bench's proof, shared by the specs that hold it: a live screen and the bench's drawing of its recording
 *         are the same picture, byte for byte (kit K308, K319).
 *
 * Responsibility: `WINDOWS` are the three windows of the proof (`LAPTOP`, the owner's laptop at 150 %, `PHONE`, D160, and `SMALL`); a
 *                 `ProofAt.leftOut` names the windows left out of one state's proof (BACKLOG 180). `recordingOf`
 *                 reads a screen as the recorder does (`window.__game`, ./screenRecorder.ts) and checks the kit would accept
 *                 it as a recording (`parseRecording`: no secret, no address, no long token). `expectSamePicture` opens the live
 *                 screen, records it, hands the recording to a second page of the same context before that page loads
 *                 (`/dev/bench`, `globalThis.__skBenchRecording`) and compares the kit's `capture` pictures of both. The
 *                 pictures and the recording are kept in the test's output folder (`<state>/live`, `<state>/bench`,
 *                 `<state>/recording.json`). The real names of a recording are not replaced here (the recorder does that in a
 *                 played match, a text substitution); the rest of what the recorder writes is what is drawn.
 * Depends on:     node:fs, node:path, @playwright/test, @seasonal/kit/testing
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { expect, type BrowserContext, type Page } from '@playwright/test';
import { capture, parseRecording, RECORDING_VERSION } from '@seasonal/kit/testing';

// The owner's laptop window at 150 %, a phone (D160) and the small phone window of HOW-TO-CHECK (390x844, scale 1).
export const LAPTOP = { width: 1280, height: 630, scale: 1.5 };
export const PHONE = { width: 412, height: 915, scale: 2.625 };
export const SMALL = { width: 390, height: 844, scale: 1 };
const WINDOWS = [LAPTOP, PHONE, SMALL];

/** What the page offers its recorder for `screen` now (apps/web/src/lib/gameRead.ts), as a recording of it. */
async function recordingOf(page: Page, screen: string): Promise<unknown> {
  const readNow = (): Promise<string> =>
    page.evaluate(
      (name) =>
        JSON.stringify(
          (globalThis as { __game?: { read(s: string): unknown } }).__game?.read(name) ?? null,
        ),
      screen,
    );
  // A screen is offered once everything it reads has arrived, and offered again with each later read: the recording is
  // taken when it is offered and reads the same twice in a row (no timer: the polls are the test's own).
  let before = '';
  await expect
    .poll(
      async () => {
        const now = await readNow();
        const settled = now !== 'null' && now === before;
        before = now;
        return settled;
      },
      { message: `the page offers no settled "${screen}"` },
    )
    .toBe(true);
  const read = JSON.parse(await readNow()) as object | null;
  expect(read, `the page offers no "${screen}"`).toBeTruthy();
  const recording = { version: RECORDING_VERSION, screen, ...(read as object) };
  // The kit's own check of what a recorder may write: a secret, an address or a long token is refused by its path.
  expect(() => parseRecording(JSON.parse(JSON.stringify(recording)))).not.toThrow();
  return recording;
}

/** The part of a page element the sampler reads. */
interface Box {
  readonly children: { readonly length: number };
  readonly className: unknown;
  getBoundingClientRect(): { top: number; height: number; width: number };
}

/**
 * What the kit calls a page that does not come to rest, as evidence: each page's boxes per animation frame at the laptop window
 * (the distinct lines, in order), kept as `<state>/unrest.json`, so the cause can be read from the artifact.
 */
async function unrest(
  bench: Page,
  live: Page,
  info: { outputPath: (...parts: string[]) => string },
  state: string,
): Promise<void> {
  const sample = (page: Page): Promise<string[]> =>
    page.evaluate(() => {
      // This folder's types have no DOM: the page's `document` is read through the shape used here.
      const doc = (globalThis as unknown as { document: { querySelectorAll(s: string): Box[] } })
        .document;
      const hasChildren = (e: Box): boolean => e.children.length > 0;
      const describe = (e: Box): string => {
        const r = e.getBoundingClientRect();
        return `${String(e.className).slice(0, 30)}:${r.top.toFixed(1)},${r.height.toFixed(1)},${r.width.toFixed(1)}`;
      };
      return new Promise<string[]>((resolve) => {
        const seen: string[] = [];
        let n = 0;
        const tick = (): void => {
          const line = [...doc.querySelectorAll('.shell *')]
            .filter(hasChildren)
            .slice(0, 400)
            .map(describe)
            .join('|');
          if (seen[seen.length - 1] !== line) seen.push(line);
          n += 1;
          if (n < 240) requestAnimationFrame(tick);
          else resolve(seen);
        };
        requestAnimationFrame(tick);
      });
    });
  const [first] = WINDOWS;
  for (const [name, page] of [
    ['bench', bench],
    ['live', live],
  ] as const) {
    await page.setViewportSize({ width: first?.width ?? 1280, height: first?.height ?? 630 });
    const lines = await sample(page);
    const changed = lines.slice(1).map((line, at) => {
      const before = (lines[at] ?? '').split('|');
      return line
        .split('|')
        .filter((box, i) => box !== before[i])
        .slice(0, 6);
    });
    writeFileSync(
      info.outputPath(state, `unrest-${name}.json`),
      JSON.stringify({ distinctFrames: lines.length, changed: changed.slice(0, 12) }, null, 2),
    );
  }
}

/** Where a screen is, what shows it is there, and what the picture's files are called. */
export interface ProofAt {
  readonly screen: string;
  readonly state: string;
  readonly path: string;
  readonly ready: string;
  /** The windows whose proof is left out (BACKLOG 180): not drawn, and named in the run's annotations. */
  readonly leftOut?: readonly (typeof LAPTOP | typeof PHONE | typeof SMALL)[];
}

/**
 * The live screen's picture and the bench's, in each window not left out: the same bytes, both taken by the kit's `capture`
 * (stills, no motion).
 */
export async function expectSamePicture(
  context: BrowserContext,
  at: ProofAt,
  info: {
    outputPath: (...parts: string[]) => string;
    annotations: { type: string; description?: string }[];
  },
): Promise<void> {
  const { screen, state, path, ready } = at;
  const windows = WINDOWS.filter((w) => !at.leftOut?.includes(w));
  for (const w of at.leftOut ?? [])
    info.annotations.push({
      type: 'left out',
      description: `${state} at ${String(w.width)}x${String(w.height)}@${String(w.scale)}: BACKLOG 180`,
    });
  // Every window left out: nothing is drawn, the annotations say so.
  if (windows.length === 0) return;
  const options = { sizes: windows, schemes: ['light'] as const };
  const live = await context.newPage();
  const open = async (page: Page): Promise<void> => {
    await page.goto(path);
    await expect(page.locator(ready).first()).toBeVisible();
  };
  await open(live);
  const recording = await recordingOf(live, screen);
  mkdirSync(info.outputPath(state), { recursive: true });
  writeFileSync(info.outputPath(state, 'recording.json'), JSON.stringify(recording, null, 2));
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
  if ([...seen, ...drawn].some((e) => e.notComparable !== undefined))
    await unrest(bench, live, info, state);
  expect(seen).toHaveLength(windows.length);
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
