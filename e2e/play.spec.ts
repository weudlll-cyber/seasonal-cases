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
 * Depends on:     @playwright/test, @seasonal/kit/testing, ../apps/server/src/demoShow.js, ./helpers.js
 */
import { test, type Page } from '@playwright/test';
import { playMatch, type PlayScript } from '@seasonal/kit/testing';

import { DEMO_PLAYER_CASE, DEMO_PLAYER_NAME, type DemoPhase } from '../apps/server/src/demoShow.js';
import { OWN_PAGE } from './helpers.js';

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
      // The other roles' pages showed no show yet: they load the registration board.
      for (const { role, page } of opened) if (role !== 'host') await page.reload();
    },
    phase: async (pages) => {
      const state = (await (
        await (pages['host'] as Page).request.get('/api/dev/demo-show')
      ).json()) as {
        phase: DemoPhase;
        showId: string;
      };
      if (state.phase !== 'idle') last = state.phase;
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
        for (const { page } of opened) await page.goto('/show');
      }
      if (last !== 'ceremony') return last;
      endedAt ||= Date.now();
      if (Date.now() - endedAt < CEREMONY_MS) return 'ceremony';
      for (const { page } of opened) await showResult(page, state.showId);
      opened.length = 0;
      return 'result';
    },
    declared: {},
  };
}

test('the demo show, played and watched', async ({ browser, baseURL }) => {
  test.setTimeout(900_000);
  await playMatch(browser, script(), { context: { baseURL: baseURL ?? '' } });
});
