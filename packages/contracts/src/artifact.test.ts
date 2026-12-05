/**
 * @file   packages/contracts/src/artifact.test.ts
 * @brief  Tests the artifact images: the defaults by slot, an artifact's own image over the default,
 *         and the schema taking an artifact without one (no migration, D115).
 */
import { describe, expect, it } from 'vitest';

import { ARTIFACT_IMAGES, ArtifactSchema, defaultImage, imageOf } from './artifact.js';
import { PrizeArtifactSchema, SettingsSchema, DEFAULT_SETTINGS } from './settings.js';

describe('defaultImage', () => {
  it('gives the prize slots stone, key, crystal, acorn, blossom, sun, star, crown in order', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(defaultImage)).toEqual([
      'stone',
      'key',
      'crystal',
      'acorn',
      'blossom',
      'sun',
      'star',
      'crown',
    ]);
  });

  it('starts again after the eighth slot, and gives the leaf to no prize', () => {
    expect(defaultImage(9)).toBe('stone');
    expect(defaultImage(18)).toBe('key');
    expect(defaultImage(null)).toBe('leaf');
  });

  it('only names images of the fixed set', () => {
    for (let slot = 1; slot <= 20; slot += 1) expect(ARTIFACT_IMAGES).toContain(defaultImage(slot));
  });
});

describe('imageOf', () => {
  const artifact = { id: 'prize-2', name: 'Key', season: 'autumn' as const, prizeSlot: 2 };

  it("is the artifact's own image, or else the default of its slot", () => {
    expect(imageOf(artifact)).toBe('key');
    expect(imageOf({ ...artifact, image: 'bell' })).toBe('bell');
    expect(imageOf({ ...artifact, prizeSlot: null })).toBe('leaf');
  });

  it('is read from an artifact without an image, and refuses a name outside the set', () => {
    expect(ArtifactSchema.safeParse(artifact).success).toBe(true);
    expect(ArtifactSchema.safeParse({ ...artifact, image: 'bell' }).success).toBe(true);
    expect(ArtifactSchema.safeParse({ ...artifact, image: 'dragon' }).success).toBe(false);
  });

  it('is optional in the settings too: stored settings without it stay valid', () => {
    expect(PrizeArtifactSchema.safeParse({ name: 'Moon', season: 'winter' }).success).toBe(true);
    expect(SettingsSchema.safeParse(DEFAULT_SETTINGS).success).toBe(true);
    expect(SettingsSchema.safeParse({ ...DEFAULT_SETTINGS, blankImage: 'bell' }).success).toBe(
      true,
    );
    expect(SettingsSchema.safeParse({ ...DEFAULT_SETTINGS, blankImage: 'x' }).success).toBe(false);
  });
});
