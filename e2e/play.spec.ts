/**
 * @file   e2e/play.spec.ts
 * @brief  The played match (kit HANDBOOK "A played match proves it", K171): the demo show in every
 *         role and window, watched from registration to the result. `pnpm play` runs it alone.
 *
 * Responsibility: sign the roles in on the test server (./server.ts, with the website's stand-in
 *                 docked, so the ceremony has "Back to the call"); the organiser presses "Start demo
 *                 show" (apps/server/src/demoShow.ts plays it); the player takes the case left free,
 *                 every page goes to the stage when the show starts and to the result after the
 *                 ceremony. sk-play probes and pictures; a finding does not fail the test.
 *                 The run first reads the test server's build badge: game cases, this checkout's commit.
 *                 It says which seed sealed the show (./playSeed.ts), in its output and in the run's
 *                 summary.
 * Depends on:     node:child_process, node:fs, node:path, @playwright/test, @seasonal/kit/testing,
 *                 ../apps/server/src/demoShow.js, ./helpers.js, ./playSeed.js
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

import { expect, test, type Page } from '@playwright/test';
import { playMatch, type PlayScript } from '@seasonal/kit/testing';

import { DEMO_PLAYER_CASE, DEMO_PLAYER_NAME, type DemoPhase } from '../apps/server/src/demoShow.js';
import { OWN_PAGE } from './helpers.js';
import { PLAY_SEED } from './playSeed.js';

const PHASES = ['registration', 'stage', 'play', 'ceremony', 'result'];
// The ceremony stands this long before the pages go to the result.
const CEREMONY_MS = 30_000;

/** Every page of every window, by role: the server moves them all on, the script moves them along. */
const opened: { role: string; page: Page }[] = [];

async function signIn(page: Page, name: string, role: 'organiser' | 'player'): Promise<void> {
  await page.request.post('/api/dev/sign-in', { data: { name, role, rank: 1 }, ...OWN_PAGE });
}

const roleOf = (name: string, enter: (page: Page) => Promise<void>) => ({
  name,
  open: async (page: Page) => {
    opened.push({ role: name, page });
    await enter(page);
    await page.goto('/');
  },
});

async function showResult(page: Page, showId: string): Promise<void> {
  const link = page.getByRole('link', { name: 'See the result' });
  if (await link.isVisible()) await link.click();
  else await page.goto(`/results/${showId}`);
}

function script(): PlayScript {
  let claimed = false;
  let onStage = false;
  let endedAt = 0;
  let last: DemoPhase = 'registration';
  let demo: { phase: DemoPhase; showId: string } = { phase: 'idle', showId: '' };
  let asks = 0;
  return {
    game: 'cases',
    roles: [
      roleOf('host', (page) => signIn(page, 'Olga', 'organiser')),
      roleOf('player', (page) => signIn(page, DEMO_PLAYER_NAME, 'player')),
      roleOf('player without a case', (page) => signIn(page, 'Ben', 'player')),
      roleOf('viewer', () => Promise.resolve()),
    ],
    phases: PHASES,
    start: async (pages) => {
      const host = pages['host'] as Page;
      await host.goto('/admin');
      await host.getByRole('button', { name: 'Start demo show' }).click();
      await host.waitForURL((url) => url.pathname === '/');
      // Asking has the demo wait in its part until it has been watched (demoShow.ts), so it is asked
      // before anything slow.
      demo = await readDemo(host);
      // Every other page (the organiser's other windows too) showed no show yet: it loads the board.
      // All at once: one after the other they take longer than a part of the show.
      await Promise.all(opened.filter((o) => o.page !== host).map((o) => o.page.reload()));
    },
    phase: async (pages) => {
      asks += 1;
      // The second look is the first after the button: it does not ask, so that its pictures are of
      // the registration board the demo still shows.
      if (asks !== 2) demo = await readDemo(pages['host'] as Page);
      // The first look is before the button: not yet the registration, whose pictures are of the board.
      if (asks === 1) return 'before';
      if (demo.phase !== 'idle') last = demo.phase;
      const player = pages['player'] as Page;
      if (last === 'registration' && !claimed) {
        const free = player.getByTitle(`Pick case ${String(DEMO_PLAYER_CASE)}`);
        if (await free.isVisible()) {
          // The last of thirty: under the fold of the registration board's scroll box.
          await free.click();
          claimed = true;
        }
      }
      if (last !== 'registration' && !onStage) {
        onStage = true;
        await Promise.all(opened.map((o) => o.page.goto('/show')));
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

/** The seed in the run's report: the kit's workflow shows `summary.md` on the run's page. */
function sayTheSeed(): void {
  const line = `Demo show seed: ${PLAY_SEED} (again: SC_PLAY_SEED=${PLAY_SEED} pnpm play)`;
  process.stdout.write(`${line}\n`);
  const out = process.env['SK_PLAY_OUT'];
  if (out === undefined) return;
  const summary = join(out, 'summary.md');
  if (existsSync(summary)) appendFileSync(summary, `\n${line}\n`);
}

async function readDemo(page: Page): Promise<{ phase: DemoPhase; showId: string }> {
  const answer = await page.request.get('/api/dev/demo-show');
  return (await answer.json()) as { phase: DemoPhase; showId: string };
}

test('the demo show, played and watched', async ({ browser, baseURL, request }) => {
  // Twelve windows watch: a run takes ten to thirteen minutes on the owner's PC.
  test.setTimeout(1_200_000);
  // Nothing is measured on a server that is not Cases at this checkout: its build badge first.
  const badge: unknown = await (await request.get('http://127.0.0.1:3980/healthz')).json();
  const commit = execFileSync('git', ['rev-parse', 'HEAD']).toString().trim();
  expect(badge).toMatchObject({ game: 'cases', commit });
  // playMatch throws on a new finding, after it has written its report.
  try {
    await playMatch(browser, script(), { context: { baseURL: baseURL ?? '' } });
  } finally {
    sayTheSeed();
  }
});
