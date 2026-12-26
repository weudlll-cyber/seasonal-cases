/**
 * @file   packages/domain/src/setup.ts
 * @brief  A show's setup: the limits of N and W, the prize slots and the artifact table.
 *
 * Responsibility: say whether a setup is valid and, if not, why (CONCEPT §3.1); build the
 *                 artifact table from the settings (CONCEPT §6).
 * Depends on:     @sc/contracts, ./settings.js (types)
 */
import {
  CASES_RANGE,
  SHOW_NAME_MAX,
  WINNERS_MIN,
  type Artifact,
  type PrizeSlot,
  type Season,
} from '@sc/contracts';

import type { ShowSettings } from './settings.js';

export interface SetupInput {
  readonly cases: number;
  readonly winners: number;
  readonly labels?: readonly string[];
  readonly name?: string;
}

/** The first reason the setup is invalid, or null when it is valid. */
export function setupProblem({
  cases,
  winners,
  labels = [],
  name = '',
}: SetupInput): string | null {
  if (!Number.isInteger(cases) || cases < CASES_RANGE.min || cases > CASES_RANGE.max) {
    return `cases must be a whole number from ${String(CASES_RANGE.min)} to ${String(CASES_RANGE.max)}`;
  }
  if (!Number.isInteger(winners) || winners < WINNERS_MIN || winners > cases) {
    return `winners must be a whole number from ${String(WINNERS_MIN)} to the number of cases`;
  }
  if (labels.length > winners) return 'there are more prize labels than winners';
  if (name.length > SHOW_NAME_MAX) {
    return `the show's name has at most ${String(SHOW_NAME_MAX)} characters`;
  }
  return null;
}

/** Slots 1…W, each with its label or '' (shown as "Prize n"). */
export function prizeSlots(winners: number, labels: readonly string[]): PrizeSlot[] {
  return Array.from({ length: winners }, (_, i) => ({
    slot: i + 1,
    label: (labels[i] ?? '').trim(),
  }));
}

export interface ArtifactTable {
  readonly prizes: readonly Artifact[];
  readonly blank: Artifact;
}

// The id of the k-th blank artifact in a sealing; all blanks share the table's blank entry.
export const BLANK_ID = 'blank';
export const blankId = (k: number): string => `${BLANK_ID}-${String(k)}`;
export const prizeId = (slot: number): string => `prize-${String(slot)}`;

/** The prize artifacts for slots 1…W and the blank, from the settings. */
export function artifactTable(
  settings: Pick<ShowSettings, 'prizeArtifacts' | 'relicName' | 'blankName' | 'blankImage'>,
  winners: number,
  season: Season,
): ArtifactTable {
  const prizes = Array.from({ length: winners }, (_, i): Artifact => {
    const slot = i + 1;
    const setting = settings.prizeArtifacts[i];
    const name = setting?.name ?? settings.relicName.replace('{n}', String(slot));
    const own = setting?.season ?? 'current';
    const image = setting?.image === undefined ? {} : { image: setting.image };
    return {
      id: prizeId(slot),
      name,
      season: own === 'current' ? season : own,
      prizeSlot: slot,
      ...image,
    };
  });
  const blank: Artifact = {
    id: BLANK_ID,
    name: settings.blankName,
    season,
    prizeSlot: null,
    ...(settings.blankImage === undefined ? {} : { image: settings.blankImage }),
  };
  return { prizes, blank };
}
