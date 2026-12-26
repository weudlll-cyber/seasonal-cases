/**
 * @file   apps/web/src/screens/showName.ts
 * @brief  The words a show goes by on the screens: its name in the lists (the lobby's "All shows",
 *         the admin's shows) and its state (the start card and the lobby).
 *
 * Responsibility: one wording for one thing (D138): the show's own name, else its season ("Autumn show"), else
 *                 "Show". The list holds many shows, so no "next" or "last" here (the start card has those,
 *                 ./StartPage.tsx). The state reads the same wherever it stands.
 * Depends on:     @sc/contracts (types)
 */
import type { ShowSummary } from '@sc/contracts';

/** "Autumn show": the season in words. */
export const seasonShow = (season: string): string =>
  `${season[0]?.toUpperCase() ?? ''}${season.slice(1)} show`;

export function showName(show: Pick<ShowSummary, 'name' | 'season'>): string {
  if (show.name !== '') return show.name;
  if (show.season === null) return 'Show';
  return seasonShow(show.season);
}

const STATE_WORDS: Record<ShowSummary['state'], string> = {
  setup: 'Being prepared',
  registration: 'Registration open',
  sealed: 'Sealed: starts soon',
  live: 'Live now',
  ended: 'Ended',
};

/** The state in words; a closed registration stays in the state 'registration' until sealing. */
export function stateText(show: Pick<ShowSummary, 'state' | 'registrationOpen'>): string {
  if (show.state === 'registration' && !show.registrationOpen) return 'Registration closed';
  return STATE_WORDS[show.state];
}
