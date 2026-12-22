/**
 * @file   e2e/playwright.config.ts
 * @brief  Playwright: the journeys on their own stacks, and the screenshot run.
 *
 * Responsibility: start the tests' own server (127.0.0.1:3980, data under .local/e2e, cleaned at
 *                 start) and client (5480), and for journey 4 the game in website mode (3990)
 *                 with its client (5485), in front of which the test starts the kit's stand-in
 *                 website (./standIn.ts); run the journeys one after
 *                 the other (they share the start page's "current show") in Chromium (`chromium`,
 *                 CI and merge), and at desktop and phone sizes in all three browsers
 *                 (`chromium-mobile`, `firefox`, `firefox-mobile`, `webkit`, `webkit-mobile`,
 *                 nightly in browsers.yml). The project
 *                 `screens` takes the pictures of CONCEPT §7's check sizes into
 *                 .local/screens/proto-v5/ and the opening's frames into
 *                 .local/screens/opening-frames/, and runs only when named. The same project runs
 *                 `compare.spec.ts`, the capture test of the kit's `sk-compare` (K140), and
 *                 `stageOverlap.spec.ts`, which measures whether a case covers another's number, and
 *                 `phonePlaques.spec.ts`, which holds the phone prize row to its numbers (SC-N52).
 *                 `lobbyRoom.spec.ts`, which holds the start page's "All shows" box to two whole rows (SC-N53).
 *                 `signProbe.spec.ts`, which holds every scrolling screen to the kit's "More below" gate and to no
 *                 ResizeObserver loop notice (SC-N53), and `stageFill.spec.ts`, which measures how a full stage uses
 *                 its height (SC-N57). `ownerScreens.spec.ts` pictures named screens at the owner's three
 *                 windows (D160). The project `play` is the played match (`play.spec.ts`, `pnpm play`, K171):
 *                 sk-play's windows and report, locally after a change that alters a screen and nightly on
 *                 GitHub (.github/workflows/play.yml).
 *                 The four ports move together with `SK_E2E_PORT` (./ports.ts; default 5480, 3980, 3990, 5485).
 * Depends on:     @playwright/test, ./ports.ts, ./server.ts, ./websiteServer.ts, apps/web
 */
import { defineConfig, devices } from '@playwright/test';

import { E2E_PORTS as P } from './ports.js';

const CLIENT = `http://127.0.0.1:${String(P.client)}`;

export default defineConfig({
  testDir: '.',
  outputDir: '../test-results',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 90_000,
  expect: { timeout: 10_000 },
  reporter: [['list']],
  use: { baseURL: CLIENT, trace: 'retain-on-failure' },
  webServer: [
    {
      command: 'node --import=tsx e2e/server.ts',
      cwd: '..',
      url: `http://127.0.0.1:${String(P.server)}/healthz`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: 'pnpm --filter @sc/web dev',
      cwd: '..',
      url: CLIENT,
      env: { SC_WEB_PORT: String(P.client), SC_SERVER: `http://127.0.0.1:${String(P.server)}` },
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: 'node --import=tsx e2e/websiteServer.ts',
      cwd: '..',
      url: `http://127.0.0.1:${String(P.websiteServer)}/games/cases/healthz`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: 'pnpm --filter @sc/web dev',
      cwd: '..',
      url: `http://127.0.0.1:${String(P.websiteClient)}/games/cases/`,
      env: {
        SC_MODE: 'website',
        SC_WEB_PORT: String(P.websiteClient),
        SC_SERVER: `http://127.0.0.1:${String(P.websiteServer)}`,
      },
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
  projects: [
    {
      name: 'chromium',
      // The accessibility check (axe) and the all-sizes stage test (D128) run here only: they are the
      // required job's.
      testMatch: /(journey.*|access|stageSizes)\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 } },
    },
    {
      name: 'firefox',
      testMatch: /journey.*\.spec\.ts/,
      use: { ...devices['Desktop Firefox'], viewport: { width: 1366, height: 768 } },
    },
    {
      name: 'chromium-mobile',
      testMatch: /journey.*\.spec\.ts/,
      use: { ...devices['Pixel 7'] },
    },
    {
      // Firefox has no phone emulation: a phone's window, so the layout is the phone's.
      name: 'firefox-mobile',
      testMatch: /journey.*\.spec\.ts/,
      use: { ...devices['Desktop Firefox'], viewport: { width: 390, height: 844 } },
    },
    {
      name: 'webkit',
      testMatch: /journey.*\.spec\.ts/,
      // As webkit-mobile below: software drawing makes every click slower.
      timeout: 240_000,
      use: { ...devices['Desktop Safari'], viewport: { width: 1366, height: 768 } },
    },
    {
      name: 'webkit-mobile',
      testMatch: /journey.*\.spec\.ts/,
      // Playwright's WebKit draws in software: each click waits 0.5–7 s for still frames, so a
      // journey through four cases needs more than the 90 s Chromium does (measured 2026-11-22).
      timeout: 240_000,
      use: { ...devices['iPhone 13'] },
    },
    {
      name: 'play',
      testMatch: /play\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'screens',
      testMatch:
        /(screens|openingFrames|headerSteps|compare|review|stageOverlap|ownerView|noScroll|startFits|phonePlaques|lobbyRoom|signProbe|stageFill|ownerScreens|glide|flightFrames)\.spec\.ts/,
      // The sweep walks ten screens at many sizes and takes about half an hour: the hour its spec
      // means. Without it the report said "Test timeout of 90000ms exceeded" (the file's 90 s
      // default) after the findings, although the spec sets one hour for the test itself.
      timeout: 3_600_000,
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
