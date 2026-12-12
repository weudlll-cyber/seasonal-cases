/**
 * @file   apps/web/devSite.ts
 * @brief  A Vite plugin that starts the kit's stand-in website beside the development client, so
 *         localhost:5470 shows the website's chat dock and call place as production does (D121).
 *
 * Responsibility: on the development server's start, listen with the kit's `startWebsiteStandIn`
 *                 on the website's usual development port (5380, where `SC_CHAT_ORIGIN` points):
 *                 it answers `/embed/chat` and `/embed/call/...` and says a call is live, the same
 *                 stand-in `sk-preview` uses. Where something already listens on that port (the real
 *                 website's development server) it does nothing and the real one answers. The stand-in
 *                 is closed with the development server. It holds no game: its one entry names this
 *                 client with a secret made for the run, which nothing uses.
 * Depends on:     vite, @seasonal/kit/testing, node:crypto
 */
import { randomUUID } from 'node:crypto';

import { startWebsiteStandIn, type WebsiteStandIn } from '@seasonal/kit/testing';
import type { Plugin } from 'vite';

// The website's development port, the chat origin of apps/server/dev.env.
export const SITE_PORT = 5380;
// The call the stand-in says is live, so the dock's call place shows (as in `sk-preview`).
const SHARED_CALL = 7;

/** The plugin: the stand-in lives as long as the development server it was started with. */
export function devSite(clientPort: number): Plugin {
  let site: WebsiteStandIn | null = null;
  return {
    name: 'seasonal-cases-dev-site',
    apply: 'serve',
    async configureServer(server) {
      try {
        site = await startWebsiteStandIn({
          games: {
            cases: {
              app: `http://127.0.0.1:${String(clientPort)}`,
              secretHeader: 'X-Sc-Proxy-Secret',
              secret: randomUUID(),
            },
          },
          port: SITE_PORT,
          sharedCall: SHARED_CALL,
        });
      } catch {
        // The port is taken: the website's own development server answers there.
        site = null;
      }
      server.httpServer?.once('close', () => {
        void site?.close();
      });
    },
  };
}
