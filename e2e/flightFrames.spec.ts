/**
 * @file   e2e/flightFrames.spec.ts
 * @brief  A case's flight to the front and home, frame by frame: which way its number reads and how far its lid's
 *         hinge is from its body (SC-N69 pieces 1b and 2).
 *
 * Responsibility: on a Quick Test show (seed `sc-n32-30`, 30 cases) at an owner window, selects a case, opens it, shows
 *                 its owner and sends it back, and in every animation frame of the flight there and of the flight
 *                 home (and 600 ms after each) records, for the case at the front (`.centre-case`) and, once it is
 *                 home, for its place in the row (`.case-token`):
 *                 - the direction its number reads in, from the case's computed transform: `up` (upright), `down`
 *                   (turned half round), `mirror` (seen from behind, a flip) or `side` (a quarter turn);
 *                 - the lid's gap: the projected distance in px between the lid's hinge point and the same point of
 *                   the body's back edge (two probe elements put into `.cp-lid` and `.cp-back` at their top centre;
 *                   the 3D line they share is the hinge), and the lid's angle as the page sets it.
 *                 Writes one markdown file to `SK_FRAMES_OUT` (required; does nothing without it). It asserts
 *                 nothing: the numbers are read. `SK_FRAMES_CASES` lists the cases, `SK_GLIDE_WINDOW` the owner window
 *                 (0 or 1), as in ./glide.spec.ts.
 * Depends on:     @playwright/test, node:fs, ./helpers.ts, ./windows.ts. Runs only as the project `screens`.
 */
import { writeFileSync } from 'node:fs';

import { expect, test, type Page } from '@playwright/test';

import { direct, OWN_PAGE, signInApi } from './helpers.js';
import { OWNER_WINDOWS, setWindow } from './windows.js';

const OUT = process.env['SK_FRAMES_OUT'] ?? '';
const CASES = (process.env['SK_FRAMES_CASES'] ?? '19').split(',').map(Number);

interface Frame {
  readonly t: number;
  readonly where: string;
  readonly reads: string;
  readonly gap: number | null;
  readonly lid: string;
}

/** Records every frame for `ms` from now; resolves with the frames. The page runs it, the caller clicks. */
function record(page: Page, ms: number, number: number): Promise<Frame[]> {
  return page.evaluate(
    ([span, n]) => {
      const probe = (host: Element | null): HTMLElement | null => {
        if (host === null) return null;
        const old = host.querySelector(':scope > .frame-probe');
        if (old instanceof HTMLElement) return old;
        const p = document.createElement('i');
        p.className = 'frame-probe';
        p.style.cssText = 'position:absolute;left:50%;top:0;width:0;height:0;pointer-events:none';
        host.appendChild(p);
        return p;
      };
      const reading = (m: DOMMatrix): string => {
        const mirrored = m.a * m.d - m.b * m.c < 0;
        if (mirrored || !m.is2D) {
          // A flip: the case's front faces away when its x axis, seen from the viewer, is reversed.
          if (mirrored) return 'mirror';
        }
        if (Math.abs(m.b) > Math.abs(m.a)) return 'side';
        return m.a > 0 ? 'up' : 'down';
      };
      return new Promise<
        { t: number; where: string; reads: string; gap: number | null; lid: string }[]
      >((resolve) => {
        const out: { t: number; where: string; reads: string; gap: number | null; lid: string }[] =
          [];
        const start = performance.now();
        const tick = (now: number): void => {
          const front = document.querySelector(`.centre-case[data-case="${String(n)}"]`);
          const token = document.querySelector(`.case-token[data-case="${String(n)}"]`);
          const host = front ?? token;
          const where = front === null ? 'row' : 'front';
          let reads = '-';
          if (front instanceof HTMLElement) {
            reads = reading(new DOMMatrix(getComputedStyle(front).transform));
          }
          const lidEl = host?.querySelector('.cp-lid') ?? null;
          const backEl = host?.querySelector('.cp-back') ?? null;
          const a = probe(lidEl);
          const b = probe(backEl);
          let gap: number | null = null;
          if (a !== null && b !== null) {
            const [ra, rb] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
            gap = Math.round(Math.hypot(ra.left - rb.left, ra.top - rb.top) * 10) / 10;
          }
          const lid = lidEl === null ? '-' : getComputedStyle(lidEl).transform.slice(0, 60);
          out.push({ t: Math.round(now - start), where, reads, gap, lid });
          if (now - start < span) requestAnimationFrame(tick);
          else resolve(out);
        };
        requestAnimationFrame(tick);
      });
    },
    [ms, number] as const,
  );
}

