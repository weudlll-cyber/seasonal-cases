/**
 * @file   apps/server/src/showRoutes.ts
 * @brief  The routes for everyone: the mode, who am I, sign-out, the shows, one show's public
 *         view, the chronicle, and the player's claim.
 *
 * Responsibility: what the start page, the registration board and the result page read, and the
 *                 player's one action, the claim (CONCEPT §3.2). Every show leaves the server only
 *                 as its public view, with the players' current names and steps (the directory
 *                 of accounts); a case's owner stays out of it until that case's Owner step, but for
 *                 the signed-in viewer's own case and for the direction (D103, D104). Guests read; claiming needs a signed-in player, 20 a minute, and
 *                 the claims' budget per address, 300 a minute (./addressLimit.ts, D45).
 * Depends on:     fastify, @sc/application (types), @sc/contracts, @sc/domain,
 *                 ./addressLimit.js (types), ./http.js, ./session.js, ./timeUnits.js
 */
import { RateLimiter } from '@seasonal/kit/server';
import type { ShowService } from '@sc/application';
import {
  canDirect,
  CHRONICLE_LENGTH,
  ClaimRequestSchema,
  type ChronicleEntry,
  type ShowState,
} from '@sc/contracts';
import { publicView, showResult, type People, type ShowModel, type Viewer } from '@sc/domain';
import type { FastifyRequest } from 'fastify';

import type { AddressLimit } from './addressLimit.js';
import { accepted, parseBody, Refusal, signedIn, summary, type Ctx } from './http.js';
import { sessionOf, signOut } from './session.js';
import { MINUTE } from './timeUnits.js';

interface IdParams {
  readonly id: string;
}

// Which show the start page and the stage follow: the newest live one, else the newest sealed,
// in registration, in setup, and only then the newest ended (night chain SC-N2, fix A).
const FOLLOW_ORDER: readonly ShowState[] = ['live', 'sealed', 'registration', 'setup', 'ended'];

/** The show the start page and the stage follow; `shows.list()` is newest first. */
export function currentShow(shows: ShowService): ShowModel | null {
  const all = shows.list();
  for (const state of FOLLOW_ORDER) {
    const found = all.find((m) => m.state === state);
    if (found !== undefined) return found;
  }
  return null;
}

/** The chronicle: ended shows, newest first, each with its winners and its proof. */
function chronicle(shows: ShowService, people: People): ChronicleEntry[] {
  const entries: ChronicleEntry[] = [];
  for (const model of shows.list()) {
    const result = showResult(model, people);
    if (result === null) continue;
    const { endedAt, winners, commitment, verified } = result;
    entries.push({
      id: model.id,
      name: model.name,
      endedAt,
      caseCount: model.caseCount,
      winners,
      commitment,
      verified,
    });
  }
  return entries.sort((a, b) => b.endedAt.localeCompare(a.endedAt)).slice(0, CHRONICLE_LENGTH);
}

export function showRoutes(ctx: Ctx, perAddress: AddressLimit): void {
  const { app, shows, auth, config } = ctx;
  const people = auth.directory.lookup;

  // What the client needs to know of the mode: the back link, the dock, the sign-in.
  app.get('/api/config', () => ({
    mode: config.mode,
    dev: config.dev,
    chatOrigin: config.chatOrigin,
    // The privacy page's contact line; empty: the page's placeholder (D61).
    privacyContact: config.privacyContact,
  }));

  app.get('/api/me', async (request) => ({
    me: (await sessionOf(app, auth, request))?.me ?? null,
  }));

  app.post('/api/sign-out', async (request, reply) => {
    await signOut(app, auth, request, reply);
    return { ok: true };
  });

  app.get('/api/shows', () => shows.list().map(summary));

  app.get('/api/chronicle', () => chronicle(shows, people));

  // Who asks: the viewer's own case is whole to them, the direction sees every owner (D103).
  const viewerOf = async (request: FastifyRequest): Promise<Viewer> => {
    const me = (await sessionOf(app, auth, request))?.me ?? null;
    return { id: me?.id ?? null, direction: me !== null && canDirect(me.role) };
  };

  app.get('/api/shows/current', async (request) => {
    const model = currentShow(shows);
    return { show: model === null ? null : publicView(model, people, await viewerOf(request)) };
  });

  app.get<{ Params: IdParams }>('/api/shows/:id', async (request) => {
    const model = shows.get(request.params.id);
    if (model === undefined) throw new Refusal(404, `there is no show ${request.params.id}`);
    return publicView(model, people, await viewerOf(request));
  });

  // At most 20 claims a minute per player: a real pick needs a few (security pass 2, finding 3).
  const claims = new RateLimiter({ limit: 20, windowMs: MINUTE });
  app.post<{ Params: IdParams }>('/api/shows/:id/claim', async (request) => {
    const me = await signedIn(ctx, request);
    if (me.role !== 'player') throw new Refusal(403, 'only a player can pick a case');
    if (!claims.take(me.id).allowed) throw new Refusal(429, 'too many picks, wait a minute');
    // Behind the player's own limit: its own budget per address, beside the sign-ins' (D45).
    perAddress(request.ip);
    const { caseNumber } = parseBody(ClaimRequestSchema, request.body);
    return summary(accepted(shows.claim(request.params.id, me, me.rank, caseNumber)));
  });
}
