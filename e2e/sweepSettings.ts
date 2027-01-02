/**
 * @file   e2e/sweepSettings.ts
 * @brief  What the screens sweep is told besides its screens: the sizes where a layout of this game
 *         switches, the result's floors, which checks and which screens a by-hand run walks.
 *
 * Responsibility: the values `e2e/screens.spec.ts` gives the kit's `sweep`, kept apart so the spec
 *                 stays within its line limit. `SK_SWEEP_CHECKS` is a comma list of probe, floors,
 *                 axe, contrast (the sweep workflow's input `checks`); `SK_SWEEP_ONLY` a comma list
 *                 of screen names; both empty or unset mean the full run, which the nightly run is.
 * Depends on:     @seasonal/kit/testing (the `Check` type), ./windows.ts (`listFromEnv`)
 */
import type { Check } from '@seasonal/kit/testing';

import { listFromEnv } from './windows.js';

// Where a layout of this game switches, one size just below each switch (K129): width 700, the
// phone layout of the board, plaques and stage parts (the media queries of board.css, plaques.css,
// stageParts.css and moments.css); widths 640 and 480, narrow phone edges kept on purpose, no
// switch marks them any more; and 900x800, the narrowest PC, whose prize row takes two lines
// (plaques.css). The PC's height switches (the prize row's single line in plaques.css, the
// smaller gem in case.css and front.css) lie between the default walk's 1024x600 and 1280x720.
export const EDGES = [
  { width: 699, height: 844 },
  { width: 640, height: 844 },
  { width: 480, height: 844 },
  { width: 900, height: 800 },
];

// The result's first three placings are wholly in view at every size and at both root fonts, with
// and without the docked chat (kit K138 as amended: the kit measures their real row height, v0.50.1,
// and its sweep checks it itself): the kit's rule for every game, so the decision is the kit's
// number and no owner decision of this game's own. The placings are `li`, which the kit's default
// rows selector matches; the game names no size and no font.
export const RESULT_FLOORS = [
  { selector: '.winner-plaques li', least: 3, first: true, decision: 'K138' },
];

// What the run checks (kit ADOPTION "The sweep's checks"); empty or unset, the full run.
const NAMED_CHECKS = process.env['SK_SWEEP_CHECKS'];
export const CHECKS: { checks?: Check[] } =
  NAMED_CHECKS === undefined || NAMED_CHECKS === ''
    ? {}
    : { checks: NAMED_CHECKS.split(',') as Check[] };

// Which screens a by-hand run walks, a narrowed re-check of one screen; unset, every screen. The
// pictures and the steps between still run.
export const ONLY = listFromEnv('SK_SWEEP_ONLY');
