/**
 * @file   tools/reviewPictures.test.ts
 * @brief  Holds the command line of `pnpm review:pictures` to its rules.
 *
 * Responsibility: a good command line takes the owner's three windows and 30 cases; a wrong name, count, port or a
 *                 kit without `--scratch` is refused with a sentence. The screen names, the windows and the ports
 *                 are the e2e lists themselves (`e2e/ownerScreenNames.ts`, `ownerWindows.ts`, `portScheme.ts`), so no
 *                 test holds copies together.
 * Depends on:     vitest, ./reviewPicturesArgs.ts, ../e2e/ownerWindows.ts, ../e2e/portScheme.ts
 */
import { describe, expect, it } from 'vitest';

import { OWNER_WINDOWS } from '../e2e/ownerWindows.js';
import { stackPorts } from '../e2e/portScheme.js';
import { readReview } from './reviewPicturesArgs.js';

describe('review pictures', () => {
  it('takes a good command line and fills in the three windows and 30 cases', () => {
    const review = readReview(['--screens', 'result,start-live', '--out', 'x', '--port', '5600']);
    expect(review).toMatchObject({ screens: ['result', 'start-live'], count: 30, kit: null });
    expect(typeof review === 'object' && review.windows).toEqual(OWNER_WINDOWS.map((w) => w.name));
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
    expect(Object.values(stackPorts(5480))).toEqual([5480, 3980, 3990, 5485]);
  });
});
