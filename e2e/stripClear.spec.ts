/**
 * @file   e2e/stripClear.spec.ts
 * @brief  Asserts that on every scrolling page every control can be scrolled clear of the chat strip the kit holds over the
 *         window's foot (step B, SC-N123, addendum 4; the proof behind the axe check's reading of a page without the strip).
 *
 * Responsibility: at 1280x630@1.5, 412x915@2.625 and 390x844 (scale 1), on the pages that scroll (the guest's sign-in and
 *                 the privacy, chronicle, reset and confirm pages, a player's board, "My matches" and account page with
 *                 its delete form, the result of an ended show and the admin's page), each control (links, buttons,
 *                 fields, selects, summaries, tab stops; not the strip's own) is scrolled into view with the strip
 *                 present, and must then lie wholly inside the window above the strip, and take focus. A page whose
 *                 foot leaves no room for the strip leaves its last control behind it and fails here. The count of
 *                 controls per page and window is printed, so the run says what it looked at.
 * Depends on:     @playwright/test, ./helpers.ts, ./windows.ts. Runs as the project `screens` (CI's e2e job, after
 *                 startScrolls: the start page shows the show that is current).
 */
import { expect, test, type Page } from '@playwright/test';

import { boardCase, endEarly, openShow, OWN_PAGE, quickTestShow, signInApi } from './helpers.js';
import { named } from './ownerWindows.js';
import { setWindow } from './windows.js';

const AT = [named(1280, 630, 1.5), named(412, 915, 2.625), named(390, 844, 1)];

interface Read {
  readonly controls: number;
  readonly strip: boolean;
  readonly failures: string[];
}

/** Every control of the page scrolled into view in turn: where it lies then, and whether it took focus. */
function readControls(page: Page): Promise<Read> {
  return page.evaluate(async () => {
    const selector =
      'a[href], button:not(:disabled), input:not([type="hidden"]):not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex]:not([tabindex="-1"])';
    const strip = document.querySelector('.sk-chat-dock');
    const nameOf = (el: HTMLElement): string =>
      `${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 24)}"`;
    const shown = (el: HTMLElement): boolean =>
      el.closest('.sk-chat-dock, [hidden], [inert]') === null &&
      getComputedStyle(el).visibility !== 'hidden' &&
      el.getBoundingClientRect().height > 0;
    // One control, scrolled to the window's middle (as far as the page lets it): what is wrong with where it lies.
    const problem = (el: HTMLElement): string | null => {
      const box = el.getBoundingClientRect();
      const stripTop = strip === null ? innerHeight : strip.getBoundingClientRect().top;
      if (box.bottom > stripTop + 1) {
        return `bottom ${String(Math.round(box.bottom))} under the strip at ${String(Math.round(stripTop))}`;
      }
      if (box.top < 0) return `top ${String(Math.round(box.top))} above the window`;
      el.focus({ preventScroll: true });
      return document.activeElement === el || el.contains(document.activeElement)
        ? null
        : 'takes no focus';
    };
    const failures: string[] = [];
    let controls = 0;
    for (const el of Array.from(document.querySelectorAll<HTMLElement>(selector))) {
      if (!shown(el)) continue;
      controls++;
      el.scrollIntoView({ block: 'center' });
      await new Promise((done) => requestAnimationFrame(done));
      const wrong = problem(el);
      if (wrong !== null) failures.push(`${nameOf(el)}: ${wrong}`);
    }
    return { controls, strip: strip !== null, failures };
  });
}

/** The page as it is, at each window: every control clear of the strip. */
async function clear(page: Page, label: string): Promise<void> {
  for (const w of AT) {
    await setWindow(page, w);
    await page.waitForTimeout(300);
    const read = await readControls(page);
    console.log(`strip clear: ${label} at ${w.name}: ${String(read.controls)} controls`);
    expect(read.strip, `${label} at ${w.name}: the held chat strip is there`).toBe(true);
    expect(read.controls, `${label} at ${w.name}: the page has controls`).toBeGreaterThan(0);
    expect(read.failures, `${label} at ${w.name}`).toEqual([]);
  }
}

test('on every scrolling page every control can be scrolled clear of the chat strip', async ({
  page,
}) => {
  test.setTimeout(420_000);
  // The guest's pages.
  await page.goto('/');
  await expect(page.getByRole('form', { name: 'Sign in' })).toBeVisible();
  await clear(page, 'start (guest)');
  for (const [path, label] of [
    ['/privacy', 'privacy'],
    ['/chronicle', 'chronicle'],
    ['/reset', 'reset'],
    ['/confirm', 'confirm'],
  ] as const) {
    await page.goto(path);
    await page.waitForTimeout(600);
    await clear(page, label);
  }

  // A player on the registration board, and her pages.
  await signInApi(page.request, 'Ada', 'admin');
  const boardId = await openShow(page.request, 30, 3);
  await signInApi(page.request, 'Lena', 'player', 2);
  expect(
    (
      await page.request.post(`/api/shows/${boardId}/claim`, {
        data: { caseNumber: 9 },
        ...OWN_PAGE,
      })
    ).ok(),
  ).toBe(true);
  await page.goto('/');
  await expect(boardCase(page, 9)).toBeVisible();
  await clear(page, 'start (board)');
  await page.goto('/matches');
  await expect(page.getByRole('heading', { name: 'My matches' })).toBeVisible();
  await clear(page, 'matches');
  await page.goto('/account');
  await expect(page.getByRole('button', { name: 'Download my data' })).toBeVisible();
  await clear(page, 'account');
  await page.getByRole('button', { name: 'Delete my account' }).click();
  await expect(page.getByRole('form', { name: 'Delete my account' })).toBeVisible();
  await clear(page, 'account (delete form)');

  // The result of an ended show.
  await signInApi(page.request, 'Mia', 'organiser');
  const id = await quickTestShow(page.request, {
    cases: 24,
    seed: 'sc-n1-01',
    labels: ['Golden Ticket', '', 'Signed Poster'],
  });
  await page.goto('/show');
  await page.getByRole('button', { name: 'Begin' }).click();
  await endEarly(page);
  await expect(page.getByRole('region', { name: 'The winners' })).toBeVisible();
  await page.goto(`/results/${id}`);
  await expect(page.locator('.result-seal')).toContainText('verified');
  await clear(page, 'result');

  // The admin's page (a development admin needs no second factor).
  await signInApi(page.request, 'Ada', 'admin');
  await page.goto('/admin');
  await expect(page.getByRole('form', { name: 'Settings' })).toBeVisible();
  await clear(page, 'admin');
});
