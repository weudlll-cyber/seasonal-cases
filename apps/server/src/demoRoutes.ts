/**
 * @file   apps/server/src/demoRoutes.ts
 * @brief  The two routes of the demo show: start it, and say where it stands.
 *
 * Responsibility: `POST <prefix>demo-show` makes the organiser who calls it the director of a new demo
 *                 show (./demoShow.ts) and plays it; `GET <prefix>demo-show` answers which part it is in.
 *                 Registered by ./devRoutes.ts under `/api/dev/` (local development mode) and by the
 *                 website-mode test server of the played match (e2e/websiteServer.ts) under its own
 *                 test path; never in a production build.
 * Depends on:     ./demoShow.js, ./http.js
 */
import { demoShow } from './demoShow.js';
import { accepted, organiser, summary, type Ctx } from './http.js';

/** `prefix` ends with "/": the routes are `<prefix>demo-show`. */
export function demoRoutes(ctx: Ctx, prefix: string, demoSeed?: string): void {
  const { app, shows } = ctx;
  const demo = demoShow(
    shows,
    (line) => {
      app.log.warn(line);
    },
    demoSeed,
  );
  app.post(`${prefix}demo-show`, async (request) => {
    const me = await organiser(ctx, request);
    return summary(accepted(demo.start(me)));
  });
  app.get(`${prefix}demo-show`, async (request) => {
    await organiser(ctx, request);
    return demo.state();
  });
  app.addHook('onClose', (_instance, done) => {
    demo.stop();
    done();
  });
}
