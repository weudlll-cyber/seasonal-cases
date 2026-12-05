/**
 * @file   apps/web/src/stage/variety.ts
 * @brief  The stage's variety, fixed per show and case: a case's model, its flight to the front and
 *         home, its way of opening and the speed factors of both (D116, D117).
 *
 * Responsibility: pure functions of (show id, case number, step), so every viewer of a show sees
 *                 the same case, the same flight and the same opening, and a reload shows them
 *                 again. The hash is FNV-1a over the show id, the case number and a salt; it is a
 *                 presentation choice only and knows nothing of the show's rules. The factors lie
 *                 between 0.65 and 1.35, so the show's `travelMs` and `openMs` stay the averages.
 *                 No randomness, no clock.
 * Depends on:     nothing
 */

/** How many case models there are (./CasePicture.tsx draws one per index). */
export const CASE_MODELS = 10;

export const FLIGHTS = ['arc', 'spin', 'hop', 'rise', 'flip'] as const;
export type Flight = (typeof FLIGHTS)[number];

export const OPENINGS = ['snap', 'slow', 'stuck'] as const;
export type Opening = (typeof OPENINGS)[number];

/** Which way of the show a flight takes: to the front, or home again. */
export type Leg = 'to' | 'home';

/** FNV-1a, 32 bit, of the show, the case and what the choice is for. */
export function hashOf(showId: string, caseNumber: number, salt: string): number {
  let h = 0x811c9dc5;
  for (const ch of `${showId}|${String(caseNumber)}|${salt}`) {
    h ^= ch.codePointAt(0) ?? 0;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** The case's model, 0 to `CASE_MODELS` - 1. */
export const modelOf = (showId: string, caseNumber: number): number =>
  hashOf(showId, caseNumber, 'model') % CASE_MODELS;

/** The flight of a leg: the leg is part of the salt, so the way home may differ from the way there. */
export const flightOf = (showId: string, caseNumber: number, leg: Leg): Flight =>
  FLIGHTS[hashOf(showId, caseNumber, `flight-${leg}`) % FLIGHTS.length] ?? 'arc';

export const openingOf = (showId: string, caseNumber: number): Opening =>
  OPENINGS[hashOf(showId, caseNumber, 'opening') % OPENINGS.length] ?? 'snap';

/** The factors' bounds: a duration varies from 0.65 to 1.35 times its average. */
export const FLIGHT_FACTOR_MIN = 0.65;
export const FLIGHT_FACTOR_MAX = 1.35;

/** A factor from 0.65 to 1.35 for a duration, by the hash of the choice it is for. */
export function factorOf(showId: string, caseNumber: number, salt: string): number {
  const share = (hashOf(showId, caseNumber, salt) % 1000) / 999;
  return FLIGHT_FACTOR_MIN + (FLIGHT_FACTOR_MAX - FLIGHT_FACTOR_MIN) * share;
}
