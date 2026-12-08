/**
 * @file   apps/web/src/stage/stageWay.ts
 * @brief  The stage's dev-only way for the smaller PC sizes (SC-N43), for the owner to choose from pictures.
 *
 * Responsibility: `stageWay` says which way the PC plan takes where the template's band between the rows is
 *                 too short for the back row's plates and the front row's half-open lids (BACKLOG 106):
 *                 "template" (today's plan, the default and the only one in a production build), "part"
 *                 (the rows' lines part as far as needed, ./rowsWays.ts) or "above" (the back row's plates
 *                 stand over their cases). Set in development with `localStorage['sc-stage-way']`. A
 *                 production build replaces `import.meta.env.DEV` with false, so only "template" is left.
 * Depends on:     vite (import.meta.env.DEV)
 */

export type StageWay = 'template' | 'part' | 'above';

export const STAGE_WAY_KEY = 'sc-stage-way';

/** The way set for this browser in development; "template" otherwise. */
export function stageWay(): StageWay {
  if (!import.meta.env.DEV || typeof localStorage === 'undefined') return 'template';
  const set = localStorage.getItem(STAGE_WAY_KEY);
  return set === 'part' || set === 'above' ? set : 'template';
}
