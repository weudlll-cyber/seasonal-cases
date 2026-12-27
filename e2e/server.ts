/**
 * @file   e2e/server.ts
 * @brief  The browser tests' own server: a clean data folder, then the real server on the e2e server port (./ports.ts).
 *
 * Responsibility: delete `.local/e2e/` (the previous run's event logs), then start the server
 *                 in development mode on 127.0.0.1 at that port with its logs under `.local/e2e/data`.
 *                 It has no database: accounts live in memory. A running `pnpm dev` (3970) and
 *                 its database are neither used nor touched. Mail goes
 *                 to Mailpit (the SMTP port of `E2E_SERVICES`; ops/compose.dev.yml, CI's service), whose
 *                 links open the e2e client; journey 5 reads it there. A standalone admin
 *                 per browser project (./rootAdmin.ts) is seeded for journey 6. The demo show is
 *                 sealed from the played match's seed (./playSeed.ts). `SC_SEAL_SEED` seals every show from one
 *                 seed (the review pictures' fixed hard states).
 * Depends on:     node:fs, node:url, ../apps/server/src/index.ts, ./playSeed.ts, ./ports.ts, ./rootAdmin.ts
 */
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  buildServer,
  configFrom,
  hashPassword,
  memoryAccounts,
  memoryCredentials,
  RANDOM,
} from '../apps/server/src/index.js';
import { PLAY_SEED } from './playSeed.js';
import { E2E_PORTS, E2E_SERVICES } from './ports.js';
import { ROOT_PROJECTS, rootFor } from './rootAdmin.js';

const E2E_DIR = fileURLToPath(new URL('../.local/e2e/', import.meta.url));
const SERVER_PORT = E2E_PORTS.server;

rmSync(E2E_DIR, { recursive: true, force: true });
const config = configFrom({
  ...process.env,
  // No database, whatever the shell holds: a test server never writes the development one.
  DATABASE_URL: '',
  NODE_ENV: 'development',
  SC_DEV: '1',
  SC_PORT: String(SERVER_PORT),
  SC_DATA_DIR: `${E2E_DIR}data`,
  SC_SMTP_HOST: '127.0.0.1',
  SC_SMTP_PORT: String(E2E_SERVICES.smtp),
  SC_PUBLIC_ORIGIN: `http://127.0.0.1:${String(E2E_PORTS.client)}`,
  // The docked chat and call place as production has them (D121): the e2e client starts the kit's
  // stand-in website on this origin, so what a test measures has the dock's height.
  SC_CHAT_ORIGIN: `http://localhost:${String(E2E_SERVICES.chat)}`,
});
// The standalone admins of journey 6, one per browser project, as `pnpm sc admin promote` would
// make them; they live in this server's memory and end with it.
const accounts = memoryAccounts();
const credentials = memoryCredentials();
for (const project of ROOT_PROJECTS) {
  const root = rootFor(project);
  await accounts.save({
    id: root.id,
    kind: 'local',
    name: root.name,
    role: 'admin',
    rank: 0,
    steps: [],
    websiteOrigin: null,
    websiteUserId: null,
    deleted: false,
  });
  await credentials.create({
    accountId: root.id,
    // The name key as ../apps/server/src/auth/names.ts makes it for these plain names.
    nameKey: root.name.toLowerCase(),
    email: root.email,
    passwordHash: await hashPassword(root.password),
  });
}
// `SC_SEAL_SEED` (review pictures: `pnpm review:pictures --seed`) seals every show from that seed, so a picture of a
// fixed hard state is the same each time; without it a seal is chance, as every journey expects.
const sealSeed = process.env['SC_SEAL_SEED'];
const random =
  sealSeed === undefined || sealSeed === ''
    ? undefined
    : { ...RANDOM, secure: () => RANDOM.seeded(sealSeed) };
const { app } = await buildServer(config, {
  accounts,
  credentials,
  demoSeed: PLAY_SEED,
  ...(random === undefined ? {} : { random }),
});
await app.listen({ host: '127.0.0.1', port: config.port });
console.log(`e2e server on http://127.0.0.1:${String(config.port)}`);
