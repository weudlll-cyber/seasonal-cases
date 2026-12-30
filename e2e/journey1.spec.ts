/**
 * @file   e2e/journey1.spec.ts
 * @brief  Journey 1: a Quick Test show from the admin to the verified result, with a hand-over.
 *
 * Responsibility: an admin signs in and runs Quick Test (N = 12, W = 3, seed `sc-n1-01`); the
 *                 same user holds the direction and opens four cases through the click and the
 *                 three steps (a blank and the main prize among them), the plaques say where each prize went
 *                 once its case is back; hands over to a second organiser in a
 *                 second browser context, who ends the show; the result verifies. Each step is
 *                 asserted as visible; the lower third shows the owner. Then a real show of two
 *                 cases nobody claims (no bots, D34): a case opens through the three steps as
 *                 "Unclaimed", and its prize is "not won" in the ceremony and the result.
 * Depends on:     @playwright/test, ./helpers.js
 */
import { expect, test, type Page } from '@playwright/test';

import {
  advanceShow,
  direct,
  endEarly,
  endLeftLiveShows,
  openShow,
  signIn,
  TO_LIVE,
  actorPage,
} from './helpers.js';
import { quickTestSealing } from './quickTestSealing.js';

test.afterEach(endLeftLiveShows);

const SEED = 'sc-n1-01';
const STEPS = ['Open', 'Owner', 'Back to stage'] as const;

async function revealCase(page: Page, caseNumber: number): Promise<void> {
  const stage = page.locator('.stage-screen');
  const place = page.locator(`.case-token[data-case="${String(caseNumber)}"] .case-body`);
  // The stage shows no name under a case before its Owner step (D103); the direction's own view
  // still carries it, so the lower third can be checked against it.
  await expect(place.locator('.case-owner')).toHaveCount(0);
  const current = (await (await page.request.get('/api/shows/current')).json()) as {
    show: { cases: { number: number; ownerName: string | null }[] };
  };
  const owner = current.show.cases.find((c) => c.number === caseNumber)?.ownerName ?? '';
  const atPlace = await place.boundingBox();
  await place.click();
  await expect(stage).toHaveAttribute('data-step', 'selected');
  const front = page.locator(`.centre-case[data-case="${String(caseNumber)}"]`);
  await expect(front.locator('.cp-number')).toHaveText(String(caseNumber));
  // The case travelled from its place to the front, and shows nothing before "Open".
  expect(atPlace).not.toBeNull();
  if (atPlace !== null) {
    // Waited for, not timed: a slow renderer (WebKit on a CI runner) is still in flight after a fixed wait.
    await expect
      .poll(async () => {
        const at = await front.boundingBox();
        if (at === null || at.width <= atPlace.width) return 0;
        return Math.hypot(at.x - atPlace.x, at.y - atPlace.y);
      })
      .toBeGreaterThan(20);
  }
  await expect(page.locator('.centre .artifact')).toHaveCount(0);
  // No meaning before "Open": only its room, held empty and hidden (`is-held`, ./apps/web/src/stage/front.css).
  await expect(page.locator('.centre-meaning:not(.is-held)')).toHaveCount(0);
  for (const label of STEPS) {
    await direct(page, (bar) => bar.getByRole('button', { name: label }).click());
    if (label === 'Open') {
      await expect(page.locator('.centre .artifact')).toBeVisible();
      await expect(page.locator('.centre-meaning')).toBeVisible();
    }
    if (label === 'Owner') {
      await expect(page.locator('.owner-badge')).toBeVisible();
      await expect(page.locator('.badge-name')).toHaveText(owner);
    }
  }
  await expect(stage).toHaveAttribute('data-step', 'idle');
  await expect(page.locator(`.case-token[data-case="${String(caseNumber)}"]`)).toHaveClass(
    /is-opened/,
  );
}

