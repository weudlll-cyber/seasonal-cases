/**
 * @file   e2e/play.spec.ts
 * @brief  The played match (kit HANDBOOK "A played match proves it", K171): the demo show in every
 *         role and window, watched from registration to the result, in game mode (`pnpm play`) and in
 *         website mode (`pnpm play:website`, D205).
 *
 * Responsibility: sign the roles in; the organiser starts the demo show (apps/server/src/demoShow.ts
 *                 plays it); the player takes the case left free, every page goes to the stage when the
 *                 show starts and to the result after the ceremony. sk-play probes and pictures; a
 *                 finding does not fail the test. Game mode: the test server (./server.ts, with the
 *                 website's stand-in docked, so the ceremony has "Back to the call"), roles signed in
 *                 through the dev route, the organiser presses "Start demo show". Website mode: the
 *                 website-mode server (./websiteServer.ts) behind the kit's stand-in website, roles
 *                 signed in through the website as members, the organiser's session starts the demo
 *                 show on the harness's test route. The run first reads the server's build badge: game
 *                 cases, this checkout's commit. It says which seed sealed the show (./playSeed.ts), in
 *                 its output and in the run's summary. Paths are relative, so they hold under either
 *                 mode's base address. Each mode writes into its own subfolder of the game's folder
 *                 (the kit's `playOutFolder` names the folder), so a run can only empty what an earlier run
 *                 of its mode wrote. The run also leaves a recording of the stage and the result page for each window and
 *                 phase (./screenRecorder.ts), which the screen bench draws again (./bench.spec.ts).
 * Depends on:     node:child_process, node:fs, node:path, @playwright/test, @seasonal/kit/testing,
 *                 ../apps/server/src/demoShow.js, ./helpers.js, ./playSeed.js, ./screenRecorder.js, ./standIn.js
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { expect, test, type Page } from '@playwright/test';
import { playMatch, playOutFolder, type PlayScript } from '@seasonal/kit/testing';

import { DEMO_CASES, DEMO_PLAYER_NAME, type DemoPhase } from '../apps/server/src/demoShow.js';
import { openMenu, OWN_PAGE, signInApi } from './helpers.js';
import { PLAY_SEED } from './playSeed.js';
import { E2E_PORTS } from './ports.js';
import { SCREENS } from './screenRecorder.js';
import { gameAt, startSite, type WebsiteStandIn } from './standIn.js';

const PHASES = ['registration', 'stage', 'play', 'ceremony', 'result'];
// The ceremony stands this long before the pages go to the result.
const CEREMONY_MS = 30_000;

/** Every page of every window, by role: the server moves them all on, the script moves them along. */
const opened: { role: string; page: Page }[] = [];

/** How a role gets in: `dev` through the dev sign-in route (game mode), `member` through the stand-in website. */
interface Entry {
  readonly dev: (page: Page) => Promise<void>;
  readonly member: number | null;
}

const roleOf = (name: string, entry: Entry, site: WebsiteStandIn | null) => ({
  name,
  open: async (page: Page) => {
    opened.push({ role: name, page });
    if (site === null) await entry.dev(page);
    else if (entry.member !== null) await signInThroughWebsite(site, page, entry.member);
    await page.goto('./');
  },
});

/** The header's "Sign in", the stand-in website's login for member `id`, and back (journey 4). */
async function signInThroughWebsite(site: WebsiteStandIn, page: Page, id: number): Promise<void> {
  site.signInAs(id);
  await page.goto('./');
  await openMenu(page);
  await page.getByRole('link', { name: 'Sign in' }).click();
  // On a phone the chip sits in the folded menu: attached, not visible.
  await expect(page.getByTestId('signed-in-as')).toBeAttached();
}

async function showResult(page: Page, showId: string): Promise<void> {
  const link = page.getByRole('link', { name: 'See the result' });
  if (await link.isVisible()) await link.click();
  else await page.goto(`results/${showId}`);
}

type Demo = { phase: DemoPhase; showId: string };

const readDemo = async (page: Page, path: string): Promise<Demo> =>
  (await (await page.request.get(path)).json()) as Demo;

/** The organiser starts the demo: game mode presses the admin page's button, website mode posts to the test route. */
async function startDemo(host: Page, site: WebsiteStandIn | null, path: string): Promise<void> {
  if (site === null) {
    await host.goto('admin');
    await host.getByRole('button', { name: 'Start demo show' }).click();
    await host.waitForURL((url) => url.pathname === '/');
  } else {
    expect((await host.request.post(path, OWN_PAGE)).ok()).toBe(true);
    await host.goto('./');
  }
}

// Website mode has the website's members: Olga hosts, Ana plays and takes the case left free, member 9 has none.
const dev = (name: string, role: 'organiser' | 'player') => (page: Page) =>
  signInApi(page.request, name, role, 1);

