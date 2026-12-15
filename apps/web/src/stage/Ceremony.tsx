/**
 * @file   apps/web/src/stage/Ceremony.tsx
 * @brief  The winners' ceremony on the stage after "End show", then "See the result"
 *         (DECISIONS D22).
 *
 * Responsibility: a client-only sequence over the ended view's result, which the server does not
 *                 change: the winners one after another, from the lowest prize (the highest slot)
 *                 up to the main prize, 2.5 s apart (the chain's decision rule), each with its
 *                 case opening and its artifact rising out of it (./CasePicture.tsx, D49) and
 *                 the lower third with the winner's whole player figure, laughing (D128); the
 *                 winners before it keep their small artifact; confetti on
 *                 the main prize; then the link to the result and, while the website's shared
 *                 call is live, the kit's "Back to the call" beside it (D101). Under reduced
 *                 motion the steps still follow each other, without motion. `onShown` tells the stage
 *                 how many winners are shown, for the prize plaques (D150).
 * Depends on:     react, @seasonal/kit/react, @sc/contracts (types), ../lib/PlayerFigure.js,
 *                 ../lib/router.js,
 *                 ./applause.js (types),
 *                 ./ArtifactEmblem.js, ./CasePicture.js, ./Confetti.js
 */
import { BackToCall } from '@seasonal/kit/react';
import { prizeName, winnerText, type FoundPrize, type ShowResult } from '@sc/contracts';
import { useEffect, useLayoutEffect, useState } from 'react';

import { PlayerFigure } from '../lib/PlayerFigure.js';
import { Link } from '../lib/router.js';
import type { ApplauseStep } from './applause.js';
import { ArtifactEmblem } from './ArtifactEmblem.js';
import { CasePicture } from './CasePicture.js';
import { ConfettiPieces } from './Confetti.js';

export const CEREMONY_STEP_MS = 2500;
const MAIN_PRIZE = 1;

/** The winners in the ceremony's order: the lowest prize first, the main prize last. */
export function ceremonyOrder(result: ShowResult): FoundPrize[] {
  return [...result.winners].sort((a, b) => b.slot - a.slot);
}

/**
 * How many winners are shown: one more every step, then the end. `onShown` hears each step before the
 * browser paints, so a winner and its plaque change in the same frame.
 */
function useCount(showId: string, total: number, onShown?: (shown: number) => void) {
  const [count, setCount] = useState(1);
  useEffect(() => {
    setCount(1);
    const timer = window.setInterval(() => {
      setCount((n) => (n > total ? n : n + 1));
    }, CEREMONY_STEP_MS);
    return () => {
      window.clearInterval(timer);
    };
  }, [showId, total]);
  const shown = Math.min(count, total);
  useLayoutEffect(() => {
    onShown?.(shown);
  }, [shown, onShown]);
  return { shown, done: count > total };
}

export interface CeremonyProps {
  readonly showId: string;
  readonly result: ShowResult;
  // The show's confetti setting (D25).
  readonly confetti?: boolean;
  // The applause's step: more confetti on the main prize (D39).
  readonly applause?: ApplauseStep;
  // The website's shared-call id while the call is live, else null (D101).
  readonly call?: number | null | undefined;
  // Told at each step how many winners are shown.
  readonly onShown?: (shown: number) => void;
}

export function Ceremony({
  showId,
  result,
  confetti = true,
  applause = 1,
  call = null,
  onShown,
}: CeremonyProps) {
  const order = ceremonyOrder(result);
  const { shown, done } = useCount(showId, order.length, onShown);
  const current = order[shown - 1];
  return (
    <section className="ceremony" aria-label="The winners" aria-live="polite">
      <ol className="ceremony-shown">
        {order.slice(0, shown).map((w) => (
          <li key={w.slot} className={w === current && !done ? 'is-now' : ''}>
            <span className="ceremony-slot">Prize {w.slot}</span>
            {w === current && !done ? (
              <CasePicture state="opening" risen>
                <ArtifactEmblem artifact={w.artifact} size="large" />
              </CasePicture>
            ) : (
              <ArtifactEmblem artifact={w.artifact} />
            )}
          </li>
        ))}
      </ol>
      {current !== undefined && !done && (
        <div className="lower-third" role="status">
          {/* The winner's whole player figure, laughing (D128). */}
          <PlayerFigure
            key={current.slot}
            code={current.ownerFigure}
            name={winnerText(current.ownerName)}
            view="full"
            size="4.5rem"
            expression="laugh"
          />
          <span className="lower-third-case">
            {prizeName(current.slot, current.label)} · case {current.caseNumber}
          </span>
          <span className="lower-third-name">{winnerText(current.ownerName)}</span>
        </div>
      )}
      {confetti && current?.slot === MAIN_PRIZE && <ConfettiPieces step={applause} />}
      {done && (
        <p className="ceremony-end">
          <Link to={`/results/${showId}`} className="sk-btn sk-btn--primary">
            See the result
          </Link>
          {/* The kit's link back to the website's shared call: nothing without a live call (D101). */}
          <BackToCall callId={call} className="sk-btn" />
        </p>
      )}
    </section>
  );
}
