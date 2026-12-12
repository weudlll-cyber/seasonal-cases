/**
 * @file   tools/contactSheets.ts
 * @brief  `pnpm sheets <review-dir> <pictures-dir> <out-dir>`: contact sheets of the look-through and the all-sizes
 *         pictures, so every picture can be looked at (SC-N50 piece 6).
 *
 * Responsibility: puts the pictures of each folder `<screen>` of the look-through, and those of the all-sizes
 *                 folder per case count (`<window>-<theme>-<count>-<state>.png`), on sheets: a grid of thumbnails
 *                 480 px wide (a portrait picture 480 px high), each labelled with its file name, 24 at most per
 *                 sheet. Writes `<out-dir>/<screen>-<n>.png` and `pictures-<count>-<n>.png`. The sheets are drawn by
 *                 Chromium from a page of the pictures (nothing is resized in code), and an old sheet of the same
 *                 name is overwritten, never another file deleted.
 * Depends on:     @playwright/test, node:fs, node:path, node:url
 */
import { mkdirSync, mkdtempSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { chromium, type Page } from '@playwright/test';

const PER_SHEET = 24;
const THUMB = 480;

interface Group {
  readonly name: string;
  readonly files: readonly string[];
}

const pngs = (dir: string): string[] =>
  readdirSync(dir)
    .filter((f) => f.endsWith('.png'))
    .sort();

/** The look-through's folders, one group per screen. */
function reviewGroups(root: string): Group[] {
  return readdirSync(root)
    .filter((d) => statSync(join(root, d)).isDirectory())
    .sort()
    .map((screen) => ({
      name: screen,
      files: pngs(join(root, screen)).map((f) => join(root, screen, f)),
    }));
}

/** The all-sizes pictures, one group per case count: the third part of `<window>-<theme>-<count>-<state>.png`. */
function pictureGroups(root: string): Group[] {
  const byCount = new Map<string, string[]>();
  for (const f of pngs(root)) {
    const count = /^.+?-(?:light|dark)-(\d+)-/.exec(f)?.[1] ?? 'other';
    byCount.set(count, [...(byCount.get(count) ?? []), join(root, f)]);
  }
  return [...byCount].map(([count, files]) => ({ name: `pictures-${count}`, files }));
}

const baseName = (path: string): string => path.replace(/\\/g, '/').split('/').pop() ?? path;

/** One sheet's page: the thumbnails in a wrapping grid, a label under each. */
function sheetHtml(files: readonly string[], title: string): string {
  const cells = files
    .map((f) => {
      return `<figure><img src="${pathToFileURL(f).href}"><figcaption>${baseName(f)}</figcaption></figure>`;
    })
    .join('');
  return `<!doctype html><meta charset="utf-8"><style>
    body{margin:0;padding:12px;background:#fff;font:14px/1.3 sans-serif;color:#000}
    h1{margin:0 0 8px;font-size:16px}
    main{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start;width:${String(THUMB * 4 + 60)}px}
    figure{margin:0;width:${String(THUMB)}px;border:1px solid #888}
    img{display:block;width:${String(THUMB)}px;height:auto}
    img.portrait{width:auto;height:${String(THUMB)}px}
    figcaption{padding:2px 4px;background:#eee;word-break:break-all}
  </style><h1>${title}</h1><main>${cells}</main>
  <script>for(const i of document.images)i.onload=()=>{if(i.naturalHeight>i.naturalWidth)i.className='portrait'}</script>`;
}

async function shoot(
  page: Page,
  files: readonly string[],
  title: string,
  out: string,
): Promise<void> {
  const dir = mkdtempSync(join(tmpdir(), 'sheet-'));
  const html = join(dir, 'sheet.html');
  writeFileSync(html, sheetHtml(files, title));
  await page.goto(pathToFileURL(html).href);
  await page.waitForFunction('Array.from(document.images).every((i) => i.complete)');
  await page.waitForTimeout(100);
  await page.screenshot({ path: out, fullPage: true });
}

async function main(): Promise<void> {
  const [review, pictures, out] = process.argv.slice(2);
  if (review === undefined || pictures === undefined || out === undefined) {
    throw new Error('usage: pnpm sheets <review-dir> <pictures-dir> <out-dir>');
  }
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: THUMB * 4 + 100, height: 800 } });
  let made = 0;
  for (const group of [...reviewGroups(review), ...pictureGroups(pictures)]) {
    for (let i = 0; i * PER_SHEET < group.files.length; i += 1) {
      const files = group.files.slice(i * PER_SHEET, (i + 1) * PER_SHEET);
      const n = String(i + 1).padStart(2, '0');
      await shoot(
        page,
        files,
        `${group.name} ${n} (${baseName(files[0] ?? '')} …)`,
        join(out, `${group.name}-${n}.png`),
      );
      made += 1;
    }
  }
  await browser.close();
  console.log(`sheets made: ${String(made)}`);
}

await main();
