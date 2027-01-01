/**
 * @file   apps/web/src/lib/base.ts
 * @brief  The client's base path (`/` locally, `/games/cases/` inside the website) and the
 *         calls to the server under it.
 *
 * Responsibility: one place that turns an app path into a URL under the base path, so nothing
 *                 hard-codes `/api` or `/socket.io` at the root (GAME-INTEGRATION §1). The base
 *                 comes from Vite's `base` (apps/web/vite.config.ts, SC_MODE). `api` is the
 *                 kit's client under `<base>api`; a refusal is its `ApiError`, whose sentence
 *                 the kit's `useAction` and `sentenceOf` read. Its `fetch` is the page's own, which remembers what a
 *                 screen read for the screen recorder and, in the bench, answers from a recording (./recordedApi.ts).
 * Depends on:     @seasonal/kit, ./recordedApi.js, vite (import.meta.env.BASE_URL)
 */
import { createApiClient } from '@seasonal/kit';

import { recordedFetch } from './recordedApi.js';

// Always ends with "/".
export const BASE = import.meta.env.BASE_URL;

// The base is named: a page's own folder is not the client's on a nested route.
export const api = createApiClient({
  basePath: BASE,
  prefix: 'api',
  fetch: recordedFetch(`${BASE}api`),
});

/**
 * What the few calls that take long by design wait for: the kit's client ends every call after 10 s (`NO_ANSWER`).
 * They are the data export (every row of an account) and the Quick Test's seeding of a whole show (kit adoption, v0.68.0).
 */
export const LONG_CALL_MS = 60_000;

/** A POST with a JSON body (`{}` without one, as the server's routes expect); `timeoutMs` where the call is a long one. */
export const post = <T>(path: string, body: unknown = {}, timeoutMs?: number): Promise<T> =>
  api<T>(path, { method: 'POST', body, ...(timeoutMs === undefined ? {} : { timeoutMs }) });

/** An app page ("/show") under the base path. */
export function pagePath(path: string): string {
  return `${BASE}${path.replace(/^\//, '')}`;
}

/** The app page of the current location, without the base path ("/show"). */
export function appPathOf(pathname: string): string {
  return pathname.startsWith(BASE) ? `/${pathname.slice(BASE.length)}` : pathname;
}

// socket.io's path under the base path, as the server serves it (apps/server/src/app.ts).
export const SOCKET_PATH = `${BASE}socket.io`;
