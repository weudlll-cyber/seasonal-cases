/**
 * @file   apps/web/src/stage/TakeOver.tsx
 * @brief  The stage's direction line for an organiser or admin who does not hold the direction:
 *         "Take over the direction", with a question first (D111, CONCEPT §3.4).
 *
 * Responsibility: names who directs the show now and offers "Take over the direction"; a press
 *                 asks "Take over the direction?" and "Yes, take over" sends `direction:takeOver`
 *                 (the server moves the direction whether or not the holder is connected, and
 *                 refuses anyone who is not an organiser or admin), "No" goes back. The one who
 *                 held the direction and lost it is told "You no longer direct this show" and
 *                 sees the stage as a viewer; players and guests get no line at all (`takeOverOf`
 *                 is null for them). The server's refusal, if any, is shown.
 * Depends on:     react, @seasonal/kit/react, ./holder.js
 */
import { useEffect, useRef, useState } from 'react';

import { useAction } from '@seasonal/kit/react';
import type { Direct } from './holder.js';

/** True from the moment this viewer stops holding the direction until they hold it again. */
export function useLostDirection(holding: boolean): boolean {
  const [lost, setLost] = useState(false);
  const was = useRef(holding);
  useEffect(() => {
    if (was.current && !holding) setLost(true);
    if (holding) setLost(false);
    was.current = holding;
  }, [holding]);
  return lost;
}

export interface TakeOverProps {
  readonly showId: string;
  // Who holds the direction now.
  readonly holder: string;
  readonly lost: boolean;
  readonly direct: Direct;
}

export function TakeOver({ showId, holder, lost, direct }: TakeOverProps) {
  const action = useAction();
  const [asking, setAsking] = useState(false);
  return (
    <div className="takeover-line" role="group" aria-label="Direction line" data-sk-fit-fixed>
      {lost && (
        <span className="takeover-lost" role="status">
          You no longer direct this show.
        </span>
      )}
      <span className="takeover-holder">{holder} directs this show.</span>
      {asking ? (
        <span className="takeover-confirm" role="group" aria-label="Take over the direction?">
          <span className="takeover-question">Take over the direction?</span>
          <button
            type="button"
            className="sk-btn"
            title="Take the direction from the one who has it now"
            disabled={action.busy}
            onClick={() => {
              setAsking(false);
              void action.run(() => direct('direction:takeOver', { showId }));
            }}
          >
            Yes, take over
          </button>
          <button
            type="button"
            className="sk-btn"
            title="Leave the direction where it is"
            onClick={() => {
              setAsking(false);
            }}
          >
            No
          </button>
        </span>
      ) : (
        <button
          type="button"
          className="sk-btn"
          title="Ask to take the direction of this show"
          disabled={action.busy}
          onClick={() => {
            setAsking(true);
          }}
        >
          Take over the direction
        </button>
      )}
      {action.error !== null && (
        <span className="direction-error" role="alert">
          {action.error}
        </span>
      )}
    </div>
  );
}
