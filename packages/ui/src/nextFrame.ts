/**
 * @file   packages/ui/src/nextFrame.ts
 * @brief  Runs a piece of work on the next frame, once however often it is asked before then.
 *
 * Responsibility: what a ResizeObserver's callback asks for when the work itself changes sizes others observe:
 *                 done inside the callback the browser reports a "ResizeObserver loop" (the app's stage/useArenaLayout.ts).
 * Depends on:     the browser's `requestAnimationFrame`.
 */
export interface NextFrame {
  readonly ask: () => void;
  readonly cancel: () => void;
}

export function onNextFrame(run: () => void): NextFrame {
  let frame = 0;
  return {
    ask: () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(run);
    },
    cancel: () => {
      cancelAnimationFrame(frame);
    },
  };
}
