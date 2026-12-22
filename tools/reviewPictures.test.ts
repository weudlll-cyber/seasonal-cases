/**
 * @file   tools/reviewPictures.test.ts
 * @brief  Holds `pnpm review:pictures` to what the owner-screens spec writes, and its command line to its rules.
 *
 * Responsibility: the screen names the command accepts are exactly the names `e2e/ownerScreens.spec.ts` pictures
 *                 (a name added there and not here, or the other way round, fails); the windows are the owner's
 *                 three; a wrong name, count, port or a kit without `--scratch` is refused with a sentence.
 * Depends on:     vitest, node:fs, ./reviewPicturesArgs.ts
 */
import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { portsOf, readReview, SCREENS, WINDOW_NAMES } from './reviewPicturesArgs.js';

const SPEC = readFileSync(new URL('../e2e/ownerScreens.spec.ts', import.meta.url), 'utf8');
const WINDOWS = readFileSync(new URL('../e2e/windows.ts', import.meta.url), 'utf8');

describe('review pictures', () => {
  it('names the screens the owner-screens spec writes', () => {
    const written = [...SPEC.matchAll(/(?:shoot|loading)\(.*?, '([a-z]+(?:-[a-z]+)*)'\);/g)].map(
      (m) => m[1],
    );
    expect([...SCREENS].sort()).toEqual([...new Set(written)].sort());
  });

  it("names the owner's three windows", () => {
    expect(WINDOWS).toContain('named(1280, 630, 1.5), named(1279, 663, 1.5)');
    expect(WINDOWS).toContain('named(390, 844, 1)');
    expect([...WINDOW_NAMES]).toEqual(['1280x630@1.5', '1279x663@1.5', '390x844']);
  });

  it('takes a good command line and fills in the three windows and 30 cases', () => {
    const review = readReview(['--screens', 'result,start-live', '--out', 'x', '--port', '5600']);
    expect(review).toMatchObject({ screens: ['result', 'start-live'], count: 30, kit: null });
    expect(typeof review === 'object' && review.windows).toEqual([...WINDOW_NAMES]);
  });

  it.each([
    [['--screens', 'nope', '--out', 'x', '--port', '5600'], 'unknown screen'],
    [['--screens', 'result', '--port', '5600'], '--out'],
    [['--screens', 'result', '--out', 'x', '--port', 'abc'], '--port'],
    [['--screens', 'result', '--out', 'x', '--port', '5600', '--windows', '1x1'], 'unknown window'],
    [['--screens', 'result', '--out', 'x', '--port', '5600', '--count', '7'], '--count'],
    [['--screens', 'result', '--out', 'x', '--port', '5600', '--kit', 'package.json'], '--scratch'],
    [['--screens', 'result', '--out', 'x', '--port', '5600', '--kit', 'nowhere.tgz'], 'not there'],
  ])('refuses %j', (argv, said) => {
    expect(readReview(argv)).toEqual(expect.stringContaining(said));
  });

  it('uses four ports beside the one given', () => {
    expect(portsOf(5480)).toEqual([5480, 3980, 3990, 5485]);
  });
});
