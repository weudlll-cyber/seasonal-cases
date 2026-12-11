/**
 * @file   e2e/lobbyRoom.spec.ts
 * @brief  The start page's "All shows" box has room for two whole rows at every window, root font and start state
 *         (SC-N53 piece 1, owner decision of 2026-12-11).
 *
 * Responsibility: the goal in numbers, computed from the page and never judged by eye: with the lobby up, the
 *                 `.lobby-scroll` box shows at least two whole rows at rest (the kit's "More below" line, which lies over
 *                 the box's foot while more follows, is not counted as room), or all of them where the list is shorter.
 *                 It walks a guest, an organiser, a player and a viewer through an upcoming show, an open
 *                 registration (empty, with picks, with 30 players), a live show and an ended one, at each window of
 *                 ./windows.ts at the default root font and at 32 px. `SK_LOBBY_OUT` names a file that gets the table
 *                 (window, font, role, state, box height, rows seen, the card's title size, whether the page scrolls).
 * Depends on:     @playwright/test, ./helpers.ts, ./windows.ts. Runs only as the project `screens`.
 */
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';

import { endEarly, OWN_PAGE } from './helpers.js';
import { setWindow, WINDOWS, type GameWindow } from './windows.js';

const OUT = process.env['SK_LOBBY_OUT'] ?? '';
// `SK_LOBBY_ONLY` (window names, comma list) and `SK_LOBBY_ROLES` narrow a local run while a rule is being set.
const ONLY = (process.env['SK_LOBBY_ONLY'] ?? '').split(',').filter((v) => v !== '');
const ROLES = (process.env['SK_LOBBY_ROLES'] ?? '').split(',').filter((v) => v !== '');
const SIZES = WINDOWS.filter((w) => ONLY.length === 0 || ONLY.includes(w.name));
const FONTS = [16, 32] as const;
const ROWS_WANTED = 2;

interface Room {
  readonly box: number;
  readonly row: string;
  readonly list: number;
  readonly panel: number;
  readonly rows: number;
  readonly seen: number;
  readonly title: string;
  readonly fit: string;
  readonly scrolls: boolean;
}

/** What the lobby box and its surroundings are now; `null` while the page shows no lobby. */
function measure(page: Page): Promise<Room | null> {
  return page.evaluate(() => {
    // The kit's fit mark of the card and its box: its height over what its content needs.
    const cardFit = (card: HTMLElement | null): string =>
      card === null
        ? '-'
        : `${card.dataset['skFit'] ?? '-'} ${String(Math.round(card.clientHeight))}/${String(card.scrollHeight)}`;
    const box = document.querySelector<HTMLElement>('.lobby-scroll');
    if (box === null) return null;
    const at = box.getBoundingClientRect();
    // At rest the kit's strip lies over the box's foot while more follows: what is under it is not seen.
    const strip =
      box.dataset['skScrolls'] === 'true' ? parseFloat(getComputedStyle(box, '::after').height) : 0;
    const items = Array.from(box.querySelectorAll('li'));
    const seen = items.filter((li) => {
      const r = li.getBoundingClientRect();
      return r.top >= at.top - 0.5 && r.bottom <= at.bottom - strip + 0.5;
    });
    const title = document.querySelector('.sk-start-head h1');
    const main = document.querySelector<HTMLElement>('.sk-docked-main');
    return {
      box: Math.round(at.height * 10) / 10,
      row: items.map((li) => String(Math.round(li.getBoundingClientRect().height))).join('/'),
      list: box.scrollHeight,
      // The panel's own height: the box plus its heading, padding and border (what the room is added to).
      panel: Math.round((box.parentElement?.getBoundingClientRect().height ?? 0) * 10) / 10,
      rows: items.length,
      seen: seen.length,
      title: title === null ? '-' : getComputedStyle(title).fontSize,
      fit: cardFit(document.querySelector<HTMLElement>('.sk-start-card')),
      scrolls: main !== null && main.scrollHeight > main.clientHeight + 1,
    };
  });
}

/** The root font and the window, said the way the kit's own sweep says it, and a pixel off the height and back. */
async function place(page: Page, w: GameWindow, font: number): Promise<void> {
  await setWindow(page, w);
  await page.evaluate((px) => {
    document.documentElement.style.fontSize = `${String(px)}px`;
    document.dispatchEvent(new CustomEvent('sk-root-font', { detail: { fontSize: px } }));
  }, font);
  await page.setViewportSize({ width: w.width, height: w.height - 1 });
  await setWindow(page, w);
  await page.waitForTimeout(900);
}

async function actor(browser: Browser, base: string, name: string, role: string) {
  const context = await browser.newContext({ baseURL: base });
  if (role !== 'guest') {
    const signed = await context.request.post('/api/dev/sign-in', {
      data: { name, role, rank: role === 'player' ? 1 : 0 },
      ...OWN_PAGE,
    });
    expect(signed.ok()).toBe(true);
  }
  return { context, page: await context.newPage(), role };
}
type Actor = Awaited<ReturnType<typeof actor>>;

