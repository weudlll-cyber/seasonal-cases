/**
 * @file   apps/web/src/lib/recordedApi.test.ts
 * @brief  The client's `fetch` in the bench: answers from the recording, asks nothing, changes nothing.
 *
 * Responsibility: a GET is answered from the served answers by its path under the prefix, a path the recording does not hold is a
 *                 404, anything but a GET is refused, and the page's own `fetch` is never called once the bench serves.
 * Depends on:     vitest, ./recordedApi.js
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

import { recordedFetch, serve } from './recordedApi.js';

const PREFIX = '/api';

describe('the bench serves a recording', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('answers a GET from the recording and never asks the network', async () => {
    const network = vi.fn();
    vi.stubGlobal('fetch', network);
    serve({ '/chronicle': [{ id: 'x' }] });
    const response = await recordedFetch(PREFIX)('/api/chronicle');
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([{ id: 'x' }]);
    expect(network).not.toHaveBeenCalled();
  });

  it('answers a path the recording does not hold with a 404', async () => {
    serve({});
    const response = await recordedFetch(PREFIX)('/api/settings');
    expect(response.status).toBe(404);
  });

  it('refuses anything but a GET', async () => {
    serve({ '/shows': [] });
    const response = await recordedFetch(PREFIX)('/api/shows', { method: 'POST' });
    expect(response.status).toBe(405);
    expect(await response.json()).toEqual({ error: 'The screen bench sends nothing.' });
  });
});
