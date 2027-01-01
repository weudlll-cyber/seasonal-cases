/**
 * @file   apps/web/src/screens/BenchPage.tsx
 * @brief  The screen bench's page (`/dev/bench`): draws one screen from a recording a played match wrote (K308, K319).
 *
 * Responsibility: reads the recording a spec set as `globalThis.__skBenchRecording` before the page loaded (no request,
 *                 no storage), draws the screen it names with the mount Cases exports for it (./benchScreens.tsx) inside the
 *                 same frame a live page has (../shell/Shell.tsx), with the viewer and the mode the recording holds, so a
 *                 picture of it is a picture of the live screen. A recording that cannot be drawn shows one line saying
 *                 why, never a blank page. A development build only (../App.tsx): a production bundle has neither the
 *                 page nor its path.
 *                 A screen that reads the server is answered from the recording's `answers` (../lib/recordedApi.ts): the bench
 *                 asks nothing.
 * Depends on:     react, @seasonal/kit/testing (types), ../lib/devSignIn.js, ../lib/recordedApi.js, ../lib/router.js (types),
 *                 ../shell/Shell.js, ../stage/useFontsLoaded.js, ./benchFrame.js, ./benchScreens.js
 */
import type { Recording } from '@seasonal/kit/testing';
import type { ReactElement } from 'react';

import { devSignInOf } from '../lib/devSignIn.js';
import { serve } from '../lib/recordedApi.js';
import type { Route } from '../lib/router.js';
import { Shell } from '../shell/Shell.js';
import { useFontsLoaded } from '../stage/useFontsLoaded.js';
import { frameOf } from './benchFrame.js';
import { BENCH_MOUNTS } from './benchScreens.js';

// The frame has what the live page's has: the dock frames the website's shared call only where a page listens for it, and the
// header offers the development sign-in (nothing is signed in from here).
const NOTHING = (): void => undefined;
// The route each screen's frame carries (`data-screen`): the screen's own name where the route has the same.
const ROUTES: Readonly<Record<string, Route['name']>> = {
  start: 'start',
  stage: 'stage',
  result: 'results',
  admin: 'admin',
  matches: 'matches',
  account: 'account',
  privacy: 'privacy',
  chronicle: 'chronicle',
  reset: 'reset',
  confirm: 'confirm',
};

function drawn(): ReactElement {
  try {
    const recording = Reflect.get(globalThis, '__skBenchRecording') as Recording | undefined;
    if (recording === undefined) throw new Error('no recording was handed to the page');
    const mount = BENCH_MOUNTS[recording.screen];
    if (mount === undefined) throw new Error(`no bench screen named "${recording.screen}"`);
    const route = ROUTES[recording.screen];
    if (route === undefined) throw new Error(`no route for the bench screen "${recording.screen}"`);
    // A screen that reads the server is answered from the recording (what the screen read, by path), nothing is asked.
    serve((recording.props['answers'] ?? {}) as Record<string, unknown>);
    const { me, mode } = frameOf(recording);
    return (
      <Shell
        route={route}
        me={me}
        mode={mode}
        onSignOut={() => Promise.resolve()}
        onDevSignIn={devSignInOf(NOTHING)}
        onSharedCall={NOTHING}
      >
        {mount(recording)}
      </Shell>
    );
  } catch (error) {
    return <p data-sk-bench-error>{error instanceof Error ? error.message : String(error)}</p>;
  }
}

export function BenchPage(): ReactElement | null {
  // The live page mounts a screen after a round trip to the server, with the web fonts loaded; the bench has the recording
  // at once. The screen is mounted when the fonts are in (the browser's own event, no timer), so that what the kit fits and
  // what the screen measures are measured with the fonts they are drawn with, as on a live page.
  const fonts = useFontsLoaded();
  return fonts === 0 ? null : drawn();
}
