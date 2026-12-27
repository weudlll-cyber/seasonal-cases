/**
 * @file   apps/web/src/stage/rowsTypes.ts
 * @brief  The types the PC's row plan and the studio screen's room share.
 *
 * Responsibility: `RowsInput` (what the plan needs of the screen), `ScreenStep` (how the studio screen stands, D135)
 *                 and `Limit` (why the cases are the size they are, D133). Types only: ./rowsPlan.ts plans with
 *                 them, ./rowsScreen.ts reads the screen's room from them, and neither imports the other.
 * Depends on:     ./frontBox.js (type)
 */
import type { FrontParts } from './frontBox.js';

/** How the studio screen stands (D135): `full` as in the template (bottom 0.26 H least, 0.30 H most), `lower`
 * down to half its full height (D143), `out` not drawn (the wall, lights and side walls stay). */
export type ScreenStep = 'full' | 'lower' | 'out';

/** Why the cases are the size they are (D133, D135): `rule` the template's rule with the screen as in the
 * template; `screen-lower` and `screen-out` the rule kept by the screen yielding; `plates` the cases below the
 * rule after the screen left (the plates, ajar lids and front case need more room than the rule leaves). */
export type Limit = 'rule' | 'screen-lower' | 'screen-out' | 'plates';

/** What the plan needs of the screen, px. */
export interface RowsInput {
  readonly width: number;
  readonly height: number;
  readonly fontPx: number;
  readonly fit: number;
  readonly ratio: number;
  // The front case's text parts and the owner tag's box (./frontGhost.ts measures them).
  readonly parts: FrontParts;
  // How far the screen has yielded in this plan (D135, ./rowsSearch.ts tries them in turn); 'full' where absent.
  readonly step?: ScreenStep;
  // Levels more for a staggered row: the one re-plan where a plate found none free (./plateStand.ts).
  readonly extra?: number;
}
