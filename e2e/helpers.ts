/**
 * @file   e2e/helpers.ts
 * @brief  The journeys' shared steps: signing in, setting up shows, and knowing a seed's sealing.
 *
 * Responsibility: sign in through the UI or the dev route (`actorPage`: a page of its own for a second person); create, open and advance shows through
 *                 the dev admin API (`createShow`, `openShow`, `advanceShow`, in either mode: `game`
 *                 is the game's address prefix); and learn which case holds which artifact for a Quick Test seed by
 *                 running the same Quick Test in memory: the seed reproduces the sealing
 *                 (CONCEPT §8), so the test can aim at the main prize without reading anything
 *                 the client receives; act on the direction bar on a desktop or a phone; open the
 *                 kit header's folded menu on a phone.
 * Depends on:     @playwright/test, @sc/application, @sc/domain
 */
import {
  expect,
  type APIRequestContext,
  type Browser,
  type BrowserContext,
  type Locator,
  type Page,
} from '@playwright/test';
import { createShowService, memoryStore } from '@sc/application';
import { seededRandom } from '@sc/domain';

export type Role = 'player' | 'organiser' | 'admin' | 'viewer';

/**
 * Signs the page's context in through the development route and opens the start page, where the header
 * says who is signed in. The start page's own development form is not used: beside a registration board it
 * is not drawn for a guest (D165), so a journey cannot depend on it.
 */
export async function signIn(page: Page, name: string, role: Role, rank = 0): Promise<void> {
  await signInApi(page.request, name, role, rank);
  await page.goto('/');
  await expect(page.getByTestId('signed-in-as')).toContainText(name);
}

/**
 * On a phone the kit folds the header's pages and account into its "Menu" button: opens it where
 * it is closed, so the links and "Sign out" in it can be clicked. A header that is not folded has
 * no such button visible, and nothing happens.
 */
export async function openMenu(page: Page): Promise<void> {
  await expect(page.getByTestId('app-header')).toBeVisible();
  const menu = page.getByTestId('menu-button');
  if ((await menu.isVisible()) && (await menu.getAttribute('aria-expanded')) === 'false') {
    await menu.click();
  }
}

/**
 * What a page of the game says on its own requests (`Sec-Fetch-Site`): an API call of a test says
 * it too, since the server refuses a write that names no origin (D69). Per call, not for the
 * browser context: Chromium refuses a `sec-` header set on page requests.
 */
export const OWN_PAGE = { headers: { 'sec-fetch-site': 'same-origin' } };

/** Signs in through the dev route; the page's context keeps the cookie. */
export async function signInApi(request: APIRequestContext, name: string, role: Role, rank = 0) {
  const response = await request.post('/api/dev/sign-in', {
    data: { name, role, rank },
    ...OWN_PAGE,
  });
  expect(response.ok()).toBe(true);
}

/**
 * A context and a page of their own, the way a second person at the show has them: signed in through the dev
 * route (a player at rank 1 unless `rank` says otherwise), or a guest where `who` is left out. The test's
 * own `use` options (the base address) apply to the context.
 */
export async function actorPage(
  browser: Browser,
  who?: { readonly name: string; readonly role: Role; readonly rank?: number },
): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext();
  const page = await context.newPage();
  if (who !== undefined) {
    await signInApi(
      context.request,
      who.name,
      who.role,
      who.rank ?? (who.role === 'player' ? 1 : 0),
    );
  }
  return { context, page };
}

/** The default opening of a case's lid takes 1.6 s (at quarter speed four times that). */
export const LID_MS = 1600;
/** What a test waits after pressing "Open" before it reads the stage: the lid and a margin. */
export const LID_WAIT_MS = LID_MS + 200;

/**
 * The steps of a show after its creation; the path of each is `api/shows/<id>/<step>`. `bots` fills the
 * unclaimed cases and exists in development only.
 */
export type ShowStep = 'open' | 'close' | 'seal' | 'start' | 'bots';

/** The steps from a registration that is open to a live show. */
export const TO_LIVE: readonly ShowStep[] = ['close', 'seal', 'start'];

/**
 * Takes the steps of an existing show, each of which must be accepted. `game` is the game's address
 * prefix: `/` in local mode, the stand-in website's `…/games/cases/` in website mode.
 */
export async function advanceShow(
  request: APIRequestContext,
  id: string,
  steps: readonly ShowStep[],
  game = '/',
): Promise<void> {
  for (const step of steps) {
    expect((await request.post(`${game}api/shows/${id}/${step}`, OWN_PAGE)).ok()).toBe(true);
  }
}

/** Creates a show (named, where `name` says so); returns its id. */
export async function createShow(
  request: APIRequestContext,
  setup: { cases: number; winners: number; name?: string },
  game = '/',
): Promise<string> {
  const created = await request.post(`${game}api/shows`, {
    data: { ...setup, labels: [] },
    ...OWN_PAGE,
  });
  expect(created.ok()).toBe(true);
  return ((await created.json()) as { id: string }).id;
}

/** Creates a show and opens its registration; returns its id. */
export async function openShow(
  request: APIRequestContext,
  cases: number,
  winners: number,
  game = '/',
): Promise<string> {
  const id = await createShow(request, { cases, winners }, game);
  await advanceShow(request, id, ['open'], game);
  return id;
}

