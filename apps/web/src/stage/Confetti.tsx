/**
 * @file   apps/web/src/stage/Confetti.tsx
 * @brief  The confetti on the main prize, and which case stands at its "Owner" step.
 *
 * Responsibility: confetti only at the "Owner" step of the main prize (slot 1) and only when the show
 *                 has it on (D25), as CSS particles; under reduced motion the kit's motion.css stops
 *                 them and ./stageParts.css hides them. The Stage places the confetti outside its
 *                 measured parts, so the falling pieces never count as overflow for the fit. The
 *                 owner's badge (./OwnerBadge.tsx) shares `ownerStepCase`.
 * Depends on:     react, @sc/contracts (types), ./applause.js, ./motionMark.js
 */
import type { CaseView, PublicShowView } from '@sc/contracts';
import { useRef, type CSSProperties } from 'react';

import { confettiPieces, type ApplauseStep } from './applause.js';
import { useMotionMark } from './motionMark.js';

const PIECES = 36;
const MAIN_PRIZE = 1;
// One piece's fall and the next one's delay, as ./stageParts.css has them.
const FALL_MS = 2600;
const STAGGER_MS = 45;

/** The case on the centre stage at the "Owner" step, or undefined. */
export function ownerStepCase(show: PublicShowView): CaseView | undefined {
  if (show.live.step !== 'owner') return undefined;
  // `opened` is false while the reveal signal still holds the case closed (./reveal.ts).
  return show.cases.find((c) => c.number === show.live.selected && c.opened);
}

export function Confetti({ show, step = 1 }: { show: PublicShowView; step?: ApplauseStep }) {
  if (!show.presentation.confetti) return null;
  if (ownerStepCase(show)?.artifact?.prizeSlot !== MAIN_PRIZE) return null;
  return <ConfettiPieces step={step} />;
}

/**
 * The falling pieces themselves; the ceremony shows them for the main prize too. More with the
 * applause of the last 10 s (./applause.ts, D39).
 */
export function ConfettiPieces({ step = 1 }: { step?: ApplauseStep }) {
  const pieces = confettiPieces(PIECES, step);
  const box = useRef<HTMLDivElement>(null);
  useMotionMark(box, 'confetti', FALL_MS + pieces * STAGGER_MS);
  return (
    <div className="confetti" aria-hidden="true" data-step={step} ref={box}>
      {Array.from({ length: pieces }, (_, i) => (
        <span
          key={i}
          className={`confetti-piece piece-${String(i % 4)}`}
          style={{ '--i': i } as CSSProperties}
        />
      ))}
    </div>
  );
}
