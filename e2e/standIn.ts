/**
 * @file   e2e/standIn.ts
 * @brief  The website-mode browser tests' website: the kit's stand-in in front of this game.
 *
 * Responsibility: start `startWebsiteStandIn` (the website and its proxy on a free port, K74) with
 *                 the game `cases` switched on: its app is the website-mode Vite client, whose
 *                 proxy hands the API, the socket and the sign-in on to the website-mode game
 *                 server (./playwright.config.ts starts both). The test that starts it closes it,
 *                 and chooses who signs in with `signInAs`. `sayOnSharedCall` makes the stand-in's
 *                 shared-call page tell the game what the call does (kit CHANGELOG v0.37.0).
 * Depends on:     @playwright/test (types), @seasonal/kit/testing, ./stubShared.ts
 */
import type { Page } from '@playwright/test';
import { startWebsiteStandIn, type WebsiteStandIn } from '@seasonal/kit/testing';

import { APP_ORIGIN, MEMBERS, STUB_PROXY_SECRET } from './stubShared.js';

export type { WebsiteStandIn };

/** `port`: only the played match gives one — the kit's `playMatch` opens the game's fixed port. */
export function startSite(port?: number): Promise<WebsiteStandIn> {
  return startWebsiteStandIn({
    ...(port === undefined ? {} : { port }),
    games: {
      cases: { app: APP_ORIGIN, secretHeader: 'X-Sc-Proxy-Secret', secret: STUB_PROXY_SECRET },
    },
    members: MEMBERS,
  });
}

/** The game's start page on the stand-in. */
export const gameAt = (site: WebsiteStandIn): string => `${site.origin}/games/cases/`;

/** The stand-in's shared-call page, framed by `page`, sends the game one message. */
export async function sayOnSharedCall(page: Page, type: string, fields: object): Promise<void> {
  await page
    .frameLocator('[data-testid="shared-call-frame"]')
    .locator('body')
    .evaluate(
      (_body, [kind, more]) => {
        (window as unknown as { say: (k: unknown, m: unknown) => void }).say(kind, more);
      },
      [type, fields] as const,
    );
}
