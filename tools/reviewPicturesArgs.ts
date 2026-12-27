/**
 * @file   tools/reviewPicturesArgs.ts
 * @brief  The command line of `pnpm review:pictures` and what it makes of it: checked, nothing run.
 *
 * Responsibility: reads `--kit`, `--screens`, `--out`, `--port`, `--windows`, `--count`, `--seed`, `--scratch`
 *                 and says what is wrong with them in one sentence (an unknown screen or window, a count the
 *                 demo show has not, a kit that is not there, a port that is not a number), or returns the
 *                 plain values the runner (./reviewPictures.ts) uses. The screens are the names in
 *                 `e2e/ownerScreenNames.ts`, the windows the owner's three (`e2e/ownerWindows.ts`) and the port's
 *                 range the e2e scheme's (`e2e/portScheme.ts`): the lists the spec itself is typed with.
 * Depends on:     node:fs, node:path, node:util, ../e2e/ownerScreenNames.ts, ../e2e/ownerWindows.ts,
 *                 ../e2e/portScheme.ts
 */
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { OWNER_SCREENS } from '../e2e/ownerScreenNames.js';
import { OWNER_WINDOWS } from '../e2e/ownerWindows.js';
import { isStackPort, PORT_LEAST, PORT_MOST } from '../e2e/portScheme.js';

const WINDOW_NAMES = OWNER_WINDOWS.map((w) => w.name);

/** The demo show's sizes the fixed seeds stand for: sc-n32-30 (30), sc-n40-24 (24), sc-n1-01 (12). */
export const COUNTS = [12, 24, 30] as const;

export interface Review {
  readonly kit: string | null;
  readonly screens: readonly string[];
  readonly out: string;
  readonly port: number;
  readonly windows: readonly string[];
  readonly count: number;
  readonly seed: string | null;
}

export const USAGE = `pnpm review:pictures --screens <names|all> --out <folder> --port <number> [--kit <tarball|folder> --scratch] [--windows <names>] [--count 12|24|30] [--seed <text>]`;

const list = (value: string | undefined): string[] =>
  (value ?? '').split(',').filter((v) => v !== '');

type Values = ReturnType<typeof parse>['values'];

const parse = (argv: readonly string[]) =>
  parseArgs({
    args: [...argv],
    options: {
      kit: { type: 'string' },
      screens: { type: 'string' },
      out: { type: 'string' },
      port: { type: 'string' },
      windows: { type: 'string' },
      count: { type: 'string' },
      seed: { type: 'string' },
      scratch: { type: 'boolean' },
    },
    strict: true,
  });

const screensOf = (v: Values): string[] =>
  v.screens === 'all' ? [...OWNER_SCREENS] : list(v.screens);
const windowsOf = (v: Values): string[] =>
  v.windows === undefined ? [...WINDOW_NAMES] : list(v.windows);
const known = (all: readonly (string | number)[], one: string | number): boolean =>
  all.includes(one);

/** What is wrong with the names (screens, windows, count), in one sentence, or null. */
function names(v: Values, screens: string[], windows: string[]): string | null {
  const unknown = screens.find((s) => !known(OWNER_SCREENS, s));
  const odd = windows.find((w) => !known(WINDOW_NAMES, w));
  if (screens.length === 0) return '--screens needs names (or "all")';
  if (unknown !== undefined)
    return `unknown screen "${unknown}"; the names are ${OWNER_SCREENS.join(', ')}`;
  if (windows.length === 0 || odd !== undefined) {
    return `unknown window "${odd ?? ''}"; the windows are ${WINDOW_NAMES.join(', ')}`;
  }
  if (!known(COUNTS, Number(v.count ?? 30))) return `--count is one of ${COUNTS.join(', ')}`;
  return null;
}

/** What is wrong with the folder, the port or the kit, in one sentence, or null. */
function places(v: Values, port: number): string | null {
  if (v.out === undefined || v.out === '') return '--out needs a folder for the pictures';
  if (!isStackPort(port)) {
    return `--port needs a whole number from ${String(PORT_LEAST)} to ${String(PORT_MOST)} that is free (its neighbours are used too)`;
  }
  if (v.kit === undefined) return null;
  if (!existsSync(v.kit)) return `the kit "${v.kit}" is not there`;
  // The kit's place in four package.json files is rewritten: only in a clone made for this.
  if (v.scratch !== true) {
    return "--kit rewrites the kit pin in this clone's package.json files: add --scratch in a scratch clone";
  }
  return null;
}

/** The checked review, or the sentence that says what to change. */
export function readReview(argv: readonly string[]): Review | string {
  const { values } = parse(argv);
  const screens = screensOf(values);
  const windows = windowsOf(values);
  const port = Number(values.port);
  const wrong = names(values, screens, windows) ?? places(values, port);
  if (wrong !== null) return wrong;
  return {
    kit: values.kit === undefined ? null : resolve(values.kit),
    screens,
    out: resolve(values.out ?? ''),
    port,
    windows,
    count: Number(values.count ?? 30),
    seed: values.seed ?? null,
  };
}
