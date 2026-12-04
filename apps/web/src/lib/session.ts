/**
 * @file   apps/web/src/lib/session.ts
 * @brief  The signed-in user as React state: read from api/me, changed by sign-in and out.
 *
 * Responsibility: one hook for the whole page; `undefined` while loading, `null` when nobody
 *                 is signed in (a guest watches, CONCEPT §2). `enter` takes the user a
 *                 standalone sign-in or registration answered with (../account/AccountEntry.tsx),
 *                 or a development sign-in (./devSignIn.ts, development builds only). A read that
 *                 fails (the server is restarting, the network blinks) is not "nobody": the page
 *                 stays loading and asks again until the server answers, so an organiser whose page
 *                 loaded during a restart gets the direction bar back without a reload.
 * Depends on:     react, @sc/contracts (types), ./base.js
 */
import type { Me } from '@sc/contracts';
import { useCallback, useEffect, useState } from 'react';

import { api, post } from './base.js';

// How long to wait before asking api/me again after a failed read.
export const RETRY_MS = 2000;

export interface Session {
  readonly me: Me | null | undefined;
  readonly enter: (me: Me) => void;
  readonly signOut: () => Promise<void>;
}

export function useSession(): Session {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    let timer: number | undefined;
    const read = (): void => {
      api<{ me: Me | null }>('/me').then(
        (answer) => {
          if (alive) setMe(answer.me);
        },
        () => {
          // Not an answer: ask again, never settle on "signed out" from a failed read.
          if (alive) timer = window.setTimeout(read, RETRY_MS);
        },
      );
    };
    read();
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, []);
  const signOut = useCallback(async () => {
    await post('/sign-out');
    setMe(null);
  }, []);
  return { me, enter: setMe, signOut };
}
