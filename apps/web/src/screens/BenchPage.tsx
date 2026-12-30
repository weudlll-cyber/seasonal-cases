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
 * Depends on:     react, @seasonal/kit/testing (types), @sc/contracts, ../lib/devSignIn.js, ../lib/mode.js (types),
 *                 ../shell/Shell.js, ./benchScreens.js
 */
import type { Recording } from '@seasonal/kit/testing';
import { MeSchema, type Me } from '@sc/contracts';
import type { ReactElement } from 'react';

import { devSignInOf } from '../lib/devSignIn.js';
import type { ServerMode } from '../lib/mode.js';
import { Shell } from '../shell/Shell.js';
import { BENCH_MOUNTS } from './benchScreens.js';

// The frame has what the live page's has: the dock frames the website's shared call only where a page listens for it, and the
// header offers the development sign-in (nothing is signed in from here).
const NOTHING = (): void => undefined;
const ROUTES = { stage: 'stage', result: 'results' } as const;

/** The frame a recording was taken in: the viewer and the mode, with the privacy contact left out (no screen here shows it). */
function frameOf(recording: Recording): { me: Me | null; mode: ServerMode } {
  const shell = recording.state['shell'] as
    { me?: unknown; mode?: Partial<ServerMode> } | undefined;
  const mode = shell?.mode;
  return {
    me: shell?.me === null || shell?.me === undefined ? null : MeSchema.parse(shell.me),
    mode: {
      mode: mode?.mode === 'website' ? 'website' : 'local',
      dev: mode?.dev === true,
      chatOrigin: mode?.chatOrigin ?? null,
      privacyContact: '',
    },
  };
}

function drawn(): ReactElement {
  try {
    const recording = Reflect.get(globalThis, '__skBenchRecording') as Recording | undefined;
    if (recording === undefined) throw new Error('no recording was handed to the page');
    const mount = BENCH_MOUNTS[recording.screen];
    const route = ROUTES[recording.screen as keyof typeof ROUTES];
    if (mount === undefined) throw new Error(`no bench screen named "${recording.screen}"`);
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

export function BenchPage(): ReactElement {
  return drawn();
}
