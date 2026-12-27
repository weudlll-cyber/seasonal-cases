/**
 * @file   e2e/sealSeam.ts
 * @brief  The one way both test servers fix a show's seal: the `random` option of `buildServer`.
 *
 * Responsibility: `sealSeam(always)` returns `random`, whose `secure` draws a seal from a seed: the next seed
 *                 `seedNext` was given (used once), else `always` (`SC_SEAL_SEED` of the server's environment: every
 *                 show), else chance as the real server has it. `./server.ts` passes `always` (the review pictures'
 *                 fixed hard states); `./websiteServer.ts` also offers `seedNext` through a route, since website
 *                 mode has no Quick Test (./stageSizes.spec.ts).
 * Depends on:     ../apps/server/src/index.ts
 */
import { RANDOM } from '../apps/server/src/index.js';

export function sealSeam(always: string | undefined) {
  let next: string | null = null;
  const secure = () => {
    const seed = next ?? (always === '' ? undefined : always);
    next = null;
    return seed === undefined ? RANDOM.secure() : RANDOM.seeded(seed);
  };
  return {
    random: { ...RANDOM, secure },
    seedNext: (seed: string): void => {
      next = seed;
    },
  };
}
