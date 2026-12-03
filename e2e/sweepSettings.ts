/**
 * @file   e2e/sweepSettings.ts
 * @brief  What the screens sweep is told besides its screens: the sizes where a layout of this game
 *         switches, the result's floors, which checks and which screens a by-hand run walks.
 *
 * Responsibility: the values `e2e/screens.spec.ts` gives the kit's `sweep`, kept apart so the spec
 *                 stays within its line limit. `SK_SWEEP_CHECKS` is a comma list of probe, floors,
 *                 axe, contrast (the sweep workflow's input `checks`); `SK_SWEEP_ONLY` a comma list
 *                 of screen names; both empty or unset mean the full run, which the nightly run is.
 * Depends on:     @seasonal/kit/testing (types and `SWEEP_SIZES`)
 */
import { SWEEP_SIZES, type Check, type Size } from '@seasonal/kit/testing';

// Where a layout of this game switches, one size just below each switch (K129): width 700, the
// phone layout of the board, scoreboard and stage parts (board.css:165, scoreboard.css:80,
// stageParts.css:176), widths 640 and 480 (moments.css:19 and :180), and height 800 from width 900
// on (front.css:70, the case front's compact form). The default walk's sizes lie on the other
// side of each switch.
export const EDGES = [
  { width: 699, height: 844 },
  { width: 640, height: 844 },
  { width: 480, height: 844 },
  { width: 900, height: 800 },
];

// The result's first three placings are wholly in view at every size and at both root fonts, with
// and without the docked chat (kit K138, CHANGELOG 0.49.3, "Migration, per game"): the kit's rule
// for every game, so the decision is the kit's number and no owner decision of this game's own.
// At 16 px every size is floored. At 32 px the kit says three sizes do not fit (320x568, and the
// docked 320x568 and 1024x600) and the result scrolls to its rows there by design; the rows here
// (a label, a gem with its name, the owner and the case, in two lines or more) also do not fit at
// the sizes of NOT_WHOLE_AT_32, which the kit's floor of four rows of 44 px (css/frames.css:273-276)
// does not allow for: they are named, not floored, and reported (SC-N22 sheet).
export const NOT_WHOLE_AT_32 = ['1024x600', '390x844', '320x568', '699x844', '640x844', '480x844'];
const AT_32: Size[] = [...SWEEP_SIZES, ...EDGES].filter(
  (size) => !NOT_WHOLE_AT_32.includes(`${String(size.width)}x${String(size.height)}`),
);
export const RESULT_FLOORS = [
  { selector: '.result-winners li', least: 3, first: true, decision: 'K138', fonts: [16] },
  {
    selector: '.result-winners li',
    least: 3,
    first: true,
    decision: 'K138',
    fonts: [32],
    sizes: AT_32,
  },
];

// What the run checks (kit ADOPTION "The sweep's checks"); empty or unset, the full run.
const NAMED_CHECKS = process.env['SK_SWEEP_CHECKS'];
export const CHECKS: { checks?: Check[] } =
  NAMED_CHECKS === undefined || NAMED_CHECKS === ''
    ? {}
    : { checks: NAMED_CHECKS.split(',') as Check[] };

// Which screens a by-hand run walks, a narrowed re-check of one screen; unset, every screen. The
// pictures and the steps between still run.
export const ONLY = (process.env['SK_SWEEP_ONLY'] ?? '').split(',').filter((name) => name !== '');
