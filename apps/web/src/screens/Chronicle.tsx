/**
 * @file   apps/web/src/screens/Chronicle.tsx
 * @brief  `/chronicle`: the past shows with their winners and prizes (CONCEPT §3.5).
 *
 * Responsibility: one card per ended show, newest first: when it ended, its winners (prize,
 *                 artifact, owner with their player figure, D128, case) and its proof
 *                 (commitment, verified), with the way to its full result. Everything comes from the server's chronicle, which holds only ended
 *                 shows, so nothing here was ever hidden. A failed read shows its sentence, not
 *                 "No show has ended yet" (`useApi`, D210).
 * Depends on:     react, @sc/contracts (types), @sc/ui, ../lib/* (PlayerFigure among them),
 *                 ../stage/ArtifactEmblem.js
 */
import { prizeName, winnerText, type ChronicleEntry } from '@sc/contracts';
import { formatTime, shortCommitment } from '@sc/ui';

import { PlayerFigure } from '../lib/PlayerFigure.js';
import { Link } from '../lib/router.js';
import { useApi } from '../lib/useApi.js';
import { ArtifactEmblem } from '../stage/ArtifactEmblem.js';

function Entry({ entry }: { entry: ChronicleEntry }) {
  // The show's own name leads where it has one (D137); else the date alone, as before.
  const title =
    entry.name === '' ? formatTime(entry.endedAt) : `${entry.name} · ${formatTime(entry.endedAt)}`;
  return (
    <article className="sk-panel chronicle-entry" aria-label={`Show of ${title}`}>
      <h2>{title}</h2>
      <ol className="chronicle-winners">
        {entry.winners.map((w) => (
          <li key={w.slot}>
            <span className="result-slot">{prizeName(w.slot, w.label)}</span>
            <ArtifactEmblem artifact={w.artifact} />
            <span className="result-owner">
              <PlayerFigure code={w.ownerFigure} name={winnerText(w.ownerName)} />
              {winnerText(w.ownerName)}
            </span>
            <span>case {w.caseNumber}</span>
          </li>
        ))}
      </ol>
      <p className="chronicle-proof">
        {entry.caseCount} cases · commitment {shortCommitment(entry.commitment)} ·{' '}
        {entry.verified ? 'verified' : 'NOT verified'} ·{' '}
        <Link to={`/results/${entry.id}`} className="tap">
          Full result
        </Link>
      </p>
    </article>
  );
}

export function Chronicle() {
  const { data: entries, error } = useApi<ChronicleEntry[]>('/chronicle');
  return (
    <main className="page chronicle">
      <h1>Chronicle</h1>
      {error !== null && <p role="alert">{error}</p>}
      {entries?.length === 0 && <p className="sk-panel">No show has ended yet.</p>}
      {(entries ?? []).map((e) => (
        <Entry key={e.id} entry={e} />
      ))}
    </main>
  );
}
