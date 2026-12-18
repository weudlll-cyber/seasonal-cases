/**
 * @file   e2e/playSeed.ts
 * @brief  The seed the played match's demo show is sealed from (DECISIONS D178).
 *
 * Responsibility: one seed for the test server (./server.ts) and the played match (./play.spec.ts).
 *                 The nightly run takes one of its own per night, the same in all four parts, from
 *                 GitHub's run id; every other run takes the fixed one. `SC_PLAY_SEED` names a seed,
 *                 to play a night's case again.
 * Depends on:     the environment (`SC_PLAY_SEED`; `SK_PLAY_SET`, `GITHUB_RUN_ID` from the kit's
 *                 play workflow)
 */
const { SC_PLAY_SEED, SK_PLAY_SET, GITHUB_RUN_ID } = process.env;

const nightly =
  SK_PLAY_SET === 'night' && GITHUB_RUN_ID !== undefined ? `night-${GITHUB_RUN_ID}` : undefined;

export const PLAY_SEED = SC_PLAY_SEED ?? nightly ?? 'demo-show';
