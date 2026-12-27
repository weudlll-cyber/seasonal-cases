/**
 * @file   e2e/ownerScreenNames.ts
 * @brief  The names of the screens `e2e/ownerScreens.spec.ts` pictures, in the order it takes them.
 *
 * Responsibility: one list, `OWNER_SCREENS`, which the spec types its pictures with (a name outside it does not
 *                 compile) and checks it has taken every one of (a name it never takes fails), and which the
 *                 review-pictures command (`tools/reviewPicturesArgs.ts`) accepts for `--screens`. No imports, so
 *                 the command reads it without Playwright.
 * Depends on:     nothing
 */
export const OWNER_SCREENS = [
  'registration-guest',
  'registration-organiser',
  'registration-player',
  'start-loading',
  'start-live',
  'stage-player',
  'stage-viewer',
  'stage-organiser',
  'opened-player',
  'owner-player',
  'owner-organiser',
  'owner-viewer',
  'stage-loading',
  'ceremony-end',
  'result',
  'result-organiser',
  'result-viewer',
  'start-ended',
] as const;

export type OwnerScreen = (typeof OWNER_SCREENS)[number];
