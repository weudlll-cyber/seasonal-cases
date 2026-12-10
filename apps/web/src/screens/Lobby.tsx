/**
 * @file   apps/web/src/screens/Lobby.tsx
 * @brief  The lobby on the start page: every show, newest first, with the way to it.
 *
 * Responsibility: one line per show with its name, state, cases, prizes and date (DECISIONS D24, D138). The
 *                 stage follows the current show, so a sealed or live show links to the stage and
 *                 an ended one to its result. Read again whenever the current show changes. The list grows
 *                 with the shows, so it scrolls inside its own box, the kit's ScrollBox (D137), and the
 *                 start page keeps to its window.
 * Depends on:     react, @sc/contracts, @sc/ui, ../lib/*
 */
import { counted, type ShowSummary } from '@sc/contracts';
import { ScrollBox, useScrollTabStop } from '@seasonal/kit/react';
import { formatTime } from '@sc/ui';
import { useEffect, useState } from 'react';

import { api } from '../lib/base.js';
import { Link } from '../lib/router.js';

// The state in the words of the start card (./StartPage.tsx), so one thing has one name on every screen.
const STATE_WORDS: Record<ShowSummary['state'], string> = {
  setup: 'Being prepared',
  registration: 'Registration open',
  sealed: 'Sealed: starts soon',
  live: 'Live now',
  ended: 'Ended',
};

/** A show's name in the list (D138): its own name, else its season ("Autumn show"); the list holds many shows, so
 * no "next" or "last" here (the start card has those, ./StartPage.tsx). */
function nameOf(show: ShowSummary): string {
  if (show.name !== '') return show.name;
  if (show.season === null) return 'Show';
  return `${show.season[0]?.toUpperCase() ?? ''}${show.season.slice(1)} show`;
}

function Way({ show }: { show: ShowSummary }) {
  if (show.state === 'ended')
    return (
      <Link to={`/results/${show.id}`} className="tap">
        Result
      </Link>
    );
  if (show.state === 'sealed' || show.state === 'live')
    return (
      <Link to="/show" className="tap">
        Stage
      </Link>
    );
  return null;
}

export function Lobby({ signature }: { signature: string }) {
  const [shows, setShows] = useState<ShowSummary[]>([]);
  const listBox = useScrollTabStop(undefined, 'All shows');
  useEffect(() => {
    api<ShowSummary[]>('/shows')
      .then(setShows)
      .catch(() => undefined);
  }, [signature]);
  if (shows.length === 0) return null;
  return (
    <section className="sk-panel lobby" aria-label="All shows">
      <h2>All shows</h2>
      <ScrollBox className="lobby-scroll" boxRef={listBox}>
        <ul className="lobby-list">
          {shows.map((s) => (
            <li key={s.id}>
              <strong>{nameOf(s)}</strong>
              <span data-sk-volatile>{formatTime(s.createdAt)}</span>
              <span>{STATE_WORDS[s.state]}</span>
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
