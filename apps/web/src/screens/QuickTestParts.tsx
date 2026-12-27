/**
 * @file   apps/web/src/screens/QuickTestParts.tsx
 * @brief  The admin area's Quick Test: the seed field and the button, and the demo show's button,
 *         development builds only (D63; CONCEPT §9).
 *
 * Responsibility: a live show with bots in one click, from a seed (the same seed gives the same
 *                 bots and the same sealing): the seed field, the "Quick Test" button, and the
 *                 call to the server's development route. "Start demo show" has the server play
 *                 the demo show of the played match by itself (K171) and leads to its registration
 *                 board. Loaded on demand by ./Admin.tsx only
 *                 when Vite's DEV flag is set, so a production bundle contains neither the
 *                 button, nor its words, nor the route's path. The server refuses the route
 *                 outside development as well.
 * Depends on:     react, ../lib/base.js, ../lib/router.js, ./SetupForm.js (types),
 *                 ./fields.js
 */
import { useState } from 'react';

import { LONG_CALL_MS, post } from '../lib/base.js';
import { navigate } from '../lib/router.js';
import { TextField } from './fields.js';
import type { Setup } from './SetupForm.js';

/** The admin's way to run a call: busy state, refresh, then what follows. */
export type Act = (call: () => Promise<unknown>, then?: () => Promise<void> | void) => void;

export interface QuickTestProps {
  readonly busy: boolean;
  readonly setup: Setup;
  readonly act: Act;
}

export function QuickTestControls({ busy, setup, act }: QuickTestProps) {
  const [seed, setSeed] = useState('sc-n1-01');
  return (
    <>
      <TextField
        label="Quick Test seed"
        tip="The same seed gives the same bots and the same sealing"
        maxLength={64}
        required
        value={seed}
        onChange={setSeed}
      />
      <span className="admin-buttons">
        <button
          type="button"
          className="sk-btn sk-btn--primary"
          disabled={busy}
          title="Create, fill with bots, seal and start a show from the seed; you hold the direction"
          onClick={() => {
            act(
              // Seeds a whole show with its bots: longer than the kit's 10 s.
              () => post('/dev/quick-test', { ...setup, seed }, LONG_CALL_MS),
              () => {
                navigate('/show');
              },
            );
          }}
        >
          Quick Test
        </button>
        <button
          type="button"
          className="sk-btn"
          disabled={busy}
          title="Play the demo show by itself: 30 cases, long names, one case left for a player"
          onClick={() => {
            act(
              // Seeds the demo show with its bots: longer than the kit's 10 s.
              () => post('/dev/demo-show', {}, LONG_CALL_MS),
              () => {
                navigate('/');
              },
            );
          }}
        >
          Start demo show
        </button>
      </span>
    </>
  );
}