test('journey 1: Quick Test, four cases through the three steps, hand-over, verified result', async ({
  page,
  browser,
}) => {
  // Two shows in one journey (the Quick Test, then the unclaimed show): three times the time.
  test.slow();
  const sealing = quickTestSealing(SEED, 12, 3);
  const main = sealing.get('prize-1');
  const blank = sealing.get('blank-1');
  const second = sealing.get('prize-2');
  const third = sealing.get('prize-3');
  if (main === undefined || blank === undefined || second === undefined || third === undefined) {
    throw new Error('the replayed sealing is incomplete');
  }

  await signIn(page, 'Ada', 'admin');
  await page.goto('/admin');
  // While the header is unfolded it shows no "Menu" button beside its links (the order of the
  // kit's stylesheets, apps/web/src/main.tsx). Whether it folds is the kit's measure: an admin's
  // may fold at this width, depending on the fonts' metrics.
  await expect(
    page.locator('.sk-header:not([data-sk-folded="true"]) [data-testid="menu-button"]'),
  ).toBeHidden();
  const setup = page.getByRole('form', { name: 'Show setup' });
  await setup.getByLabel('Cases (N)').fill('12');
  await setup.getByLabel('Winners (W)').fill('3');
  await setup.getByLabel('Quick Test seed').fill(SEED);
  await setup.getByRole('button', { name: 'Quick Test' }).click();
  await expect(page).toHaveURL(/\/show$/);
  // The opening: everyone sees it, only the holder begins.
  await expect(page.getByRole('region', { name: 'Opening' })).toBeVisible();
  await page.getByRole('button', { name: 'Begin' }).click();
  await direct(page, (bar) => expect(bar).toBeVisible());
  const commitment = await page.locator('.stage-commitment').getAttribute('title');

  await revealCase(page, blank);
  await expect(page.locator('.plaque:not(.is-play)')).toHaveCount(0);
  await revealCase(page, main);
  await revealCase(page, second);
  await revealCase(page, third);
  await expect(page.locator('.plaque:not(.is-play)')).toHaveCount(3);
  await direct(page, (bar) =>
    expect(bar.getByRole('button', { name: 'End show' })).toHaveClass(/sk-btn--primary/),
  );

  // A second organiser watches the stage in a second context; the direction goes to him.
  const { context: other, page: noah } = await actorPage(browser);
  await signIn(noah, 'Noah', 'organiser');
  await noah.goto('/show');
  await expect(noah.locator('.stage-screen')).toBeVisible();
  await expect(noah.getByRole('navigation', { name: 'Direction' })).toHaveCount(0);
  await direct(page, async (bar) => {
    await bar.getByLabel('Organiser to hand over to').selectOption({ label: 'Noah' });
    await bar.getByRole('button', { name: 'Hand over' }).click();
  });
  await expect(page.getByRole('navigation', { name: 'Direction' })).toHaveCount(0);
  await direct(noah, (bar) => bar.getByRole('button', { name: 'End show' }).click());
  // The ceremony: the winners one after another, the main prize last, then the way on.
  const ceremony = noah.getByRole('region', { name: 'The winners' });
  await expect(ceremony.getByRole('status')).toContainText(/Prize 3/);
  // Two ceremony steps of 2.5 s by design; a slow renderer stretches them.
  await expect(ceremony.getByRole('status')).toContainText(/Prize 1/, { timeout: 20_000 });
  await ceremony.getByRole('link', { name: 'See the result' }).click();

  const seal = noah.locator('.result-seal');
  await expect(seal).toContainText('verified');
  await expect(seal).not.toContainText('NOT verified');
  expect(await noah.locator('.result-seal .commitment').getAttribute('data-commitment')).toBe(
    commitment?.replace('Commitment ', ''),
  );
  await expect(noah.locator('.result-winners li')).toHaveCount(3);
  await expect(noah.locator('.result-winners li').first()).toContainText('Halving Stone');
  // The dev stack shows the call place with the kit's stand-in (D121), so nothing is asserted about it here.
  await other.close();

  await unclaimedShow(page);
});

/**
 * A real show nobody claims a case in (DECISIONS D34): two cases, one prize, no bots. A case
 * opens like any other and says "Unclaimed" at the owner step; the prize is "not won" in the
 * ceremony and the result, wherever it lies.
 */
async function unclaimedShow(page: Page): Promise<void> {
  const id = await openShow(page.request, 2, 1);
  await advanceShow(page.request, id, TO_LIVE);
  await page.goto('/show');
  await page.getByRole('button', { name: 'Begin' }).click();
  // Nothing says it is unclaimed before its Owner step (D103).
  await expect(page.getByLabel('Select Case 1', { exact: true })).toBeVisible();
  await page.locator('.case-token[data-case="1"] .case-body').click();
  await direct(page, (bar) => bar.getByRole('button', { name: 'Open' }).click());
  // The open step first holds an empty meaning (.is-held); read it only once it is revealed.
  const meaning = page.locator('.centre-meaning:not(.is-held)');
  await expect(meaning).toBeVisible();
  const prizeFound = (await meaning.innerText()) !== 'No prize';
  await direct(page, (bar) => bar.getByRole('button', { name: 'Owner' }).click());
  await expect(page.locator('.owner-badge')).toHaveText('Case 1Unclaimed');
  await direct(page, (bar) => bar.getByRole('button', { name: 'Back to stage' }).click());
  if (prizeFound) {
    await expect(page.locator('.plaque:not(.is-play)')).toContainText('not won');
    await direct(page, (bar) => bar.getByRole('button', { name: 'End show' }).click());
  } else {
    await endEarly(page, 1);
  }
  const ceremony = page.getByRole('region', { name: 'The winners' });
  await expect(ceremony.getByRole('status')).toContainText('not won');
  await ceremony.getByRole('link', { name: 'See the result' }).click();
  await expect(page.locator('.result-winners li')).toContainText('not won');
}
