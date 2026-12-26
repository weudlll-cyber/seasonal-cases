/**
 * @file   packages/domain/src/setup.test.ts
 * @brief  Tests the setup limits, the prize slots and the artifact table from the settings.
 */
import { describe, expect, it } from 'vitest';

import { CASES_RANGE, DEFAULT_SETTINGS, SHOW_NAME_MAX } from '@sc/contracts';

import { artifactTable, prizeSlots, setupProblem } from './setup.js';

describe('setupProblem', () => {
  it('accepts the edges of the limits', () => {
    const { min, max } = CASES_RANGE;
    expect(setupProblem({ cases: min, winners: 1 })).toBeNull();
    expect(setupProblem({ cases: max, winners: max, labels: ['a'] })).toBeNull();
  });

  it('refuses too few or too many cases and fractions', () => {
    expect(setupProblem({ cases: CASES_RANGE.min - 1, winners: 1 })).toMatch(/cases/);
    expect(setupProblem({ cases: CASES_RANGE.max + 1, winners: 1 })).toMatch(/cases/);
    expect(setupProblem({ cases: 2.5, winners: 1 })).toMatch(/cases/);
  });

  it('refuses no winners, more winners than cases, and more labels than winners', () => {
    expect(setupProblem({ cases: 5, winners: 0 })).toMatch(/winners/);
    expect(setupProblem({ cases: 5, winners: 6 })).toMatch(/winners/);
    expect(setupProblem({ cases: 5, winners: 1.5 })).toMatch(/winners/);
    expect(setupProblem({ cases: 5, winners: 1, labels: ['a', 'b'] })).toMatch(/labels/);
  });

  it('accepts a show name of the longest length and refuses a longer one (D137)', () => {
    expect(setupProblem({ cases: 5, winners: 1, name: 'x'.repeat(SHOW_NAME_MAX) })).toBeNull();
    expect(setupProblem({ cases: 5, winners: 1, name: 'x'.repeat(SHOW_NAME_MAX + 1) })).toMatch(
      /name/,
    );
  });
});

describe('prizeSlots', () => {
  it('numbers the slots from 1 and keeps empty labels empty', () => {
    expect(prizeSlots(3, [' Gold ', ''])).toEqual([
      { slot: 1, label: 'Gold' },
      { slot: 2, label: '' },
      { slot: 3, label: '' },
    ]);
  });
});

describe('artifactTable', () => {
  it('follows the order of the settings, then relics, with the blank apart (CONCEPT §6)', () => {
    const { prizes, blank } = artifactTable(DEFAULT_SETTINGS, 8, 'winter');
    expect(prizes.map((p) => p.name)).toEqual([
      'Halving Stone',
      'Season Key',
      'Winter Crystal',
      'Spring Seed',
      'Summer Flame',
      'Ancient Leaf',
      'Relic #7',
      'Relic #8',
    ]);
    expect(prizes.map((p) => p.season)).toEqual([
      'all',
      'autumn',
      'winter',
      'spring',
      'summer',
      'autumn',
      'winter',
      'winter',
    ]);
    expect(prizes.map((p) => p.prizeSlot)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(blank).toEqual({ id: 'blank', name: 'Fallen Leaf', season: 'winter', prizeSlot: null });
  });

  it('takes names from the settings, not from the code', () => {
    const settings = {
      prizeArtifacts: [{ name: 'Moon', season: 'current' as const }],
      relicName: 'Shard {n}',
      blankName: 'Dust',
    };
    const { prizes, blank } = artifactTable(settings, 2, 'spring');
    expect(prizes.map((p) => [p.name, p.season])).toEqual([
      ['Moon', 'spring'],
      ['Shard 2', 'spring'],
    ]);
    expect(blank.name).toBe('Dust');
  });

  it("carries an artifact's own image into the table, and none where the setting has none (D115)", () => {
    const settings = {
      prizeArtifacts: [
        { name: 'Moon', season: 'current' as const, image: 'moon' as const },
        { name: 'Shard', season: 'current' as const },
      ],
      relicName: 'Shard {n}',
      blankName: 'Dust',
      blankImage: 'bell' as const,
    };
    const { prizes, blank } = artifactTable(settings, 3, 'spring');
    expect(prizes.map((p) => p.image)).toEqual(['moon', undefined, undefined]);
    expect('image' in (prizes[1] ?? {})).toBe(false);
    expect(blank.image).toBe('bell');
    expect(
      'image' in artifactTable({ ...settings, blankImage: undefined }, 1, 'spring').blank,
    ).toBe(false);
  });
});
