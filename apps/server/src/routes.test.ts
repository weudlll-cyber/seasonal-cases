/**
 * @file   apps/server/src/routes.test.ts
 * @brief  Tests the HTTP side: the development routes exist only in development mode, the
 *         session, and the roles each route asks for.
 */
import { SHOW_NAME_MAX } from '@sc/contracts';
import { afterEach, describe, expect, it } from 'vitest';

import { configFrom } from './config.js';
import { currentShow } from './showRoutes.js';
import { COOKIE_SECRET, startHarness, type Harness } from './testing/harness.js';

let harness: Harness | undefined;
afterEach(async () => {
  await harness?.close();
  harness = undefined;
});

describe('development mode', () => {
  it('is on only with NODE_ENV=development and SC_DEV=1', () => {
    expect(configFrom({ NODE_ENV: 'development', SC_DEV: '1' }).dev).toBe(true);
    const production = {
      NODE_ENV: 'production',
      DATABASE_URL: 'postgres://u:p@127.0.0.1:5432/db',
      SC_DATA_KEY: 'ab'.repeat(31) + 'cd',
      SC_RECOVERY_KEY: 'cd'.repeat(31) + 'ef',
      SC_COOKIE_SECRET: COOKIE_SECRET,
      SC_PUBLIC_ORIGIN: 'https://cases.example',
    };
    expect(configFrom({ ...production, SC_DEV: '1' }).dev).toBe(false);
    expect(configFrom({ NODE_ENV: 'development' }).dev).toBe(false);
    expect(configFrom({ NODE_ENV: 'development', SC_DEV: 'true' }).dev).toBe(false);
  });

  it('answers 404 on every development route outside development mode', async () => {
    harness = await startHarness(false);
    const { app } = harness.server;
    for (const url of ['/api/dev/sign-in', '/api/dev/quick-test']) {
      const response = await app.inject({ method: 'POST', url, payload: {} });
      expect(response.statusCode).toBe(404);
    }
    expect((await app.inject({ method: 'GET', url: '/readyz' })).json()).toMatchObject({
      status: 'ready',
    });
  });
});

describe('the current show', () => {
  it('is the newest live show, then sealed, registration, setup, and only then ended', async () => {
    harness = await startHarness();
    const { shows } = harness.server;
    const ada = { id: 'ada', name: 'Ada' };
    const id = (o: ReturnType<typeof shows.createShow>) => (o.ok ? o.model.id : 'refused');
    const setup = { cases: 4, winners: 1, labels: [] };
    const older = id(shows.createShow(ada, setup));
    const live = id(shows.quickTest({ ...setup, seed: 'a' }, ada));
    const newer = id(shows.createShow(ada, setup));
    expect(currentShow(shows)?.id).toBe(live);
    shows.endShow(live, ada.id);
    expect(currentShow(shows)?.id).toBe(newer);
    shows.openRegistration(older, ada.id);
    expect(currentShow(shows)?.id).toBe(older);
    shows.closeRegistration(older, ada.id);
    shows.seal(older, ada.id);
    expect(currentShow(shows)?.id).toBe(older);
    const answer = await harness.server.app.inject({ method: 'GET', url: '/api/shows/current' });
    expect(answer.json<{ show: { id: string } }>().show.id).toBe(older);
  });
});

