/**
 * @file   e2e/windows.ts
 * @brief  The windows the game's size tests and the look-through use: the kit's check sizes plus the owner's.
 *
 * Responsibility: one list, `WINDOWS` (SC-N49, D137): the kit's own check sizes (`SWEEP_SIZES`: 1920x950,
 *                 1280x720, 1024x600, 390x844, 320x568), the owner's laptop and screen at Windows 150 %
 *                 (1280x630 and 1279x663 at devicePixelRatio 1.5) and the owner's PC (1920x1200). `setWindow`
 *                 puts a page in one, pixel ratio included; `viewOf` reads the kit's layout mark, so a test never
 *                 decides "phone" or "desktop" by a width of its own; `fitsOnDesktop` says whether the kit
 *                 promises a fit there (a desktop window from 1024x600 up, `data-sk-fit="fit"`). The 32 px root
 *                 font part of the kit's check runs in the sweep workflow (`sweep.yml`), once.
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

export const WINDOWS: readonly GameWindow[] = [
  ...SWEEP_SIZES.map((s) => named(s.width, s.height, 1)),
  named(1280, 630, 1.5),
  named(1279, 663, 1.5),
  named(1920, 1200, 1),
];

/** Puts the page in the window, at its pixel ratio (Chromium's own emulation; a ratio of 1 resets it). */
export async function setWindow(
  page: Page,
  w: Pick<GameWindow, 'width' | 'height' | 'scale'>,
): Promise<void> {
  await page.setViewportSize({ width: w.width, height: w.height });
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setDeviceMetricsOverride', {
    width: w.width,
    height: w.height,
    deviceScaleFactor: w.scale,
    mobile: false,
  });
  await session.detach();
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
