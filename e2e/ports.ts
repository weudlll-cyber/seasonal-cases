/**
 * @file   e2e/ports.ts
 * @brief  The browser tests' own ports, from one number (`SK_E2E_PORT`, default 5480).
 *
 * Responsibility: the client's port is the number; the others stand at fixed distances from it
 *                 (./portScheme.ts), so one number moves a whole stack: the game server (3980 by default), the
 *                 website-mode server (3990) and its client (5485). Review
 *                 pictures for the kit (`pnpm review:pictures --port`, HOW-TO-CHECK "Review pictures")
 *                 run on a free number beside a machine's own development servers. The default
 *                 is what every browser test and CI have always used. `E2E_SERVICES` names the
 *                 services beside the stack, whose ports do not move.
 * Depends on:     the environment (`SK_E2E_PORT`), ./portScheme.ts
 */
import { isStackPort, PORT_LEAST, PORT_MOST, stackPorts } from './portScheme.js';

const CLIENT = Number(process.env['SK_E2E_PORT'] ?? 5480);

if (!isStackPort(CLIENT)) {
  throw new Error(
    `SK_E2E_PORT must be a whole number from ${String(PORT_LEAST)} to ${String(PORT_MOST)}, not ${String(CLIENT)}`,
  );
}

export const E2E_PORTS = stackPorts(CLIENT);

// The services beside the stack: they do not move with the client's number. `mailpit` is Mailpit's API (journey 5
// and the account journeys read the mail there) and `smtp` where the server sends to it, both as
// `ops/compose.dev.yml` and CI's service containers publish them; `chat` is the origin of the kit's stand-in
// website (`apps/web/devSite.ts`, `SITE_PORT`), which the e2e client starts for the docked chat and call.
export const E2E_SERVICES = { mailpit: 8570, smtp: 1170, chat: 5380 } as const;
