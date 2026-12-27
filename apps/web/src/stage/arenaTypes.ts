/**
 * @file   apps/web/src/stage/arenaTypes.ts
 * @brief  The type the arena's plan and the standing plates share.
 *
 * Responsibility: `PlateGround` is what one plan gives the plates (./useArenaLayout.ts makes it, the plates of
 *                 ./useStandingPlates.ts stand on it). Types only, so the two hooks do not import each other
 *                 both ways.
 * Depends on:     ./plateStand.js, ./plates.js, ./spots.js (types)
 */
import type { Ground } from './plateStand.js';
import type { Room } from './plates.js';
import type { Spot } from './spots.js';

/** What one plan gives the plates: its spots and walls, the box and its planned levels. */
export interface PlateGround {
  readonly spots: readonly Spot[];
  readonly box: Ground['box'];
  readonly room: Room;
  readonly levels: readonly number[];
  readonly widest: number;
}
