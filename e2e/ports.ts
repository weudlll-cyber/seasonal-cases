/**
 * @file   e2e/ports.ts
 * @brief  The browser tests' own ports, from one number (`SK_E2E_PORT`, default 5480).
 *
 * Responsibility: the client's port is the number; the others stand at fixed distances from it, so one
 *                 number moves a whole stack: the game server (client - 1500: 3980 by default), the
 *                 website-mode server (client - 1490: 3990) and its client (client + 5: 5485). Review
 *                 pictures for the kit (`pnpm review:pictures --port`, HOW-TO-CHECK "Review pictures")
 *                 run on a free number beside a machine's own development servers. The default
 *                 is what every browser test and CI have always used. `E2E_SERVICES` names the
 *                 services beside the stack, whose ports do not move.
 * Depends on:     the environment (`SK_E2E_PORT`)
 */
const CLIENT = Number(process.env['SK_E2E_PORT'] ?? 5480);

if (!Number.isInteger(CLIENT) || CLIENT < 2000 || CLIENT > 60_000) {
  throw new Error(`SK_E2E_PORT must be a whole number from 2000 to 60000, not ${String(CLIENT)}`);
}

export const E2E_PORTS = {
  client: CLIENT,
  server: CLIENT - 1500,
  websiteServer: CLIENT - 1490,
  websiteClient: CLIENT + 5,
} as const;

// The services beside the stack: they do not move with the client's number. `mailpit` is Mailpit's API (journey 5
// and the account journeys read the mail there) and `smtp` where the server sends to it, both as
// `ops/compose.dev.yml` and CI's service containers publish them; `chat` is the origin of the kit's stand-in
// website (`apps/web/devSite.ts`, `SITE_PORT`), which the e2e client starts for the docked chat and call.
export const E2E_SERVICES = { mailpit: 8570, smtp: 1170, chat: 5380 } as const;