/** Creates a Quick Test show for the signed-in organiser (three winners unless told); returns its id. */
export async function quickTestShow(
  request: APIRequestContext,
  setup: { cases: number; seed: string; winners?: number; labels?: string[] },
): Promise<string> {
  const { cases, seed, winners = 3, labels = [] } = setup;
  const made = await request.post('/api/dev/quick-test', {
    data: { cases, winners, labels, seed },
    ...OWN_PAGE,
  });
  expect(made.ok()).toBe(true);
  return ((await made.json()) as { id: string }).id;
}

/** Case number → sealed artifact id of a Quick Test with this seed and setup. */
export function quickTestSealing(
  seed: string,
  cases: number,
  winners: number,
): Map<string, number> {
  let tick = 0;
  const shows = createShowService({
    clock: { now: () => new Date(Date.UTC(2026, 10, 21, 20, 0, tick++)).toISOString() },
    ids: { showId: () => 'replay' },
    random: {
      secure: () => {
        throw new Error('the replay uses the seed only');
      },
      seeded: seededRandom,
    },
    store: memoryStore(),
  });
  const outcome = shows.quickTest(
    { cases, winners, labels: [], seed },
    { id: 'replay', name: 'replay' },
  );
  if (!outcome.ok) throw new Error(outcome.error);
  const byArtifact = new Map<string, number>();
  for (const e of outcome.model.sealing?.assignment ?? [])
    byArtifact.set(e.artifactId, e.caseNumber);
  return byArtifact;
}

/** The case card on the registration board. */
export const boardCase = (page: Page, n: number) =>
  page.locator(`.board-case[data-case="${String(n)}"]`);

/**
 * Acts on the direction bar wherever the layout puts it: under the stage on a desktop, in the
 * game bar's "Direction" panel on a phone (SC-N2 piece 3). On a phone the panel opens for the
 * action and closes after it, so the stage's cases can be clicked again (the panel lies over
 * the stage). After an action that ends the direction (a hand-over, the end) there is no
 * panel left to close.
 */
export async function direct(page: Page, act: (bar: Locator) => Promise<void>): Promise<void> {
  const { inline, toggle, panel } = directionBar(page);
  await expect(inline.or(toggle)).toBeVisible();
  if (await inline.isVisible()) {
    await act(inline);
    return;
  }
  await phonePanel(page, true);
  await act(panel.getByRole('navigation', { name: 'Direction' }));
  await phonePanel(page, false);
}

/**
 * Where the direction bar is: `inline` under the stage on a desktop; on a phone `toggle` (the game bar's
 * "Direction" button) opens `panel`; `anywhere` is either bar or the button, wherever the page has put it.
 */
export function directionBar(page: Page) {
  const nav = page.getByRole('navigation', { name: 'Direction' });
  const toggle = page.getByRole('button', { name: 'Direction', exact: true });
  return {
    inline: page.locator('.stage-screen').getByRole('navigation', { name: 'Direction' }),
    toggle,
    panel: page.getByRole('complementary', { name: 'direction' }),
    anywhere: nav.or(toggle),
  };
}

/**
 * A phone's direction bar is a panel behind the "Direction" button: opened or closed (a PC's bar stands, so
 * opening does nothing there). Escape closes it (apps/web/src/shell/FocusBar.tsx), as a keyboard user would.
 */
export async function phonePanel(page: Page, open: boolean): Promise<void> {
  const { toggle, panel } = directionBar(page);
  if (open) {
    if (!(await toggle.isVisible()) || (await panel.isVisible())) return;
    await toggle.click();
    await expect(panel).toHaveCount(1);
    return;
  }
  if (await panel.isVisible()) await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
}

/**
 * Presses a direction-bar button inside the page: the tool's own role search of the whole page (Playwright's
 * `visitNode`, 300 to 550 ms of the page's main thread at 30 cases) would stand inside a frame measurement's
 * window and be counted as the game's.
 */
export function pressInPage(page: Page, label: string): Promise<void> {
  return page.evaluate((text) => {
    const button = Array.from(document.querySelectorAll('.direction-bar button')).find(
      (b) => b.textContent.trim() === text,
    );
    if (!(button instanceof HTMLElement)) throw new Error(`no ${text} button`);
    button.click();
  }, label);
}

/**
 * Ends a show with prizes still hidden: "End show" asks first, naming how many (DECISIONS D33),
 * and "End now" ends it. `hidden`, where given, is the number the question must name.
 */
export async function endEarly(page: Page, hidden?: number): Promise<void> {
  await direct(page, async (bar) => {
    await bar.getByRole('button', { name: 'End show' }).click();
    const question = bar.getByRole('group', { name: 'End the show early?' });
    if (hidden !== undefined) {
      const words = hidden === 1 ? '1 prize is' : `${String(hidden)} prizes are`;
      await expect(question).toContainText(`${words} still hidden`);
    }
    await question.getByRole('button', { name: 'End now' }).click();
  });
}

/**
 * The organiser Mia on the stage of a fresh Quick Test show, past "Begin" (the opening is over, no case is
 * selected); returns the show's id.
 */
export async function beginQuickTest(
  page: Page,
  setup: Parameters<typeof quickTestShow>[1],
): Promise<string> {
  await signInApi(page.request, 'Mia', 'organiser');
  const id = await quickTestShow(page.request, setup);
  await page.goto('/show');
  await page.getByRole('button', { name: 'Begin' }).click();
  return id;
}
