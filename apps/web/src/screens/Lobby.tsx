/**
 * @file   apps/web/src/screens/Lobby.tsx
 * @brief  The lobby on the start page: every show, newest first, with the way to it.
 *
 * Responsibility: one line per show with its name, state, cases, prizes and date (DECISIONS D24, D138). The
 *                 stage follows the current show, so a sealed or live show links to the stage and
 *                 an ended one to its result. The current show's own row reads the same live view as the
 *                 start card, so both change together; the list is read again whenever that show changes. The list grows
 *                 with the shows, so it scrolls inside its own box, the kit's ScrollBox (D137), and the
 *                 start page keeps to its window; its panel is never lower than two of its rows (D141).
 * Depends on:     react, @sc/contracts, @sc/ui, ../lib/*
 */
import { counted, type PublicShowView, type ShowSummary } from '@sc/contracts';
import { ScrollBox, useScrollTabStop } from '@seasonal/kit/react';
import { formatTime, useLeastRows } from '@sc/ui';
import { useEffect, useRef, useState } from 'react';

import { api } from '../lib/base.js';
import { Link } from '../lib/router.js';
import { showName } from './showName.js';

// The state in the words of the start card (./StartPage.tsx), so one thing has one name on every screen.
const STATE_WORDS: Record<ShowSummary['state'], string> = {
  setup: 'Being prepared',
  registration: 'Registration open',
  sealed: 'Sealed: starts soon',
  live: 'Live now',
  ended: 'Ended',
};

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

/** The listed shows, the current one as its live view says (what the list's read may not say yet). */
function asLive(shows: ShowSummary[], current: PublicShowView | null): ShowSummary[] {
  if (current === null) return shows;
  const { id, name, state, caseCount, winnerCount } = current;
  return shows.map((s) => (s.id === id ? { ...s, name, state, caseCount, winnerCount } : s));
}

export function Lobby({ current }: { current: PublicShowView | null }) {
  const [listed, setShows] = useState<ShowSummary[]>([]);
  const shows = asLive(listed, current);
  const signature = current === null ? '' : `${current.id}:${current.state}`;
  const listBox = useScrollTabStop(undefined, 'All shows');
  const panel = useRef<HTMLElement>(null);
  useLeastRows(panel, shows.length);
  useEffect(() => {
    api<ShowSummary[]>('/shows')
      .then(setShows)
      .catch(() => undefined);
  }, [signature]);
  if (shows.length === 0) return null;
  return (
    <section className="sk-panel lobby" aria-label="All shows" ref={panel}>
      <h2>All shows</h2>
      <ScrollBox className="lobby-scroll" boxRef={listBox} wholeRows>
        <ul className="lobby-list">
          {shows.map((s) => (
            <li key={s.id}>
              <strong>{showName(s)}</strong>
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
