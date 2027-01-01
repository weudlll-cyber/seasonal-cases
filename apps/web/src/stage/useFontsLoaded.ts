/**
 * @file   apps/web/src/stage/useFontsLoaded.ts
 * @brief  A number that changes each time the page's web fonts finish loading.
 *
 * Responsibility: the stage's plan reads the text sizes of the front case's parts (./frontGhost.ts); a plan made
 *                 while a font is still loading read the fallback font's sizes and nothing made it again, so the
 *                 number goes into the plan's dependencies and the plan is made again with the real font. It is
 *                 driven by the browser's `loadingdone` event (no timer); a page without `document.fonts` (a
 *                 test's DOM) keeps 0.
 * Depends on:     react
 */
import { useEffect, useState } from 'react';

export function useFontsLoaded(): number {
  const [done, setDone] = useState(0);
  useEffect(() => {
    const fonts = typeof document === 'undefined' ? undefined : document.fonts;
    if (fonts === undefined) return undefined;
    const again = (): void => {
      setDone((n) => n + 1);
    };
    fonts.addEventListener('loadingdone', again);
    void fonts.ready.then(again);
    return () => {
      fonts.removeEventListener('loadingdone', again);
    };
  }, []);
  return done;
}
