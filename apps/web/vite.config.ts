/**
 * @file   apps/web/vite.config.ts
 * @brief  Vite config for the client: one address for the game and /admin (CONCEPT §11), under
 *         the base path of its mode.
 *
 * Responsibility: run the React dev server on 0.0.0.0:5470 (with the kit's stand-in website beside it
 *                 on 5380 for the chat dock and call place, ./devSite.ts, D121), so the owner's phone reaches it over
 *                 the LAN, and proxy `<base>api`, `<base>socket.io` and `<base>auth` to the
 *                 server on 127.0.0.1:3970. The base path is `/` locally and `/games/cases/` in
 *                 website mode (SC_MODE, GAME-INTEGRATION §1). A browser-test run passes its own
 *                 port and server in SC_WEB_PORT and SC_SERVER. Pages may frame only this site
 *                 and, in local development, the website's chat origin (`frame-src`,
 *                 GAME-INTEGRATION §5; SC_CHAT_ORIGIN, default http://localhost:5380). The kit's
 *                 `themeInit()` serves the early theme script. Each mode has a dependency cache of its
 *                 own, and the kit's lazily loaded development menu is named in `optimizeDeps`
 *                 (both below). As the Vitest project config it runs the component tests in
 *                 jsdom.
 * Depends on:     vite, @vitejs/plugin-react, @seasonal/kit/vite
 */
/// <reference types="vitest/config" />
import { themeInit } from '@seasonal/kit/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

import { devSite, SITE_PORT } from './devSite.js';

const PORT = Number(process.env['SC_WEB_PORT'] ?? 5470);
const SERVER = process.env['SC_SERVER'] ?? 'http://127.0.0.1:3970';
const WEBSITE = process.env['SC_MODE'] === 'website';
const BASE = WEBSITE ? '/games/cases/' : '/';
const CHAT_ORIGIN = WEBSITE ? '' : (process.env['SC_CHAT_ORIGIN'] ?? 'http://localhost:5380');
// `pnpm dev` (the default port, local mode) runs the kit's stand-in website beside the client, so the
// dock and the call place show as in production (D121); a browser-test run names its own port.
const DEV_SITE = !WEBSITE && process.env['SC_WEB_PORT'] === undefined;

export default defineConfig({
  base: BASE,
  plugins: [react(), themeInit(), ...(DEV_SITE ? [devSite(PORT)] : [])],
  // The browser tests run a dev server per mode at once, and two servers on one dependency cache
  // overwrite each other's optimisation: each mode has a cache folder of its own.
  cacheDir: WEBSITE ? 'node_modules/.vite-website' : 'node_modules/.vite',
  optimizeDeps: {
    // The kit's development menu is loaded lazily (src/shell/DevTools.tsx). Named here it is in the
    // first optimisation; discovered late, a second optimisation gives it a second copy of React
    // ("Invalid hook call", seen in CI), and the page cannot render.
    include: ['@seasonal/kit/react/dev'],
  },
  server: {
    host: '0.0.0.0',
    port: PORT,
    strictPort: true,
    headers: { 'content-security-policy': `frame-src 'self' ${CHAT_ORIGIN}`.trim() },
    // The client talks to the server through its own origin, so the session cookie is
    // first-party and the socket's Origin matches its Host (apps/server/src/app.ts).
    proxy: {
      [`${BASE}api`]: { target: SERVER, changeOrigin: false },
      [`${BASE}socket.io`]: { target: SERVER, ws: true, changeOrigin: false },
      [`${BASE}auth`]: { target: SERVER, changeOrigin: false },
      // The website's call views, which the dock frames on this origin (the chat is framed by its own).
      ...(DEV_SITE ? { '/embed': { target: `http://127.0.0.1:${String(SITE_PORT)}` } } : {}),
    },
  },
  test: {
    environment: 'jsdom',
  },
});
