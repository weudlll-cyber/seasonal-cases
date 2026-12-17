/**
 * @file   apps/server/src/devRoutes.ts
 * @brief  The development routes: sign-in by name, role and rank, the Quick Test and the demo show.
 *
 * Responsibility: the development sign-in (CONCEPT §10, DECISIONS D24, D112): an account of kind
 *                 `dev` per name and role, found again on the next sign-in (a second tab with the
 *                 same name and role is the same person; the other name or role is another one),
 *                 and a session for it; the Quick Test (CONCEPT §9); the demo show of the played match
 *                 (./demoShow.ts) and where it stands. Registered only in local mode with
 *                 NODE_ENV=development and SC_DEV=1 (./app.ts); otherwise these paths answer 404.
 * Depends on:     node:crypto, @sc/contracts, ./auth/accounts.js, ./demoShow.js, ./http.js,
 *                 ./session.js
 */
import { randomUUID } from 'node:crypto';

import { QuickTestRequestSchema, SignInRequestSchema } from '@sc/contracts';

import type { Account, AccountRole } from './auth/accounts.js';
import { demoShow } from './demoShow.js';
import { accepted, organiser, parseBody, summary, type Ctx } from './http.js';
import { signIn } from './session.js';

// The development sign-in offers the client's roles; a viewer signs in as a player of rank 0.
const ROLE_OF: Record<string, AccountRole> = {
  viewer: 'player',
  player: 'player',
  organiser: 'organiser',
  admin: 'admin',
};

export function devRoutes(ctx: Ctx, demoSeed?: string): void {
  const { app, auth, shows } = ctx;

  app.post('/api/dev/sign-in', async (request, reply) => {
    const { name, role, rank } = parseBody(SignInRequestSchema, request.body);
    const wanted: Account['role'] = ROLE_OF[role] ?? 'player';
    // The same name and role is the same account (D112); a new rank is taken over.
    const known = (await auth.accounts.all()).find(
      (a) => a.kind === 'dev' && !a.deleted && a.name === name && a.role === wanted,
    );
    const account: Account = {
      id: known?.id ?? randomUUID(),
      kind: 'dev',
      name,
      role: wanted,
      rank: role === 'viewer' ? 0 : rank,
      steps: [],
      websiteOrigin: null,
      websiteUserId: null,
      deleted: false,
    };
    await auth.accounts.save(account);
    return signIn(ctx, request, reply, account);
  });

  app.post('/api/dev/quick-test', async (request) => {
    const me = await organiser(ctx, request);
    const { seed, ...setup } = parseBody(QuickTestRequestSchema, request.body);
    return summary(accepted(shows.quickTest({ ...setup, seed }, me)));
  });

  const demo = demoShow(
    shows,
    (line) => {
      app.log.warn(line);
    },
    demoSeed,
  );
  app.post('/api/dev/demo-show', async (request) => {
    const me = await organiser(ctx, request);
    return summary(accepted(demo.start(me)));
  });
  app.get('/api/dev/demo-show', async (request) => {
    await organiser(ctx, request);
    return demo.state();
  });
  app.addHook('onClose', (_instance, done) => {
    demo.stop();
    done();
  });
}