function script(site: WebsiteStandIn | null, demoPath: string): PlayScript {
  let claimed = false;
  let onStage = false;
  let endedAt = 0;
  let last: DemoPhase = 'registration';
  let demo: Demo = { phase: 'idle', showId: '' };
  let asks = 0;
  return {
    game: 'cases',
    roles: [
      roleOf('host', { dev: dev('Olga', 'organiser'), member: 8 }, site),
      roleOf('player', { dev: dev(DEMO_PLAYER_NAME, 'player'), member: 7 }, site),
      roleOf('player without a case', { dev: dev('Ben', 'player'), member: 9 }, site),
      roleOf('viewer', { dev: () => Promise.resolve(), member: null }, site),
    ],
    phases: PHASES,
    start: async (pages) => {
      const host = pages['host'] as Page;
      await startDemo(host, site, demoPath);
      // Asking has the demo wait in its part until it has been watched (demoShow.ts), so it is asked
      // before anything slow.
      demo = await readDemo(host, demoPath);
      // Every other page (the organiser's other windows too) showed no show yet: it loads the board.
      // All at once: one after the other they take longer than a part of the show.
      await Promise.all(opened.filter((o) => o.page !== host).map((o) => o.page.reload()));
    },
    phase: async (pages) => {
      asks += 1;
      // The second look is the first after the button: it does not ask, so that its pictures are of
      // the registration board the demo still shows.
      if (asks !== 2) demo = await readDemo(pages['host'] as Page, demoPath);
      // The first look is before the button: not yet the registration, whose pictures are of the board.
      if (asks === 1) return 'before';
      if (demo.phase !== 'idle') last = demo.phase;
      const player = pages['player'] as Page;
      if (last === 'registration' && !claimed) {
        const free = player.getByTitle(`Pick case ${String(DEMO_CASES)}`);
        if (await free.isVisible()) {
          // The last of thirty: under the fold of the registration board's scroll box.
          await free.click();
          claimed = true;
        }
      }
      if (last !== 'registration' && !onStage) {
        onStage = true;
        await Promise.all(opened.map((o) => o.page.goto('show')));
      }
      if (last !== 'ceremony') return last;
      endedAt ||= Date.now();
      if (Date.now() - endedAt < CEREMONY_MS) return 'ceremony';
      await Promise.all(opened.map((o) => showResult(o.page, demo.showId)));
      opened.length = 0;
      return 'result';
    },
    // The case's number has its own size on purpose (DECISIONS D100), as the sweep declares it.
    declared: { intendedTextSizes: [{ selector: '.cp-number', decision: 'D100' }] },
  };
}

/** The game's fixed port (package.json "seasonalKit"), the only address the kit's playMatch opens. */
const GAME_PORT = (
  JSON.parse(readFileSync('package.json', 'utf8')) as { seasonalKit: { port: number } }
).seasonalKit.port;

/**
 * The folder a run writes into. The kit's workflow names it (`SK_PLAY_OUT`, one window, one run), and then
 * it is the folder itself; a local run gets its mode's own subfolder of the game's folder, because the kit
 * empties the folder it is given and the game's folder holds more than one mode's history.
 */
function runFolder(website: boolean): string {
  const folder = playOutFolder();
  const named = (process.env['SK_PLAY_OUT'] ?? '') !== '';
  return named ? folder : join(folder, website ? 'website' : 'match');
}

/** The seed's line under the report's table: the kit's workflow shows `summary.md` on the run's page. */
const SEED_LINE = `Demo show seed: ${PLAY_SEED} (again: SC_PLAY_SEED=${PLAY_SEED} pnpm play)`;

test('the demo show, played and watched', async ({ browser, baseURL, request }, info) => {
  // Twelve windows watch: a run takes ten to thirteen minutes on the owner's PC.
  test.setTimeout(1_200_000);
  const website = info.project.name === 'play-website';
  // Website mode: the kit's stand-in website in front of the website-mode server, as journey 4 has it.
  // The kit's playMatch opens only the game's fixed port (package.json "seasonalKit"), so the stand-in takes it.
  const site = website ? await startSite(GAME_PORT) : null;
  try {
    // Nothing is measured on a server that is not Cases at this checkout: its build badge first.
    const port = website
      ? `${String(E2E_PORTS.websiteServer)}/games/cases`
      : String(E2E_PORTS.server);
    const badge: unknown = await (await request.get(`http://127.0.0.1:${port}/healthz`)).json();
    const commit = execFileSync('git', ['rev-parse', 'HEAD']).toString().trim();
    expect(badge).toMatchObject({ game: 'cases', commit });
    // Said first: playMatch throws on a new finding (its report, with the line, is written by then).
    process.stdout.write(`${SEED_LINE}\n`);
    await playMatch(browser, script(site, website ? 'api/test/demo-show' : 'api/dev/demo-show'), {
      context: { baseURL: site === null ? (baseURL ?? '') : gameAt(site) },
      out: runFolder(website),
      // Each screen the bench can draw is recorded at every change of phase, in every window (K319).
      screens: SCREENS,
      summaryLines: () => [
        SEED_LINE,
        ...(website ? ['Website mode, behind the stand-in website'] : []),
      ],
    });
  } finally {
    await site?.close();
  }
});
