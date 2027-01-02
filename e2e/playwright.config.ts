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
 *                 nightly in browsers.yml); the `chromium` project also runs `access.spec.ts` (the
 *                 accessibility check, axe) and `stageSizes.spec.ts` (the all-sizes stage test, D128).
 *                 The project `screens` runs only when named; its specs are the regex of the project:
 *                 `screens.spec.ts` (the pictures of CONCEPT §7's check sizes into .local/screens/proto-v5/),
 *                 `openingFrames` (the opening's frames into .local/screens/opening-frames/), `compare`
 *                 (the capture test of the kit's `sk-compare`, K140), `review`, `ownerScreens` (named screens at
 *                 the owner's three windows, D160), and the measuring specs `stageOverlap`, `ownerView`,
 *                 `noScroll`, `startScrolls`, `stripClear`, `phonePlaques`, `stageFill`, `glide`,
 *                 `flightFrames` and `headerSteps`, and `bench`, `benchPages` (the screen bench against the live screens, K319) and `baseline` (every screen's pictures from the checked-in recordings). A new spec of this kind is added to that regex and named here.
 *                 The project `play` is the played match (`play.spec.ts`, `pnpm play`, K171):
 *                 sk-play's windows and report, locally after a change that alters a screen and nightly on
 *                 GitHub (.github/workflows/play.yml); `play-website` is the same match in website mode
 *                 (`pnpm play:website`, nightly in .github/workflows/play-website.yml, D205).
 *                 The four ports move together with `SK_E2E_PORT` (./ports.ts; default 5480, 3980, 3990, 5485).
 *                 `play-website` starts only the website-mode servers, because its stand-in website takes the
 *                 game's port 5480, which the game-mode client would hold.
 * Depends on:     @playwright/test, ./ports.ts, ./server.ts, ./websiteServer.ts, apps/web
 */
import { defineConfig, devices } from '@playwright/test';

import { E2E_PORTS as P } from './ports.js';

const CLIENT = `http://127.0.0.1:${String(P.client)}`;

// The projects named on the command line (`--project=x` or `--project x`); none named means every project.
function projectsAsked(argv: readonly string[]): string[] {
  return argv.flatMap((arg, i) => {
    if (arg.startsWith('--project=')) return [arg.slice('--project='.length)];
    return arg === '--project' && argv[i + 1] !== undefined ? [argv[i + 1] ?? ''] : [];
  });
}
const asked = projectsAsked(process.argv);
// The website-mode match puts the kit's stand-in website on the game's fixed port (`play.spec.ts`), the port the
// game-mode client holds on every address (Vite's `host`): on Linux the second bind is refused. So that match
// starts only the website-mode servers; every other run keeps both stacks.
const websiteMatchOnly = asked.length > 0 && asked.every((name) => name === 'play-website');

// The time a server is given to answer its health check. Normal: the server's module graph loads in about 20 s with a
// warm file cache and in 46 to 73 s on the owner's PC with a cold one (measured 2027-01-01, SC-N119 piece 0; GitHub's
// runners take a few seconds), so the limit is two to three times the loaded PC's time. The clients' 120 s is the same.
const SERVER_START_MS = 120_000;

const gameServers = [
  {
    command: 'node --import=tsx e2e/server.ts',
    cwd: '..',
    url: `http://127.0.0.1:${String(P.server)}/healthz`,
    reuseExistingServer: false,
    timeout: SERVER_START_MS,
  },
  {
    command: 'pnpm --filter @sc/web dev',
    cwd: '..',
    url: CLIENT,
    env: { SC_WEB_PORT: String(P.client), SC_SERVER: `http://127.0.0.1:${String(P.server)}` },
    reuseExistingServer: false,
    timeout: 120_000,
  },
];

const websiteServers = [
  {
    command: 'node --import=tsx e2e/websiteServer.ts',
    cwd: '..',
    url: `http://127.0.0.1:${String(P.websiteServer)}/games/cases/healthz`,
    reuseExistingServer: false,
    timeout: SERVER_START_MS,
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
];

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
  webServer: [...(websiteMatchOnly ? [] : gameServers), ...websiteServers],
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
      // The same match in website mode, behind the stand-in website (D205, `pnpm play:website`).
      name: 'play-website',
      testMatch: /play\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'screens',
      testMatch:
        /(screens|openingFrames|headerSteps|compare|review|stageOverlap|ownerView|noScroll|startScrolls|stripClear|phonePlaques|stageFill|ownerScreens|glide|flightFrames|bench|benchPages|baseline)\.spec\.ts/,
      // `screens.spec.ts`'s sweep walks ten screens at many sizes and takes about half an hour: the hour its spec
      // means. Without it the report said "Test timeout of 90000ms exceeded" (the file's 90 s
      // default) after the findings, although the spec sets one hour for the test itself.
      timeout: 3_600_000,
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
