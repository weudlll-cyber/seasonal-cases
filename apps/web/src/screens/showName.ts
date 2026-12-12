/**
 * @file   apps/web/src/screens/showName.ts
 * @brief  The name a show goes by in the lists (the lobby's "All shows", the admin's shows).
 *
 * Responsibility: one wording for one thing (D138): the show's own name, else its season ("Autumn show"), else
 *                 "Show". The list holds many shows, so no "next" or "last" here (the start card has those,
 *                 ./StartPage.tsx).
 * Depends on:     @sc/contracts (types)
 */
import type { ShowSummary } from '@sc/contracts';

export function showName(show: Pick<ShowSummary, 'name' | 'season'>): string {
  if (show.name !== '') return show.name;
  if (show.season === null) return 'Show';
  return `${show.season[0]?.toUpperCase() ?? ''}${show.season.slice(1)} show`;
}
