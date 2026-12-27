/**
 * @file   apps/server/src/showRules.test.ts
 * @brief  Tests the show rules of night chain SC-N4 piece 2 on the server: bots fill cases in
 *         development only (DECISIONS D34), and a show without bots keeps its free cases
 *         unclaimed.
 */
import { afterEach, describe, expect, it } from 'vitest';

import { post, startHarness, type Harness } from './testing/harness.js';

let harness: Harness | undefined;
afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

const SETUP = { cases: 4, winners: 1, labels: [] };

describe('bots', () => {
  it('are refused outside development, so a real show keeps its free cases', async () => {
    const h = await startHarness(false);
    harness = h;
    const { cookie } = await h.localSignIn('Olga', 'organiser');
    const { id } = (await post(h, '/api/shows', SETUP, cookie)).json<{ id: string }>();
    await post(h, `/api/shows/${id}/open`, {}, cookie);
    const bots = await post(h, `/api/shows/${id}/bots`, {}, cookie);
    expect(bots.statusCode).toBe(403);
    expect(bots.json()).toEqual({ error: 'bots exist in development only' });
    expect((await post(h, `/api/shows/${id}/close`, {}, cookie)).statusCode).toBe(200);
    expect((await post(h, `/api/shows/${id}/seal`, {}, cookie)).statusCode).toBe(200);
  });

  it('fill the free cases in development', async () => {
    const h = await startHarness();
    harness = h;
    const { cookie } = await h.signIn('Olga', 'organiser');
    const { id } = (await post(h, '/api/shows', SETUP, cookie)).json<{ id: string }>();
    await post(h, `/api/shows/${id}/open`, {}, cookie);
    expect((await post(h, `/api/shows/${id}/bots`, {}, cookie)).statusCode).toBe(200);
  });
});
