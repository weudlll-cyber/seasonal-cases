/**
 * @file   e2e/ownerView.spec.ts
 * @brief  Measures the game as the owner sees it: the docked chat and call place present, the PC
 *         sizes 1920x950, 1280x720 and 1024x600 and the phones 390x844 and 320x568 (SC-N31).
 *
 * Responsibility: for each size and each case count it starts a Quick Test show (fixed seed), reads
 *                 the start page and the idle stage and writes `.local/screens/n31-measure/` JSON:
 *                 every visible text with its computed size and the kit tokens that size equals (none:
 *                 a game-own size); the case, table and number sizes; the arena's and the page's scroll
 *                 box against their client box; every element reaching past the arena or the window and
 *                 by how far. At 1920x950 with 30 cases it also records the frame times of the return
 *                 after "Back to stage" (the longest frame, frames over 50 ms) and the largest jump a
 *                 case makes between two frames. It asserts nothing: it is the measurement of
 *                 SC-N31 piece 3 and 9, read from the files. `SK_MEASURE_NAME` names the folder.
 * Depends on:     @playwright/test, @seasonal/kit/testing, ./helpers.ts. Runs only as the project `screens`.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';

import { expect, test, type Page } from '@playwright/test';
import { setTheme } from '@seasonal/kit/testing';

import { direct, signInApi, OWN_PAGE } from './helpers.js';

const NAME = process.env['SK_MEASURE_NAME'] ?? 'n31-measure';
const SEED = 'sc-n1-01';
const SIZES = [
  { width: 1920, height: 950 },
  { width: 1280, height: 720 },
  { width: 1024, height: 600 },
  { width: 390, height: 844 },
  { width: 320, height: 568 },
];
const COUNTS = [12, 30];

interface Text {
  readonly tag: string;
  readonly cls: string;
  readonly text: string;
  readonly px: number;
  readonly tokens: string[];
}

/** Every visible text element with its size and the kit tokens whose value that size equals. */
async function texts(page: Page): Promise<Text[]> {
  return page.evaluate(() => {
    const names = ['small', 'body', 'lead', 'title'];
    const tokens = names.flatMap((n) => [`--sk-fit-font-size-${n}`, `--sk-font-size-${n}`]);
    const found = new Map<string, Text>();
    for (const el of Array.from(document.body.querySelectorAll<HTMLElement>('*'))) {
      const own = Array.from(el.childNodes)
        .filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => n.textContent?.trim() ?? '')
        .join(' ')
        .trim();
      const r = el.getBoundingClientRect();
      if (own === '' || r.width <= 1 || r.height <= 1) continue;
      const style = getComputedStyle(el);
      if (style.visibility === 'hidden' || style.display === 'none') continue;
      const px = parseFloat(style.fontSize);
      const probe = document.createElement('span');
      el.appendChild(probe);
      const match = tokens.filter((t) => {
        probe.style.fontSize = `var(${t}, 0px)`;
        return Math.abs(parseFloat(getComputedStyle(probe).fontSize) - px) < 0.06;
      });
      probe.remove();
      const cls = (el.getAttribute('class') ?? '').split(' ').slice(0, 3).join('.');
      const key = `${el.tagName}|${cls}|${String(Math.round(px * 10))}`;
      if (!found.has(key)) {
        found.set(key, {
          tag: el.tagName.toLowerCase(),
          cls,
          text: own.slice(0, 24),
          px: Math.round(px * 10) / 10,
          tokens: match.map((t) => t.replace('--sk-', '')),
        });
      }
    }
    return Array.from(found.values()).sort((a, b) => b.px - a.px);
  });
}

interface Stage {
  readonly arena: { client: number[]; scroll: number[]; rect: number[] } | null;
  readonly page: { client: number[]; scroll: number[] };
  readonly dock: number;
  readonly case: { w: number; h: number; table: number[]; number: number; plate: number };
  readonly cases: number;
  readonly overArena: { what: string; px: number }[];
  readonly overPage: { what: string; px: number }[];
}

