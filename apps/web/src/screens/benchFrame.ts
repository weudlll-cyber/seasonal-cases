/**
 * @file   apps/web/src/screens/benchFrame.ts
 * @brief  The frame a recording was taken in: the viewer and the mode, as the bench's page and its screens read them.
 *
 * Responsibility: the recorder adds the page's frame (../shell/Shell.tsx) to every screen's state as `shell`
 *                 (../lib/gameRead.ts); `frameOf` reads the viewer and the mode from it, with the privacy contact left out (a
 *                 screen that shows it, the privacy page, records it in its own props). The contracts' schema checks the
 *                 viewer, so a recording of another shape shows one line saying why and never a half-drawn page.
 * Depends on:     @seasonal/kit/testing (types), @sc/contracts, ../lib/mode.js (types)
 */
import type { Recording } from '@seasonal/kit/testing';
import { MeSchema, type Me } from '@sc/contracts';

import type { ServerMode } from '../lib/mode.js';

/** The viewer and the mode a recording was taken with. */
export function frameOf(recording: Recording): { me: Me | null; mode: ServerMode } {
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
