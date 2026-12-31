/**
 * @file   apps/web/src/stage/EndShow.tsx
 * @brief  The direction bar's "End show", which asks once before an early end (DECISIONS D33).
 *
 * Responsibility: with every prize found the show ends at once, the button highlighted; with
 *                 prizes still hidden the first press asks, naming how many are hidden, and
 *                 "End now" ends it while "Keep playing" goes back. The same in the bar under
 *                 the stage and in the phone's direction panel. The server decides the end.
 * Depends on:     @sc/contracts (types), @seasonal/kit/react, ./facts.js
 */
import type { Ack, PublicShowView } from '@sc/contracts';
import { ActionButton, ConfirmButton } from '@seasonal/kit/react';

import { showFacts } from './facts.js';

export interface EndShowProps {
  readonly show: PublicShowView;
  readonly end: () => Promise<Ack>;
}

const hiddenText = (n: number): string =>
  `${String(n)} ${n === 1 ? 'prize is' : 'prizes are'} still hidden. End the show now?`;

export function EndShow({ show, end }: EndShowProps) {
  const { prizesLeft } = showFacts(show);
  // The wrapper is the bar's own place for it (./stageParts.css, ./moments.css); what is in it is the kit's.
  return (
    <span className="direction-end">
      {prizesLeft > 0 ? (
        <ConfirmButton
          label="End show"
          question={hiddenText(prizesLeft)}
          confirmLabel="End now"
          keepLabel="Keep playing"
          action={end}
        />
      ) : (
        <ActionButton tone="primary" action={end}>
          End show
        </ActionButton>
      )}
    </span>
  );
}
