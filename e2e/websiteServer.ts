/**
 * @file   e2e/websiteServer.ts
 * @brief  The browser tests' game server in website mode, behind the stand-in website.
 *
 * Responsibility: delete `.local/e2e/website/`, then start the real server in website mode on
 *                 127.0.0.1:3990 with the stand-in's proxy secret, the website-mode client's
 *                 address as the website's (the stand-in in front of it picks a free port per
 *                 test) and 127.0.0.1 as the only trusted proxy, the session
 *                 cookie without Secure (the test-only mode: the stand-in is plain http). It
 *                 has no database; a running `pnpm dev` and its database are not touched.
 *                 Website mode has no Quick Test, so the server alone offers `api/test/seed`: the next
 *                 seal draws from the seed posted there (./stageSizes.spec.ts).
 * Depends on:     node:fs, node:url, ../apps/server/src/index.ts, ./stubShared.ts
 */
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { buildServer, configFrom, RANDOM } from '../apps/server/src/index.js';
import { APP_ORIGIN, GAME_PORT, STUB_PROXY_SECRET } from './stubShared.js';

const DATA = fileURLToPath(new URL('../.local/e2e/website/', import.meta.url));

rmSync(DATA, { recursive: true, force: true });
const config = configFrom({
  ...process.env,
  // No database, whatever the shell holds: a test server never writes the development one.
  DATABASE_URL: '',
  SC_MODE: 'website',
  SC_PORT: String(GAME_PORT),
  SC_DATA_DIR: DATA,
  SC_PROXY_SECRET: STUB_PROXY_SECRET,
  SC_WEBSITE_ORIGIN: APP_ORIGIN,
  SC_TRUSTED_PROXIES: '127.0.0.1',
  // The stand-in website is plain http, where WebKit drops a Secure cookie: the test-only
  // cookie mode, which the config allows under NODE_ENV=test alone.
  NODE_ENV: 'test',
  SC_TEST_PLAIN_COOKIE: '1',
});
// One seal, then chance again: the other specs of this server keep the server's own.
let seed: string | null = null;
const secure = () => {
  const port = seed === null ? RANDOM.secure() : RANDOM.seeded(seed);
  seed = null;
  return port;
};
const { app } = await buildServer(config, { random: { ...RANDOM, secure } });
app.post<{ Body: { seed: string } }>(`${config.basePath}api/test/seed`, (request) => {
  seed = request.body.seed;
  return {};
});
await app.listen({ host: '127.0.0.1', port: config.port });
console.log(`e2e website-mode server on http://127.0.0.1:${String(config.port)}`);
