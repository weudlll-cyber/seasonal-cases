/**
 * @file   apps/web/src/account/Matches.tsx
 * @brief  `/matches` ("My matches", CONCEPT §3.5): the signed-in user's case in every show.
 *
 * Responsibility: one row per show with the case, whether it is owned or only asked for, and the
 *                 prize once its case is open (the server never sends it earlier), linking to the
 *                 result of an ended show. A failed read shows its sentence and a "Try again", not an empty list
 *                 (the kit's `useLoad` and `LoadState`, D210).
 * Depends on:     @sc/contracts (types), @sc/ui, @seasonal/kit/react, ../lib/*
 */
import type { Match, Me } from '@sc/contracts';
import { formatTime } from '@sc/ui';
import { LoadState, useLoad } from '@seasonal/kit/react';

import { api } from '../lib/base.js';
import { namesOf, useRecordedScreen } from '../lib/gameRead.js';
import { useAnswers } from '../lib/recordedApi.js';
import { Link } from '../lib/router.js';

function prizeText(match: Match): string {
  if (match.prize !== null) return match.prize;
  return match.owner ? 'Not opened yet' : 'Asked for; registration decides';
}

function MatchRows({ matches }: { readonly matches: readonly Match[] }) {
  if (matches.length === 0) {
    return <LoadState status="empty">You have not picked a case yet.</LoadState>;
  }
  return (
    <ul className="match-list">
      {matches.map((m) => (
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
  );
}

function MyMatches({ me }: { readonly me: Me }) {
  const load = useLoad(() => api<Match[]>('/me/matches'), me.id);
  // Recorded once the rows are read (../lib/gameRead.ts); the bench serves them back.
  useRecordedScreen(
    load.kind === 'ready' ? 'matches' : null,
    { answers: useAnswers(['/me/matches']) },
    {},
    namesOf(me.name),
  );
  return (
    <main className="page">
      <section className="sk-panel sk-panel--bare" aria-label="My matches">
        <h1>My matches</h1>
        {load.kind === 'loading' && <LoadState status="loading" />}
        {load.kind === 'failed' && (
          <LoadState status="failed" onRetry={load.retry}>
            {load.error}
          </LoadState>
        )}
        {load.kind === 'ready' && <MatchRows matches={load.value} />}
      </section>
    </main>
  );
}

export function Matches({ me }: { readonly me: Me | null }) {
  if (me === null) return <main className="page sk-panel">Sign in to see your matches.</main>;
  return <MyMatches me={me} />;
}
