/**
 * @file   e2e/stageOverlap.spec.ts
 * @brief  Measures, by element boxes, whether a case on the stage covers another case's number or
 *         label, an open lid included, at the sizes the sweep walks (SC-N25 piece 3).
 *
 * Responsibility: drives a Quick Test show (fixed seed) until a spread of cases is open, then at
 *                 each size takes the painted boxes of every case on the arc (its body, its lid,
 *                 the risen artifact) and the boxes of every case's number and name, and counts
 *                 every pair where one case's painted box covers the other's number or name and is
 *                 painted over it (the PC's back row is drawn over the front row, D127). A
 *                 normal run asserts there is none on the idle stage; with a case at the front it
 *                 may lie over dimmed cases where the stage is too low for its hollow (SC-N26,
 *                 BACKLOG 96), so those rows are only recorded.
 *                 `SK_OVERLAP_RECORD=<name>` records the whole table to
 *                 `.local/screens/<name>/overlap.json` instead, for a before/after comparison.
 * Depends on:     @playwright/test, ./helpers.ts. Runs only as the project `screens`.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';

import { expect, test, type Page } from '@playwright/test';

import { direct, signInApi, OWN_PAGE } from './helpers.js';

const RECORD = process.env['SK_OVERLAP_RECORD'] ?? '';
const SEED = 'sc-n1-01';

// The default walk's desktop sizes, the owner's two, and the edges below them.
const SIZES = [
  { width: 1920, height: 950 },
  { width: 1897, height: 952 },
  { width: 1536, height: 768 },
  { width: 1366, height: 768 },
  { width: 1280, height: 720 },
  { width: 1024, height: 600 },
  { width: 900, height: 800 },
  { width: 699, height: 844 },
  { width: 390, height: 844 },
];

// Shows to measure: the cases (one to four rings of the arc) and which of them are open first.
const SHOWS = [
  { cases: 12, open: [2, 6, 11], front: 7 },
  { cases: 24, open: [2, 5, 9, 13, 16, 19, 22], front: 14 },
  { cases: 32, open: [3, 11, 17, 24, 30], front: 16 },
];

interface Overlap {
  readonly cover: number;
  readonly covered: number;
  readonly what: 'number' | 'name';
  readonly area: number;
}

interface Row {
  readonly cases: number;
  // "idle": the cases alone; "front": one case open at the front, its owner's lower third shown.
  readonly when: 'idle' | 'front';
  readonly size: string;
  readonly fontPx: number;
  readonly overlaps: Overlap[];
}

/** Every pair where a case's painted box covers another case's number or name, painted over it. */
async function overlapsOf(page: Page): Promise<Overlap[]> {
  return page.evaluate(() => {
    interface Box {
      l: number;
      t: number;
      r: number;
      b: number;
    }
    const box = (el: Element): Box => {
      const { left, top, right, bottom } = el.getBoundingClientRect();
      return { l: left, t: top, r: right, b: bottom };
    };
    const tokens = Array.from(document.querySelectorAll<HTMLElement>('.case-token:not(.is-away)'));
    const cases = tokens.map((token, order) => ({
      n: Number(token.dataset['case']),
      // What the case paints: its body, its lid, the risen artifact.
      painted: ['.cp-scene', '.cp-lid', '.cp-content']
        .flatMap((s) => Array.from(token.querySelectorAll(s)))
        .map(box),
      number: token.querySelector('.cp-number'),
      name: token.querySelector('.case-owner'),
      // Its place in the paint order: the PC's back row (`is-back`, z-index 1) over the front row, so its
      // plates stay over an open front-row lid (D127); then the page's order.
      paint: (token.classList.contains('is-back') ? tokens.length : 0) + order,
    }));
    // The case at the front (open lid, risen artifact, meaning) is painted over the
    // arena too: it counts as "case 0", which no number or name may lie under. (The lower third,
    // a brief caption at the Owner step over the dimmed stage, is not a case and is not counted.)
    const paintedBy = (selectors: string[]): Box[] =>
      selectors.flatMap((s) => Array.from(document.querySelectorAll(s))).map(box);
    const front = {
      n: 0,
      painted: paintedBy([
        '.centre .cp-scene',
        '.centre .cp-lid',
        '.centre .cp-content',
        // Not the empty, hidden room it holds before "Open" (`is-held`).
        '.centre-meaning:not(.is-held)',
      ]),
      number: null,
      name: null,
      paint: Number.POSITIVE_INFINITY,
    };
    const area = (a: Box, b: Box): number => {
      const w = Math.min(a.r, b.r) - Math.max(a.l, b.l);
      const h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
      return w > 1 && h > 1 ? w * h : 0;
    };
    const found: { cover: number; covered: number; what: 'number' | 'name'; area: number }[] = [];
    for (const a of [...cases, front]) {
      for (const b of cases) {
        // A case covers only what it is painted over.
        if (a.n === b.n || a.paint < b.paint) continue;
        for (const [what, el] of [
          ['number', b.number],
          ['name', b.name],
        ] as const) {
          if (el === null) continue;
          const target = box(el);
          const hit = Math.max(...a.painted.map((p) => area(p, target)));
          if (hit > 0) found.push({ cover: a.n, covered: b.n, what, area: Math.round(hit) });
        }
      }
    }
    return found;
  });
}

