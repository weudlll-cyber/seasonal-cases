/**
 * @file   apps/web/src/screens/Lobby.tsx
 * @brief  The lobby on the start page: every show, newest first, with the way to it.
 *
 * Responsibility: one line per show with its name, state, cases, prizes and date (DECISIONS D24, D138). The
 *                 stage follows the current show, so a sealed or live show links to the stage and
 *                 an ended one to its result. The current show's own row reads the same live view as the
 *                 start card, so both change together; the list is read again whenever that show changes. The list grows
 *                 with the shows, so it scrolls inside its own box, the kit's ScrollBox (D137), and the
 *                 start page keeps to its window; its panel is never lower than three of its rows (D211,
 *                 the kit's least rows; a half row at the box's edge is normal). A failed read of the list shows its sentence (`useApi`, D210).
 * Depends on:     react, @seasonal/kit/react, @sc/contracts, @sc/ui, ../lib/*
 */
import { counted, type PublicShowView, type ShowSummary } from '@sc/contracts';
import { LoadState, ScrollBox, useLeastRows, useScrollTabStop } from '@seasonal/kit/react';
import { formatTime } from '@sc/ui';

import { Link } from '../lib/router.js';
import { useApi } from '../lib/useApi.js';
import { showName, stateText } from './showName.js';

function Way({ show }: { show: ShowSummary }) {
  if (show.state === 'ended') return <Link to={`/results/${show.id}`}>Result</Link>;
  if (show.state === 'sealed' || show.state === 'live') return <Link to="/show">Stage</Link>;
  return null;
}

/** The listed shows, the current one as its live view says (what the list's read may not say yet). */
function asLive(shows: ShowSummary[], current: PublicShowView | null): ShowSummary[] {
  if (current === null) return shows;
  const { id, name, state, registrationOpen, caseCount, winnerCount } = current;
  const live = { name, state, registrationOpen, caseCount, winnerCount };
  return shows.map((s) => (s.id === id ? { ...s, ...live } : s));
}

export function Lobby({ current }: { current: PublicShowView | null }) {
  const signature = current === null ? '' : `${current.id}:${current.state}`;
  const { data: listed, error, reload } = useApi<ShowSummary[]>('/shows', signature);
  const shows = asLive(listed ?? [], current);
  const listBox = useScrollTabStop(undefined, 'All shows');
  // The kit's rule for a list (D211): its first three rows stay whole, the rest scrolls in the box.
  const floor = useLeastRows(3);
  if (shows.length === 0) {
    return error === null ? null : (
      <LoadState status="failed" onRetry={reload}>
        {error}
      </LoadState>
    );
  }
  return (
    <section className="sk-panel lobby" aria-label="All shows" ref={floor}>
      <h2>All shows</h2>
      {error !== null && (
        <LoadState status="failed" onRetry={reload}>
          {error}
        </LoadState>
      )}
      <ScrollBox className="lobby-scroll" boxRef={listBox}>
        <ul className="lobby-list sk-dense-list">
          {shows.map((s) => (
            <li key={s.id}>
              <strong>{showName(s)}</strong>
              <span data-sk-volatile>{formatTime(s.createdAt)}</span>
              <span>{stateText(s)}</span>
              <span>
                {counted(s.caseCount, 'case')} · {counted(s.winnerCount, 'prize')}
              </span>
              <Way show={s} />
            </li>
          ))}
        </ul>
      </ScrollBox>
    </section>
  );
}
