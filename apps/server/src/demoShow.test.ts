/**
 * @file   apps/server/src/demoShow.test.ts
 * @brief  The demo show: its hard cases, and that it plays itself from registration to the end.
 * Depends on:     vitest, @sc/application, @sc/domain, ./demoShow.js
 */
import { createShowService, memoryStore } from '@sc/application';
import { NAME_MAX } from '@sc/contracts';
import { seededRandom } from '@sc/domain';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DEMO_CASES, DEMO_OWNERS, DEMO_PLAYER_NAME, demoShow } from './demoShow.js';

const OLGA = { id: 'olga', name: 'Olga' };

function service() {
  let shows = 0;
  return createShowService({
    clock: { now: () => new Date().toISOString() },
    ids: { showId: () => `show-${String((shows += 1))}` },
    random: { secure: () => seededRandom('s'), seeded: seededRandom },
    store: memoryStore(),
  });
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('the demo show', () => {
  it('has owners with the longest allowed names, all sorting before the watching player', () => {
    const names = [...DEMO_OWNERS, DEMO_PLAYER_NAME];
    expect(names.map((n) => n.length)).toEqual(names.map(() => NAME_MAX));
    expect(new Set(names).size).toBe(DEMO_CASES);
    expect([...names].sort((a, b) => a.localeCompare(b, 'en')).at(-1)).toBe(DEMO_PLAYER_NAME);
  });

  it('plays itself from registration to the ended show, every case owned', () => {
    const shows = service();
    const demo = demoShow(shows, () => undefined);
    expect(demo.start(OLGA).ok).toBe(true);
    expect(demo.state().phase).toBe('registration');
    const seen = new Set<string>();
    for (let i = 0; i < 1000; i += 1) {
      vi.advanceTimersByTime(500);
      seen.add(demo.state().phase);
    }
    expect([...seen]).toEqual(['registration', 'stage', 'play', 'ceremony']);
    const model = shows.get(demo.state().showId ?? '');
    expect(model?.state).toBe('ended');
    expect(model?.owners?.every((o) => o !== null)).toBe(true);
  });

  it('hides the prizes where its seed says, the same seed the same way', () => {
    const sealed = (seed: string): string => {
      const shows = service();
      const demo = demoShow(shows, () => undefined, seed);
      demo.start(OLGA);
      for (let i = 0; i < 60; i += 1) {
        vi.advanceTimersByTime(1000);
        demo.state();
      }
      return JSON.stringify(shows.get(demo.state().showId ?? '')?.sealing?.assignment);
    };
    expect(sealed('night-1')).toBe(sealed('night-1'));
    expect(sealed('night-2')).not.toBe(sealed('night-1'));
  });

  it('stays in a part until a watcher has asked twice during it', () => {
    const demo = demoShow(service(), () => undefined);
    demo.start(OLGA);
    expect(demo.state().phase).toBe('registration');
    vi.advanceTimersByTime(600_000);
    // The second question, and only then the show goes on.
    expect(demo.state().phase).toBe('registration');
    vi.advanceTimersByTime(2000);
    expect(demo.state().phase).toBe('stage');
  });

  it('stops where a step is refused', () => {
    const shows = service();
    const log: string[] = [];
    const demo = demoShow(shows, (line) => log.push(line));
    demo.start(OLGA);
    shows.closeRegistration(demo.state().showId ?? '', OLGA.id);
    vi.advanceTimersByTime(600_000);
    expect(log).toHaveLength(1);
    expect(demo.state().phase).toBe('registration');
  });
});