/** The idle stage's boxes, scroll boxes and every element reaching past the arena or the window. */
async function stage(page: Page): Promise<Stage> {
  return page.evaluate(() => {
    const round = (v: number): number => Math.round(v * 10) / 10;
    const label = (el: Element): string =>
      `${el.tagName.toLowerCase()}.${el.getAttribute('class')?.split(' ')[0] ?? ''}`;
    const over = (limit: DOMRect, els: Element[]): { what: string; px: number }[] =>
      els
        .map((el) => {
          const r = el.getBoundingClientRect();
          const px = Math.max(
            limit.top - r.top,
            r.bottom - limit.bottom,
            limit.left - r.left,
            r.right - limit.right,
          );
          return { what: label(el), px: round(px) };
        })
        .filter((o) => o.px > 0.5)
        .sort((a, b) => b.px - a.px)
        .slice(0, 6);
    const arenaBoxes = (arena: HTMLElement | null): Stage['arena'] => {
      if (arena === null) return null;
      const r = arena.getBoundingClientRect();
      return {
        client: [arena.clientWidth, arena.clientHeight],
        scroll: [arena.scrollWidth, arena.scrollHeight],
        rect: [Math.round(r.width), Math.round(r.height)],
      };
    };
    const size = (el: Element | null | undefined): [number, number] => {
      const r = el?.getBoundingClientRect();
      return r === undefined ? [0, 0] : [round(r.width), round(r.height)];
    };
    const fontOf = (el: Element | null | undefined): number =>
      el === null || el === undefined ? 0 : parseFloat(getComputedStyle(el).fontSize);
    const arena = document.querySelector<HTMLElement>('.arena');
    const root = document.documentElement;
    const tokens = Array.from(document.querySelectorAll('.case-token'));
    const first = tokens[0];
    const body = size(first?.querySelector('.case-body'));
    const inArena = Array.from(
      arena?.querySelectorAll('.case-token, .case-table, .case-owner, .case-body') ?? [],
    );
    const everything = Array.from(document.querySelectorAll('main *, .arena *')).filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 1 && r.height > 1;
    });
    const shown = arena?.getBoundingClientRect();
    return {
      arena: arenaBoxes(arena),
      page: {
        client: [root.clientWidth, root.clientHeight],
        scroll: [root.scrollWidth, root.scrollHeight],
      },
      dock: document.querySelector('iframe[title="Chat"]')?.getBoundingClientRect().height ?? 0,
      case: {
        w: body[0],
        h: body[1],
        table: size(first?.querySelector('.case-table')),
        number: fontOf(first?.querySelector('.cp-number')),
        plate: fontOf(first?.querySelector('.case-owner')),
      },
      cases: tokens.length,
      overArena: shown === undefined ? [] : over(shown, inArena),
      overPage: over(new DOMRect(0, 0, innerWidth, innerHeight), everything),
    };
  });
}

/** Frame times of a stretch of `ms`, and (jumps) the largest move of three cases between frames. */
async function frames(page: Page, ms: number, jumps: boolean) {
  return page.evaluate(
    ({ ms: span, jumps: withJumps }) =>
      new Promise<{ frames: number; longest: number; over50: number; maxJump: number }>(
        (resolve) => {
          const tokens = Array.from(document.querySelectorAll('.case-token')).slice(0, 6);
          const at = (): number[] =>
            tokens.flatMap((t) => {
              const r = t.getBoundingClientRect();
              return [r.left, r.top];
            });
          let last = performance.now();
          const start = last;
          let prev = withJumps ? at() : [];
          const out = { frames: 0, longest: 0, over50: 0, maxJump: 0 };
          const tick = (now: number): void => {
            const dt = now - last;
            last = now;
            out.frames += 1;
            out.longest = Math.max(out.longest, dt);
            if (dt > 50) out.over50 += 1;
            if (withJumps) {
              const cur = at();
              cur.forEach((v, i) => {
                out.maxJump = Math.max(out.maxJump, Math.abs(v - (prev[i] ?? v)));
              });
              prev = cur;
            }
            if (now - start < span) requestAnimationFrame(tick);
            else
              resolve({
                ...out,
                longest: Math.round(out.longest),
                maxJump: Math.round(out.maxJump),
              });
          };
          requestAnimationFrame(tick);
        },
      ),
    { ms, jumps },
  );
}

async function startShow(page: Page, cases: number): Promise<void> {
  await signInApi(page.request, 'Mia', 'organiser');
  const created = await page.request.post('/api/dev/quick-test', {
    data: { cases, winners: 3, labels: [], seed: SEED },
    ...OWN_PAGE,
  });
  expect(created.ok()).toBe(true);
  await page.goto('/show');
  await page.getByRole('button', { name: 'Begin' }).click();
}

/** Selects a case and takes it to the Owner step; then "Back to stage" is the next action. */
async function toOwner(page: Page, n: number): Promise<void> {
  await page.locator(`.case-token[data-case="${String(n)}"] .case-body`).click();
  await expect(page.locator('.stage-screen')).toHaveAttribute('data-step', 'selected');
  for (const label of ['Open', 'Owner']) {
    await direct(page, (bar) => bar.getByRole('button', { name: label }).click());
    if (label === 'Open') await page.waitForTimeout(1800);
  }
}

async function back(page: Page, jumps: boolean) {
  const run = frames(page, 3600, jumps);
  await direct(page, (bar) => bar.getByRole('button', { name: 'Back to stage' }).click());
  return run;
}

test('measure the game as the owner sees it (dock present)', async ({ page }) => {
  test.setTimeout(1_800_000);
  const out: Record<string, unknown> = {};
  for (const cases of COUNTS) {
    await page.setViewportSize({ width: 1920, height: 950 });
    await setTheme(page, 'light');
    await startShow(page, cases);
    for (const size of SIZES) {
      await page.setViewportSize(size);
      await page.waitForTimeout(900);
      const key = `${String(size.width)}x${String(size.height)}-N${String(cases)}`;
      out[key] = { texts: await texts(page), stage: await stage(page) };
    }
    if (cases === 30) {
      await page.setViewportSize({ width: 1920, height: 950 });
      await page.waitForTimeout(900);
      await toOwner(page, 7);
      out['return-frames'] = await back(page, false);
      await page.waitForTimeout(500);
      await toOwner(page, 20);
      out['return-jumps'] = await back(page, true);
    }
  }
  // The start page's texts, signed in as the organiser with a show current.
  for (const size of SIZES) {
    await page.setViewportSize(size);
    await page.goto('/');
    await page.waitForTimeout(1200);
    out[`start-${String(size.width)}x${String(size.height)}`] = await texts(page);
  }
  const dir = `.local/screens/${NAME}`;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/measure.json`, JSON.stringify(out, null, 1));
});
