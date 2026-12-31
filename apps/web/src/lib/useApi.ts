/**
 * @file   apps/web/src/lib/useApi.ts
 * @brief  Loads one thing from the server for a screen and keeps a failure as text to show.
 *
 * Responsibility: one way for every screen to read: `data` is null until the answer arrives (and
 *                 stays the last answer while a later read fails), `error` is the failure's
 *                 sentence (`sentenceOf`, the one `useAction` shows) or null, `reload` reads
 *                 again. `again` is a value whose change reads again (a signature of what the
 *                 screen follows). `missing` is what a 404 means for this path (a route a mode
 *                 does not have); without it a 404 is an error like any other (D210). A null path
 *                 reads nothing (a screen that may not ask).
 * Depends on:     @seasonal/kit, @seasonal/kit/react, react, ./base.js
 */
import { ApiError } from '@seasonal/kit';
import { sentenceOf } from '@seasonal/kit/react';
import { useCallback, useEffect, useState } from 'react';

import { api } from './base.js';

export interface Loaded<T> {
  readonly data: T | null;
  readonly setData: (data: T) => void;
  readonly error: string | null;
  readonly reload: () => void;
}

export function useApi<T>(path: string | null, again = '', missing?: T): Loaded<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reads, setReads] = useState(0);
  const reload = useCallback(() => {
    setReads((n) => n + 1);
  }, []);
  useEffect(() => {
    if (path === null) return;
    let current = true;
    setError(null);
    api<T>(path)
      .then((answer) => {
        if (current) setData(answer);
      })
      .catch((e: unknown) => {
        if (!current) return;
        if (missing !== undefined && e instanceof ApiError && e.status === 404) setData(missing);
        else setError(sentenceOf(e));
      });
    return () => {
      current = false;
    };
  }, [path, again, reads, missing]);
  return { data, setData, error, reload };
}
