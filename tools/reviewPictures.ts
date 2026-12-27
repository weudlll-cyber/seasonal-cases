/**
 * @file   tools/reviewPictures.ts
 * @brief  `pnpm review:pictures`: Cases on its own fake demo data, pictured at the owner's windows, for the kit.
 *
 * Responsibility: in a fresh clone, one command that writes review pictures of named screens into a folder
 *                 (HOW-TO-CHECK "Review pictures"). Optionally puts a local kit build (a tarball or a
 *                 built folder) in place of the pinned kit (the four package.json files and a fresh install; only
 *                 with `--scratch`, as it rewrites them), installs the browser, then runs
 *                 `e2e/ownerScreens.spec.ts` (the project `screens`) on its own in-memory servers, whose ports
 *                 stand beside `--port` (`e2e/portScheme.ts`). It refuses a port that is taken. It uses no `.env` and no
 *                 database: the test server sets `DATABASE_URL` empty and keeps everything in memory. It builds
 *                 nothing the spec does not already do.
 * Depends on:     node:child_process, node:fs, node:net, node:path, node:url, ../e2e/portScheme.ts,
 *                 ./reviewPicturesArgs.js
 */
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { stackPorts } from '../e2e/portScheme.js';
import { readReview, USAGE, type Review } from './reviewPicturesArgs.js';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const PACKAGES = [
  'package.json',
  'apps/web/package.json',
  'apps/server/package.json',
  'packages/ui/package.json',
];
const KIT_SPEC = /("@seasonal\/kit"\s*:\s*")[^"]+(")/;

/** Whether nothing listens on the port, on the loopback and on every address. */
function free(port: number): Promise<boolean> {
  return new Promise((done) => {
    const probe = createServer();
    probe.once('error', () => {
      done(false);
    });
    probe.listen(port, '0.0.0.0', () => {
      probe.close(() => {
        done(true);
      });
    });
  });
}

/** One command, its output on this one's; a failure ends the run with its status. */
function run(command: string, args: readonly string[], env: Record<string, string> = {}): void {
  const done = spawnSync(command, [...args], {
    cwd: ROOT,
    stdio: 'inherit',
    // pnpm is a .cmd file on Windows; the arguments are this tool's own fixed lists, never input.
    // nosemgrep: javascript.lang.security.audit.spawn-shell-true.spawn-shell-true
    shell: process.platform === 'win32',
    env: { ...process.env, ...env },
  });
  if (done.status !== 0) {
    console.error(`${command} ${args.join(' ')} ended with status ${String(done.status)}`);
    process.exit(done.status ?? 1);
  }
}

/** The kit's pin in the four package.json files set to the local build. */
function useKit(kit: string): void {
  const spec = `file:${kit.replaceAll('\\', '/')}`;
  for (const file of PACKAGES) {
    const path = join(ROOT, file);
    const text = readFileSync(path, 'utf8');
    if (KIT_SPEC.test(text)) writeFileSync(path, text.replace(KIT_SPEC, `$1${spec}$2`));
  }
  run('pnpm', ['install', '--no-frozen-lockfile', '--ignore-scripts']);
}

function pictures(review: Review): void {
  const env: Record<string, string> = {
    SK_SHOTS: review.out,
    SK_SCREENS: review.screens.join(','),
    SK_WINDOW: review.windows.join(','),
    SK_COUNT: String(review.count),
    SK_E2E_PORT: String(review.port),
    ...(review.seed === null ? {} : { SC_SEAL_SEED: review.seed }),
  };
  run('pnpm', ['exec', 'playwright', 'install', 'chromium']);
  run(
    'pnpm',
    [
      'exec',
      'playwright',
      'test',
      '-c',
      'e2e/playwright.config.ts',
      '--project=screens',
      'e2e/ownerScreens.spec.ts',
      '--reporter=dot',
    ],
    env,
  );
}

const review = readReview(process.argv.slice(2));
if (typeof review === 'string') {
  console.error(`${review}\n${USAGE}`);
  process.exit(2);
}
const ports = Object.values(stackPorts(review.port));
for (const port of ports) {
  if (!(await free(port))) {
    console.error(
      `port ${String(port)} is in use: pick another --port (it needs ${ports.join(', ')})`,
    );
    process.exit(2);
  }
}
if (review.kit !== null) useKit(review.kit);
else run('pnpm', ['install', '--frozen-lockfile', '--ignore-scripts']);
pictures(review);
console.log(`pictures in ${review.out}:`);
for (const name of readdirSync(review.out).sort()) console.log(`  ${name}`);