/** Opens the case at the front step by step and puts it back on the stage as opened. */
async function reveal(page: Page, n: number): Promise<void> {
  await page.locator(`.case-token[data-case="${String(n)}"] .case-body`).click();
  await expect(page.locator('.stage-screen')).toHaveAttribute('data-step', 'selected');
  for (const label of ['Open', 'Owner', 'Back to stage']) {
    await direct(page, (bar) => bar.getByRole('button', { name: label }).click());
    // The lid takes 1.6 s to open.
    if (label === 'Open') await page.waitForTimeout(1800);
  }
  await expect(page.locator('.stage-screen')).toHaveAttribute('data-step', 'idle');
}

/** Selects a case and takes it to its Owner step: it stands open at the front, the lower third up. */
async function bringToFront(page: Page, n: number): Promise<void> {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.locator(`.case-token[data-case="${String(n)}"] .case-body`).click();
  await expect(page.locator('.stage-screen')).toHaveAttribute('data-step', 'selected');
  for (const label of ['Open', 'Owner']) {
    await direct(page, (bar) => bar.getByRole('button', { name: label }).click());
    if (label === 'Open') await page.waitForTimeout(1800);
  }
  await expect(page.locator('.owner-badge')).toBeVisible();
}

async function startShow(page: Page, cases: number): Promise<void> {
  await page.setViewportSize({ width: 1280, height: 720 });
  await signInApi(page.request, 'Mia', 'organiser');
  const created = await page.request.post('/api/dev/quick-test', {
    data: { cases, winners: 3, labels: [], seed: SEED },
    ...OWN_PAGE,
  });
  expect(created.ok()).toBe(true);
  await page.goto('/show');
  await page.getByRole('button', { name: 'Begin' }).click();
}

test('no case covers another case’s number or name on the stage', async ({ page }) => {
  test.setTimeout(1_200_000);
  const rows: Row[] = [];
  for (const show of SHOWS) {
    await startShow(page, show.cases);
    for (const n of show.open) await reveal(page, n);
    for (const when of ['idle', 'front'] as const) {
      if (when === 'front') await bringToFront(page, show.front);
      for (const size of SIZES) {
        await page.setViewportSize(size);
        await expect(page.locator('.case-token')).toHaveCount(show.cases);
        // The fit scale and the layout settle after a resize.
        await page.waitForTimeout(600);
        // The cases glide between the idle and the held plan: measure the settled stage (the scroller
        // carries `is-gliding` until the longest flight is over, ./apps/web/src/stage/flip.ts).
        await expect(page.locator('.arena-scroll')).not.toHaveClass(/is-gliding/, {
          timeout: 10_000,
        });
        // The case that came back has left the front.
        if (when === 'idle') await expect(page.locator('.centre')).toHaveCount(0);
        const overlaps = await overlapsOf(page);
        const fontPx = await page.evaluate(() =>
          parseFloat(getComputedStyle(document.body).fontSize),
        );
        const name = `${String(size.width)}x${String(size.height)}`;
        rows.push({ cases: show.cases, when, size: name, fontPx, overlaps });
      }
    }
  }
  if (RECORD !== '') {
    const dir = `.local/screens/${RECORD}`;
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}/overlap.json`, JSON.stringify(rows, null, 1));
    return;
  }
  expect(rows.filter((r) => r.when === 'idle' && r.overlaps.length > 0)).toEqual([]);
});
