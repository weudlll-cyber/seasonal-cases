/**
 * @file   apps/web/src/screens/Result.tsx
 * @brief  The result page (`/results/<id>`) on the kit's result frame (CONCEPT §3.5, D22).
 *
 * Responsibility: the frame's headline "The winners", the winners as its placings (the kit's `Podium` prize
 *                 plaques: slot, label, artifact, owner, case), the proof line "sealed at <time> · commitment <first 12
 *                 hex> · verified", the reveal of every case as its reveal part, and the full list
 *                 with the owners as `more` (the kit's `Ranking`, every row shown); each owner with their player figure (D128). The server checked the commitment; the client shows
 *                 its answer as it came. While the website's shared call is live, the kit's
 *                 "Back to the call" stands under the headline (D91).
 * Depends on:     @seasonal/kit/react, @sc/contracts, @sc/ui,
 *                 ../lib/base.js, ../lib/PlayerFigure.js, ../lib/PlayerName.js, ../stage/ArtifactEmblem.js
 */
import { BackToCall, LoadState, Podium, Ranking, ResultFrame, useLoad } from '@seasonal/kit/react';
import {
  ownerText,
  prizeName,
  winnerText,
  type PublicShowView,
  type ShowResult,
} from '@sc/contracts';
import { formatTime, shortCommitment } from '@sc/ui';

import { api } from '../lib/base.js';
import { namesOf, useRecordedScreen } from '../lib/gameRead.js';
import { PlayerFigure } from '../lib/PlayerFigure.js';
import { PlayerName } from '../lib/PlayerName.js';
import {
  ArtifactEmblem,
  ArtifactGem,
  artifactMarks,
  ArtifactName,
} from '../stage/ArtifactEmblem.js';

/** The prizes and their winners: the kit's plaques (slot, artifact, owner, case), the two lines as the page lays them out. */
function Placings({ result }: { result: ShowResult }) {
  return (
    <Podium
      label="The winners"
      className="result-winners"
      prizes={{
        label: 'Prizes and their winners',
        items: result.winners.map((w) => ({
          key: String(w.slot),
          figure: <ArtifactEmblem artifact={w.artifact} />,
          label: <span className="result-slot">{prizeName(w.slot, w.label)}</span>,
          holder: (
            <span className="result-owner">
              <PlayerFigure code={w.ownerFigure} name={winnerText(w.ownerName)} />
              {winnerText(w.ownerName)}
            </span>
          ),
          state: `case ${String(w.caseNumber)}`,
        })),
      }}
    />
  );
}

function Proof({ result }: { result: ShowResult }) {
  return (
    <p className="result-seal" title={`Commitment ${result.commitment}, secret ${result.secret}`}>
      sealed at <span data-sk-volatile>{formatTime(result.sealedAt)}</span> · commitment{' '}
      <span className="commitment" data-commitment={result.commitment}>
        {shortCommitment(result.commitment)}
      </span>{' '}
      · {result.verified ? 'verified' : 'NOT verified'}
    </p>
  );
}

/** Every case's number and artifact: the reveal. */
function Reveal({ result }: { result: ShowResult }) {
  return (
    <ol className="result-reveal" aria-label="Every case">
      {result.cases.map((c) => (
        <li
          key={c.number}
          className={`${artifactMarks(c.artifact)}${c.artifact.prizeSlot === null ? '' : ' is-prize'}`}
          data-artifact={c.artifact.name}
          title={c.artifact.name}
        >
          <span className="result-number show-font">{c.number}</span>
          <ArtifactGem artifact={c.artifact} />
          {/* No name stands in a cell, so every cell is the same height (D163): a prize's name is in the
              placings above, a blank's in the list below; here it is only read out. */}
          <ArtifactName artifact={c.artifact} hidden />
        </li>
      ))}
    </ol>
  );
}

function AllCases({ result }: { result: ShowResult }) {
  return (
    <section aria-label="All cases">
      <h2>All cases</h2>
      <Ranking
        label="All cases"
        className="result-cases"
        scroll={false}
        rows={result.cases.map((c) => ({ key: String(c.number), place: null, c }))}
        placeText={({ c }) => <span className="result-number show-font">{c.number}</span>}
        renderRow={({ c }) => (
          <span className="result-case-owner">
            <PlayerFigure code={c.ownerFigure} name={ownerText(c.ownerName)} />
            <PlayerName name={ownerText(c.ownerName)} />
          </span>
        )}
        renderFigure={({ c }) => <ArtifactEmblem artifact={c.artifact} />}
      />
    </section>
  );
}

/** What the recorder reads of the page (K319): no screen shows the secret or the assignment, so a recording holds neither. */
function useRecordedResult(result: ShowResult, call: number | null): void {
  const shown = { ...result, secret: undefined, assignment: undefined };
  useRecordedScreen(
    'result',
    { result: shown, call },
    {},
    namesOf(...result.winners.map((w) => w.ownerName), ...result.cases.map((c) => c.ownerName)),
  );
}

export function ResultView({ result, call }: { result: ShowResult; call: number | null }) {
  useRecordedResult(result, call);
  return (
    <main className="page result-page" data-sk-game="cases">
      <ResultFrame
        headline="The winners"
        lines={
          <>
            {result.name !== '' && <p className="result-show">{result.name}</p>}
            <BackToCall callId={call} className="sk-btn result-call" />
          </>
        }
        proof={<Proof result={result} />}
        reveal={<Reveal result={result} />}
        placings={<Placings result={result} />}
        more={<AllCases result={result} />}
        signature={String(result.cases.length)}
      />
    </main>
  );
}

export function Result({ showId, call }: { showId: string; call: number | null }) {
  const load = useLoad(() => api<PublicShowView>(`/shows/${showId}`), showId);
  if (load.kind === 'loading') {
    return (
      <main className="page">
        <LoadState status="loading" />
      </main>
    );
  }
  if (load.kind === 'failed') {
    return (
      <main className="page sk-panel">
        <LoadState status="failed" onRetry={load.retry}>
          {load.error}
        </LoadState>
      </main>
    );
  }
  const { result } = load.value;
  if (result === null) {
    return (
      <main className="page sk-panel">
        <LoadState status="unavailable">This show has not ended yet.</LoadState>
      </main>
    );
  }
  return <ResultView result={result} call={call} />;
}
