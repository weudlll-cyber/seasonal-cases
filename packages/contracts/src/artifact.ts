/**
 * @file   packages/contracts/src/artifact.ts
 * @brief  Artifacts and prize slots as they cross the wire (CONCEPT §3.1, §6).
 *
 * Responsibility: an artifact's identity, name, season colour, image (one of a fixed set, D115) and
 *                 the prize slot it stands for (null: no prize); a prize slot's number and its optional label; the words for
 *                 a prize, an owner, a winner and a number of things, so every screen and the
 *                 server say the same.
 * Depends on:     zod, ./show.js
 */
import { z } from 'zod';

import { SeasonSchema } from './show.js';

// 'all': the four seasons rotating (the main prize); 'none': no season colour.
export const ArtifactSeasonSchema = z.union([SeasonSchema, z.literal('all'), z.literal('none')]);
export type ArtifactSeason = z.infer<typeof ArtifactSeasonSchema>;

// The fixed set of artifact images (D115): silhouettes drawn by the web app in the artifact's season
// colour (apps/web/src/stage/artifactImages.ts). A name here and a drawing there stay in step.
// The first eight are the defaults of the prize slots, the leaf is the blank artifact's, the rest are
// for choosing.
const PRIZE_IMAGE_NAMES = [
  'stone',
  'key',
  'crystal',
  'acorn',
  'blossom',
  'sun',
  'star',
  'crown',
] as const;
const OTHER_IMAGE_NAMES = ['leaf', 'snowflake', 'moon', 'bell'] as const;
export const ARTIFACT_IMAGES = [...PRIZE_IMAGE_NAMES, ...OTHER_IMAGE_NAMES] as const;
export const ArtifactImageSchema = z.enum(ARTIFACT_IMAGES);
export type ArtifactImage = z.infer<typeof ArtifactImageSchema>;

// The prize slots in order take these (then again from the first); an artifact without a prize takes
// the leaf (D115). An artifact's own `image` replaces the default; a missing one is the default, so
// no stored show or setting needs a migration.
const PRIZE_IMAGES: readonly ArtifactImage[] = PRIZE_IMAGE_NAMES;

/** The default image for a prize slot (1, 2, …), or the leaf for no prize (null). */
export const defaultImage = (prizeSlot: number | null): ArtifactImage =>
  prizeSlot === null ? 'leaf' : (PRIZE_IMAGES[(prizeSlot - 1) % PRIZE_IMAGES.length] ?? 'leaf');

export const ArtifactSchema = z.object({
  id: z.string(),
  name: z.string(),
  season: ArtifactSeasonSchema,
  prizeSlot: z.number().int().min(1).nullable(),
  image: ArtifactImageSchema.optional(),
});
export type Artifact = z.infer<typeof ArtifactSchema>;

/** The image an artifact is drawn with: its own, or the default of its slot. */
export const imageOf = (artifact: Pick<Artifact, 'image' | 'prizeSlot'>): ArtifactImage =>
  artifact.image ?? defaultImage(artifact.prizeSlot);

// The label is shown as typed; an empty one is shown as "Prize <slot>" (CONCEPT §3.1).
export const PrizeSlotSchema = z.object({
  slot: z.number().int().min(1),
  label: z.string(),
});
export type PrizeSlot = z.infer<typeof PrizeSlotSchema>;

/**
 * How every screen names a prize: "Prize 2" without a label, "Prize 1 · Gold" with one. The slot
 * is named once; a label that only repeats "Prize n" counts as none (SC-N3 piece 1).
 */
export function prizeName(slot: number, label: string): string {
  const own = label.trim();
  const plain = `Prize ${String(slot)}`;
  return own === '' || own === plain ? plain : `${plain} · ${own}`;
}

/** A prize slot's name (`prizeName`). */
export const prizeTitle = (slot: PrizeSlot): string => prizeName(slot.slot, slot.label);

/** "1 prize", "2 prizes": a number with its noun, whose plural takes an "s". */
export function counted(n: number, noun: string): string {
  return `${String(n)} ${noun}${n === 1 ? '' : 's'}`;
}

/**
 * How every screen names a case's owner: the name, or "Unclaimed" for a case nobody claimed
 * (DECISIONS D34; real shows get no bots).
 */
export const ownerText = (name: string | null): string => name ?? 'Unclaimed';

/** How every screen names a prize's winner: the owner, or "not won" in an unclaimed case (D34). */
export const winnerText = (name: string | null): string => name ?? 'not won';