/** The frames as runs of the same state: "0 to 480 ms: front, down, gap 0". */
function runs(frames: readonly Frame[]): string[] {
  const lines: string[] = [];
  let from = 0;
  const key = (f: Frame): string =>
    `${f.where}, reads ${f.reads}, gap ${String(f.gap === null ? '-' : Math.round(f.gap))} px`;
  for (const [i, f] of frames.entries()) {
    const next = frames[i + 1];
    if (next === undefined || key(next) !== key(f)) {
      lines.push(`- ${String(frames[from]?.t ?? 0)} to ${String(f.t)} ms: ${key(f)}`);
      from = i + 1;
    }
  }
  return lines;
}

test('the flight, frame by frame', async ({ page }) => {
  test.skip(OUT === '', 'SK_FRAMES_OUT names the file for the frames');
  test.setTimeout(600_000);
  const size = OWNER_WINDOWS[Number(process.env['SK_GLIDE_WINDOW'] ?? '0')];
  if (size === undefined) throw new Error('no owner window');
  await setWindow(page, size);
  await signInApi(page.request, 'Mia', 'organiser');
  const made = await page.request.post('/api/dev/quick-test', {
    data: { cases: 30, winners: 3, labels: [], seed: 'sc-n32-30' },
    ...OWN_PAGE,
  });
  expect(made.ok()).toBe(true);
  await page.goto('/show');
  await page.getByRole('button', { name: 'Begin' }).click();
  await expect(page.locator('.stage-screen')).toHaveAttribute('data-step', 'idle');
  await page.waitForTimeout(2500);
  const press = (label: string) =>
    page.evaluate((name) => {
      const b = Array.from(document.querySelectorAll('.direction-bar button')).find(
        (x) => x.textContent.trim() === name,
      );
      if (!(b instanceof HTMLElement)) throw new Error(`no ${name} button`);
      b.click();
    }, label);
  const doc: string[] = [`# The flight, frame by frame, ${size.name}, seed sc-n32-30`, ''];
  for (const n of CASES) {
    const there = record(page, 3000, n);
    await page.locator(`.case-token[data-case="${String(n)}"] .case-body`).click();
    const goes = await there;
    await direct(page, async (bar) => {
      await bar.getByRole('button', { name: 'Open' }).click();
    });
    await page.waitForTimeout(3000);
    await direct(page, async (bar) => {
      await bar.getByRole('button', { name: 'Owner' }).click();
    });
    await page.waitForTimeout(1500);
    const home = record(page, 3800, n);
    await press('Back to stage');
    const back = await home;
    doc.push(
      `## Case ${String(n)}`,
      '',
      '### To the front (3 s from the click)',
      '',
      ...runs(goes),
      '',
    );
    doc.push('### Home (3.8 s from "Back to stage")', '', ...runs(back), '');
    doc.push('Frames of the way home (ms, where, reads, gap px, lid transform), every 8th:', '');
    for (const [i, f] of back.entries()) {
      if (i % 8 === 0) doc.push(`- ${String(f.t)} ${f.where} ${f.reads} ${String(f.gap)} ${f.lid}`);
    }
    doc.push('');
    await page.waitForTimeout(800);
  }
  writeFileSync(OUT, doc.join('\n'));
});
