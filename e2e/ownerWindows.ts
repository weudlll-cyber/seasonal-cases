/**
 * @file   e2e/ownerWindows.ts
 * @brief  The owner's windows and the shape of a window the tests use (SC-N49, D137, D160).
 *
 * Responsibility: `GameWindow` (width, height, device pixel ratio, and the name a picture and a finding carry:
 *                 "1280x720", or "1280x630@1.5" where the ratio is not 1), `named` makes one, `WINDOWS_150` is the
 *                 owner's two laptop windows at Windows' 150 % (they run only in the nightly sweep,
 *                 `.github/workflows/browsers.yml` job `windows-150`, and in the one full sweep at the end of a large
 *                 rebuild or an adoption, never on a push or a pull request; the kit's fit proof covers the sizes
 *                 between them), `OWNER_WINDOWS` all three of the owner's windows, the small and the larger test of
 *                 the working routine (D160). No imports, so the review-pictures command
 *                 (`tools/reviewPicturesArgs.ts`) reads the names without Playwright.
 * Depends on:     nothing
 */
export interface GameWindow {
  readonly width: number;
  readonly height: number;
  // The device pixel ratio the window is seen at (Windows' display scale: 1.5 = 150 %).
  readonly scale: number;
  // The name a picture and a finding carry: "1280x720", or "1280x630@1.5" where the ratio is not 1.
  readonly name: string;
}

export const named = (width: number, height: number, scale: number): GameWindow => ({
  width,
  height,
  scale,
  name: `${String(width)}x${String(height)}${scale === 1 ? '' : `@${String(scale)}`}`,
});

export const WINDOWS_150: readonly GameWindow[] = [named(1280, 630, 1.5), named(1279, 663, 1.5)];

/** The owner's three windows (D160): the small and the larger test of the working routine. */
export const OWNER_WINDOWS: readonly GameWindow[] = [...WINDOWS_150, named(390, 844, 1)];
