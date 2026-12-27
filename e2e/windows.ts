/**
 * @file   e2e/windows.ts
 * @brief  The windows the game's size tests and the look-through use: the kit's check sizes plus the owner's.
 *
 * Responsibility: one list, `WINDOWS` (SC-N49, D137): the kit's own check sizes (`SWEEP_SIZES`: 1920x950,
 *                 1280x720, 1024x600, 390x844, 320x568) and the owner's PC (1920x1200); the owner's laptop and
 *                 screen at Windows 150 % (1280x630 and 1279x663 at devicePixelRatio 1.5) are in the list only
 *                 where `SK_WINDOWS_150=1` is set: the nightly sweep and a full sweep by hand. `setWindow`
 *                 puts a page in one, pixel ratio included, `setRootFont` sets the root font the kit's way; `viewOf` reads the kit's layout mark, so a test never
 *                 decides "phone" or "desktop" by a width of its own; `fitsOnDesktop` says whether the kit
 *                 promises a fit there (a desktop window from 1024x600 up, `data-sk-fit="fit"`). The 32 px root
 *                 font part of the kit's check runs in the sweep workflow (`sweep.yml`), once.
 *                 `placeAt` puts a page at a window and root font the way a size test needs (a pixel off the
 *                 height and back) and `settle` is the one wait after a change before a page is read.
 *                 `listFromEnv` and `windowsFromEnv` read the comma lists with which a local run narrows
 *                 itself (every spec names its own variable).
 * Depends on:     @playwright/test (types), @seasonal/kit/testing
 */
import type { Page } from '@playwright/test';
import { SWEEP_SIZES } from '@seasonal/kit/testing';

export interface GameWindow {
  readonly width: number;
  readonly height: number;
  // The device pixel ratio the window is seen at (Windows' display scale: 1.5 = 150 %).
  readonly scale: number;
  // The name a picture and a finding carry: "1280x720", or "1280x630@1.5" where the ratio is not 1.
  readonly name: string;
}

const named = (width: number, height: number, scale: number): GameWindow => ({
  width,
  height,
  scale,
  name: `${String(width)}x${String(height)}${scale === 1 ? '' : `@${String(scale)}`}`,
});

// The owner's two 150 % windows (D137, owner decision of 2026-12-10): they run only in the nightly sweep
// (`.github/workflows/browsers.yml`, job `windows-150`) and in the one full sweep at the end of a large rebuild or
// an adoption, never on a push or a pull request. The kit's fit proof covers the sizes between them.
const WINDOWS_150: readonly GameWindow[] = [named(1280, 630, 1.5), named(1279, 663, 1.5)];

/** The owner's three windows (D160): the small and the larger test of the working routine. */
export const OWNER_WINDOWS: readonly GameWindow[] = [...WINDOWS_150, named(390, 844, 1)];

/** The windows of a run: the kit's check sizes and 1920x1200; `SK_WINDOWS_150=1` adds the two 150 % windows,
 * `SK_WINDOWS_COMPARE=1` the same two sizes at a ratio of 1. */
export const WINDOWS: readonly GameWindow[] = [
  ...SWEEP_SIZES.map((s) => named(s.width, s.height, 1)),
  named(1920, 1200, 1),
  ...(process.env['SK_WINDOWS_150'] === '1' ? WINDOWS_150 : []),
  // `SK_WINDOWS_COMPARE=1`: the two sk-compare sizes at a ratio of 1, for a check that leaves the 150 % windows out (SC-N54).
  ...(process.env['SK_WINDOWS_COMPARE'] === '1' ? [named(1280, 630, 1), named(1279, 663, 1)] : []),
];

/** The words of the comma list in the environment variable `name` (unset or empty: none). */
export const listFromEnv = (name: string): string[] =>
  (process.env[name] ?? '').split(',').filter((v) => v !== '');

/** The windows of `from` that the comma list in `name` names (by `GameWindow.name`); unset: all of them. */
export function windowsFromEnv(name: string, from: readonly GameWindow[] = WINDOWS): GameWindow[] {
  const only = listFromEnv(name);
  return from.filter((w) => only.length === 0 || only.includes(w.name));
}

/** Puts the page in the window, at its pixel ratio (Chromium's own emulation; a ratio of 1 resets it). */
export async function setWindow(
  page: Page,
  w: Pick<GameWindow, 'width' | 'height' | 'scale'>,
): Promise<void> {
  await page.setViewportSize({ width: w.width, height: w.height });
  // The session stays attached: detaching it drops the override and the page falls back to the browser's own
  // window (1280x720) while Playwright still reports the size it was given.
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setDeviceMetricsOverride', {
    width: w.width,
    height: w.height,
    deviceScaleFactor: w.scale,
    mobile: false,
  });
}

/**
 * The root font in px (`null`: the default again), said the way the kit's own sweep says it: the style on <html> and the
 * `sk-root-font` event with the size now in force, which the page's size logic listens for (SC-N53).
 */
export async function setRootFont(page: Page, px: number | null): Promise<void> {
  await page.evaluate((size) => {
    const html = document.documentElement;
    html.style.fontSize = size === null ? '' : `${String(size)}px`;
    const now = parseFloat(getComputedStyle(html).fontSize);
    document.dispatchEvent(new CustomEvent('sk-root-font', { detail: { fontSize: now } }));
  }, px);
}

/** What a page is given after a window or font change before it is read: the kit fits, the planner measures, the plates settle. */
export const SETTLE_MS = 1200;

export const settle = (page: Page): Promise<void> => page.waitForTimeout(SETTLE_MS);

/**
 * The window and the root font, said the way the kit's own sweep says it, and a pixel off the height and back, so
 * the page's size logic measures again; then `settle`.
 */
export async function placeAt(
  page: Page,
  w: Pick<GameWindow, 'width' | 'height' | 'scale'>,
  font: number,
): Promise<void> {
  await setWindow(page, w);
  await setRootFont(page, font);
  await page.setViewportSize({ width: w.width, height: w.height - 1 });
  await setWindow(page, w);
  await settle(page);
}

/** The kit's layout now, from its mark on <html> (`data-sk-view`), `null` before the kit has marked it. */
export function viewOf(page: Page): Promise<'desktop' | 'phone' | null> {
  return page.evaluate(() => {
    const view = document.documentElement.dataset['skView'];
    return view === 'desktop' || view === 'phone' ? view : null;
  });
}

/** Whether the kit promises a fit in this window: a desktop window from 1024x600 up at the default font. */
export const fitsOnDesktop = (w: Pick<GameWindow, 'width' | 'height'>): boolean =>
  w.width >= 1024 && w.height >= 600;