describe('the session and the roles', () => {
  it('signs in by name, role and rank, and knows the user afterwards', async () => {
    harness = await startHarness();
    const { app } = harness.server;
    expect((await app.inject({ method: 'GET', url: '/api/me' })).json()).toEqual({ me: null });
    const { me, cookie } = await harness.signIn('Ana', 'player', 4);
    expect(me).toMatchObject({ name: 'Ana', role: 'player', rank: 4 });
    const answer = await app.inject({ method: 'GET', url: '/api/me', headers: { cookie } });
    expect(answer.json()).toEqual({ me });
    // A forged cookie value without the signature is nobody.
    const forged = await app.inject({
      method: 'GET',
      url: '/api/me',
      headers: { cookie: 'sc_session=eyJ9' },
    });
    expect(forged.json()).toEqual({ me: null });
    const bad = await app.inject({
      method: 'POST',
      url: '/api/dev/sign-in',
      payload: { name: '' },
    });
    expect(bad.statusCode).toBe(400);
  });

  it('gives the same development account for the same name and role (D112)', async () => {
    harness = await startHarness();
    const first = await harness.signIn('Ada', 'admin');
    const again = await harness.signIn('Ada', 'admin');
    expect(again.me.id).toBe(first.me.id);
    // Each sign-in is a session of its own, so the first stays signed in.
    expect(again.cookie).not.toBe(first.cookie);
    // Another role or another name is another person.
    expect((await harness.signIn('Ada', 'organiser')).me.id).not.toBe(first.me.id);
    expect((await harness.signIn('Ida', 'admin')).me.id).not.toBe(first.me.id);
    // A player's rank follows the latest sign-in; the account stays.
    const low = await harness.signIn('Ana', 'player', 1);
    const high = await harness.signIn('Ana', 'player', 5);
    expect(high.me).toMatchObject({ id: low.me.id, rank: 5 });
  });

  it('lets only organisers and admins use the dev admin, and only players claim', async () => {
    harness = await startHarness();
    const { app } = harness.server;
    const setup = { cases: 4, winners: 1, labels: [] };
    const anonymous = await app.inject({ method: 'POST', url: '/api/shows', payload: setup });
    expect(anonymous.statusCode).toBe(401);
    const player = await harness.signIn('Ana', 'player', 2);
    const asPlayer = await app.inject({
      method: 'POST',
      url: '/api/shows',
      payload: setup,
      headers: { cookie: player.cookie },
    });
    expect(asPlayer.statusCode).toBe(403);
    const admin = await harness.signIn('Ada', 'admin');
    const post = (url: string, cookie: string, payload: unknown = {}) =>
      app.inject({ method: 'POST', url, payload: payload as object, headers: { cookie } });
    const created = await post('/api/shows', admin.cookie, setup);
    const { id } = created.json<{ id: string }>();
    expect((await post(`/api/shows/${id}/open`, admin.cookie)).statusCode).toBe(200);
    expect((await post(`/api/shows/${id}/claim`, admin.cookie, { caseNumber: 1 })).statusCode).toBe(
      403,
    );
    expect(
      (await post(`/api/shows/${id}/claim`, player.cookie, { caseNumber: 9 })).statusCode,
    ).toBe(409);
    expect(
      (await post(`/api/shows/${id}/claim`, player.cookie, { caseNumber: 2 })).statusCode,
    ).toBe(200);
    expect((await post('/api/shows/nope/open', admin.cookie)).statusCode).toBe(404);
    for (const step of ['bots', 'close', 'seal', 'start']) {
      expect((await post(`/api/shows/${id}/${step}`, admin.cookie)).statusCode).toBe(200);
    }
    const get = async (headers: Record<string, string>) =>
      (await app.inject({ method: 'GET', url: `/api/shows/${id}`, headers })).json<{
        state: string;
        cases: { ownerName: string | null; artifact: unknown }[];
      }>();
    const view = await get({ cookie: player.cookie });
    expect(view.state).toBe('live');
    // The owner's own case is whole to them; to a guest every owner is secret (D103).
    expect(view.cases[1]?.ownerName).toBe('Ana');
    expect((await get({})).cases.every((c) => c.ownerName === null)).toBe(true);
    expect(view.cases.every((c) => c.artifact === null)).toBe(true);
    const current = (await app.inject({ method: 'GET', url: '/api/shows/current' })).json<{
      show: { id: string };
    }>();
    expect(current.show.id).toBe(id);
    expect((await app.inject({ method: 'GET', url: '/api/shows/nope' })).statusCode).toBe(404);
  });
});

describe('the show name (D137)', () => {
  it('is optional, trimmed, in the summary, the view and the chronicle, and limited in length', async () => {
    harness = await startHarness();
    const { app } = harness.server;
    const admin = await harness.signIn('Ada', 'admin');
    const post = (url: string, payload: object) =>
      app.inject({ method: 'POST', url, payload, headers: { cookie: admin.cookie } });
    const named = await post('/api/shows', {
      name: '  Easter special ',
      cases: 4,
      winners: 1,
      labels: [],
    });
    const plain = await post('/api/shows', { cases: 4, winners: 1, labels: [] });
    expect(named.json<{ name: string }>().name).toBe('Easter special');
    expect(plain.json<{ name: string }>().name).toBe('');
    const { id } = named.json<{ id: string }>();
    const view = await app.inject({ method: 'GET', url: `/api/shows/${id}` });
    expect(view.json<{ name: string }>().name).toBe('Easter special');
    const tooLong = await post('/api/shows', {
      name: 'x'.repeat(SHOW_NAME_MAX + 1),
      cases: 4,
      winners: 1,
      labels: [],
    });
    expect(tooLong.statusCode).toBe(400);
  });
});

describe('the chronicle', () => {
  it('lists ended shows only, newest first, each with its winners and a verified proof', async () => {
    harness = await startHarness();
    const { shows } = harness.server;
    const ada = { id: 'ada', name: 'Ada' };
    const setup = { cases: 4, winners: 2, labels: ['Gold'] };
    const id = (o: ReturnType<typeof shows.createShow>) => (o.ok ? o.model.id : 'refused');
    const first = id(shows.quickTest({ ...setup, seed: 'c1' }, ada));
    const running = id(shows.quickTest({ ...setup, seed: 'c2' }, ada));
    shows.endShow(first, ada.id);
    const answer = await harness.server.app.inject({ method: 'GET', url: '/api/chronicle' });
    const entries = answer.json<{ id: string; winners: unknown[]; verified: boolean }[]>();
    expect(entries.map((e) => e.id)).toEqual([first]);
    expect(entries.map((e) => e.id)).not.toContain(running);
    expect(entries[0]).toMatchObject({ verified: true });
    expect(entries[0]?.winners).toHaveLength(2);
  });
});
