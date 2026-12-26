/**
 * @file   apps/web/src/account/Matches.tsx
 * @brief  `/matches` ("My matches", CONCEPT §3.5): the signed-in user's case in every show.
 *
 * Responsibility: one row per show with the case, whether it is owned or only asked for, and the
 *                 prize once its case is open (the server never sends it earlier), linking to the
 *                 result of an ended show. A failed read shows its sentence, not an empty list
 *                 (`useApi`, D210).
 * Depends on:     react, @sc/contracts (types), @sc/ui, ../lib/*
 */
import type { Match, Me } from '@sc/contracts';
import { formatTime } from '@sc/ui';

import { Link } from '../lib/router.js';
import { useApi } from '../lib/useApi.js';

function prizeText(match: Match): string {
  if (match.prize !== null) return match.prize;
  return match.owner ? 'Not opened yet' : 'Asked for; registration decides';
}

export function Matches({ me }: { me: Me | null }) {
  const { data: matches, error } = useApi<Match[]>(me === null ? null : '/me/matches', me?.id);
  if (me === null) return <main className="page sk-panel">Sign in to see your matches.</main>;
  return (
    <main className="page">
      <section className="sk-panel" aria-label="My matches">
        <h1>My matches</h1>
        {error !== null && <p role="alert">{error}</p>}
        {matches?.length === 0 && <p>You have not picked a case yet.</p>}
        <ul className="match-list">
          {(matches ?? []).map((m) => (
            <li key={m.showId}>
              <span>{formatTime(m.createdAt)}</span>
              <span>Case {m.caseNumber}</span>
              <span>{prizeText(m)}</span>
              {m.state === 'ended' && (
                <Link to={`/results/${m.showId}`} className="tap">
                  Result
                </Link>
              )}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
