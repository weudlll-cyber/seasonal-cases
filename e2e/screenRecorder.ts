/**
 * @file   e2e/screenRecorder.ts
 * @brief  The registration that lets the played match record Cases's screens (kit K308, K319).
 *
 * Responsibility: `SCREENS` is what `playMatch` gets as `screens`: for each screen the bench can draw, a reader that asks
 *                 the page (`window.__game`, apps/web/src/lib/gameRead.ts) for the screen's props and state (`undefined`
 *                 where the screen is not shown now), and `names`, the real names on the page, which the recorder
 *                 replaces with "Player 1", "Player 2". The names in a demo match are made up (apps/server/src/demoShow.ts).
 *                 The screens are drawn again by `/dev/bench` (apps/web/src/screens/BenchPage.tsx).
 * Depends on:     @seasonal/kit/testing (types)
 */
import type { RecordedScreen, ScreenReader, ScreenRecorder } from '@seasonal/kit/testing';

/** What the page offers its recorder (apps/web/src/lib/gameRead.ts). */
interface Offer {
  read(screen: string): RecordedScreen | undefined;
  names(): string[];
}

const reader =
  (screen: string): ScreenReader =>
  (page) =>
    page.evaluate((name) => (globalThis as { __game?: Offer }).__game?.read(name), screen);

export const SCREENS: ScreenRecorder = {
  screens: { stage: reader('stage'), result: reader('result') },
  names: (page) => page.evaluate(() => (globalThis as { __game?: Offer }).__game?.names() ?? []),
};
