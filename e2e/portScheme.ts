/**
 * @file   e2e/portScheme.ts
 * @brief  How the browser tests' four ports stand from the client's one number.
 *
 * Responsibility: `PORT_LEAST` and `PORT_MOST` bound the number, `isStackPort` says whether a number is one, and
 *                 `stackPorts` gives the four ports of a stack: the client's is the number; the game server is
 *                 client - 1500, the website-mode server client - 1490 and its client client + 5. No environment
 *                 read and no imports, so ./ports.ts (the number from `SK_E2E_PORT`) and the review-pictures
 *                 command (`tools/reviewPicturesArgs.ts`, `--port`) use one scheme.
 * Depends on:     nothing
 */
export const PORT_LEAST = 2000;
export const PORT_MOST = 60_000;

export const isStackPort = (n: number): boolean =>
  Number.isInteger(n) && n >= PORT_LEAST && n <= PORT_MOST;

export const stackPorts = (client: number) =>
  ({
    client,
    server: client - 1500,
    websiteServer: client - 1490,
    websiteClient: client + 5,
  }) as const;
