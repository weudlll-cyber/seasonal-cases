/**
 * @file   apps/web/src/stage/StageNotes.tsx
 * @brief  The stage's two lines of text above its floor: what the show is waiting for, and the applause
 *         count once someone claps (D39).
 * Depends on:     @sc/contracts (types)
 */
import type { Applause, PublicShowView } from '@sc/contracts';

export function StateNote({ show }: { show: PublicShowView }) {
  if (show.state !== 'sealed' && show.state !== 'registration' && show.state !== 'setup') {
    return null;
  }
  const text =
    show.state === 'sealed'
      ? 'The cases are sealed. The show starts soon.'
      : 'Registration: pick your case on the start page.';
  return (
    <p className="stage-note" data-sk-fit-fixed>
      {text}
    </p>
  );
}

export function ApplauseCount({ applause }: { applause: Applause | null }) {
  if (applause === null || applause.total === 0) return null;
  return (
    <p className="applause-count" data-sk-fit-fixed title="Applause in this show" role="status">
      Applause {applause.total}
    </p>
  );
}
