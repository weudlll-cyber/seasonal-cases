/**
 * @file   e2e/quickTestSealing.ts
 * @brief  Which case holds which artifact for a Quick Test seed.
 *
 * Responsibility: runs the same Quick Test in memory: the seed reproduces the sealing (CONCEPT §8), so a test can
 *                 aim at the main prize without reading anything the client receives.
 * Depends on:     @sc/application, @sc/domain
 */
import { createShowService, memoryStore } from '@sc/application';
import { seededRandom } from '@sc/domain';

/** Case number → sealed artifact id of a Quick Test with this seed and setup. */
export function quickTestSealing(
  seed: string,
  cases: number,
  winners: number,
): Map<string, number> {
  let tick = 0;
  const shows = createShowService({
    clock: { now: () => new Date(Date.UTC(2026, 10, 21, 20, 0, tick++)).toISOString() },
    ids: { showId: () => 'replay' },
    random: {
      secure: () => {
        throw new Error('the replay uses the seed only');
      },
      seeded: seededRandom,
    },
    store: memoryStore(),
  });
  const outcome = shows.quickTest(
    { cases, winners, labels: [], seed },
    { id: 'replay', name: 'replay' },
  );
  if (!outcome.ok) throw new Error(outcome.error);
  const byArtifact = new Map<string, number>();
  for (const e of outcome.model.sealing?.assignment ?? [])
    byArtifact.set(e.artifactId, e.caseNumber);
  return byArtifact;
}