/** Every window at both fonts for one actor on the start page in `state`; one table row each. */
async function walk(who: Actor, state: string): Promise<void> {
  await who.page.goto('/');
  await expect(who.page.locator('.lobby-scroll')).toBeVisible();
  for (const font of FONTS) {
    for (const w of SIZES) {
      await place(who.page, w, font);
      const room = await measure(who.page);
      expect(room, `${w.name} ${String(font)}px ${who.role} ${state}: the lobby`).not.toBeNull();
      if (room === null) continue;
      const want = Math.min(ROWS_WANTED, room.rows);
      const line = `| ${w.name} | ${String(font)} | ${who.role} | ${state} | ${String(room.box)} | ${String(room.list)} | ${String(room.panel)} | ${room.row} | ${String(room.seen)} of ${String(room.rows)} | ${room.title} | ${room.fit} | ${room.scrolls ? 'yes' : 'no'} |\n`;
      if (OUT !== '') appendFileSync(OUT, line);
      expect
        .soft(room.seen, `${w.name} ${String(font)}px ${who.role} ${state}: whole rows at rest`)
        .toBeGreaterThanOrEqual(want);
    }
    await who.page.evaluate(() => {
      document.documentElement.style.fontSize = '';
    });
  }
}

const post = async (ctx: BrowserContext, path: string, data?: object): Promise<void> => {
  const r = await ctx.request.post(path, { ...(data ? { data } : {}), ...OWN_PAGE });
  expect(r.ok(), path).toBe(true);
};

async function makeShow(
  ctx: BrowserContext,
  body: { name?: string; cases: number; winners: number },
): Promise<string> {
  const made = await ctx.request.post('/api/shows', { data: { ...body, labels: [] }, ...OWN_PAGE });
  expect(made.ok()).toBe(true);
  return ((await made.json()) as { id: string }).id;
}

test('"All shows" shows two whole rows at every window, font and start state', async ({
  browser,
}) => {
  test.setTimeout(5_400_000);
  if (OUT !== '') {
    mkdirSync(dirname(OUT), { recursive: true });
    writeFileSync(
      OUT,
      '| window | font | role | state | box px | list px | panel px | row px | rows seen | title | card fit | page scrolls |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n',
    );
  }
  const base = test.info().project.use.baseURL ?? 'http://127.0.0.1:3980';
  const org = await actor(browser, base, 'Mia', 'organiser');
  const player = await actor(browser, base, 'Lena', 'player');
  const viewer = await actor(browser, base, 'Vera', 'viewer');
  const guest = await actor(browser, base, '', 'guest');
  const all = [guest, org, player, viewer].filter(
    (a) => ROLES.length === 0 || ROLES.includes(a.role),
  );
  const everyone = async (state: string): Promise<void> => {
    for (const who of all) await walk(who, state);
  };

  // An upcoming named show: the start page shows its card, no board.
  await makeShow(org.context, { name: 'Autumn gala', cases: 12, winners: 3 });
  await everyone('upcoming');

  // Registration open: empty, then with picks (the player's own case 7 among them).
  const open = await makeShow(org.context, { cases: 12, winners: 3 });
  await post(org.context, `/api/shows/${open}/open`);
  await everyone('registration-empty');
  await post(player.context, `/api/shows/${open}/claim`, { caseNumber: 7 });
  await everyone('registration-picks');

  // 30 players on the board.
  const full = await makeShow(org.context, { cases: 30, winners: 3 });
  await post(org.context, `/api/shows/${full}/open`);
  await post(org.context, `/api/shows/${full}/bots`);
  await everyone('registration-30-full');

  // Live, then ended (a show of two cases, ended early from the stage).
  const live = await makeShow(org.context, { cases: 12, winners: 3 });
  for (const step of ['open', 'close', 'seal', 'start']) {
    await post(org.context, `/api/shows/${live}/${step}`);
  }
  await everyone('live');
  const last = await makeShow(org.context, { cases: 2, winners: 1 });
  for (const step of ['open', 'close', 'seal', 'start']) {
    await post(org.context, `/api/shows/${last}/${step}`);
  }
  await org.page.goto('/show');
  await setWindow(org.page, { width: 1280, height: 720, scale: 1 });
  await org.page.getByRole('button', { name: 'Begin' }).click();
  await endEarly(org.page, 1);
  // The ceremony needs no waiting for: the lobby lists the show as ended as soon as the server has ended it.
  await expect
    .poll(async () => {
      const listed = await org.context.request.get('/api/shows');
      const shows = (await listed.json()) as { id: string; state: string }[];
      return shows.find((s) => s.id === last)?.state;
    })
    .toBe('ended');
  await everyone('ended');
  for (const who of all) await who.context.close();
});
