/**
 * @file   apps/web/src/stage/reveal.ts
 * @brief  The one reveal signal: nothing gives an opened case's outcome away before its artifact has
 *         risen.
 *
 * Responsibility: from "Open" until the front case's artifact has risen, the view the audience reads
 *                 (`seen`) still holds that case closed, so the counters, the plaques, the confetti,
 *                 the cue, the name, the meaning and the owner's badge all change at one moment. The moment is the end
 *                 of the rise's own animation (./caseOpening.css `cp-rise`), never a timer; where
 *                 nothing animates (reduced motion) it is at once. What the server sends is unchanged,
 *                 and the screen reader still hears the artifact at "Open" (DECISIONS D52).
 * Depends on:     react, @sc/contracts (types)
 */
import type { PublicShowView } from '@sc/contracts';
import { useCallback, useEffect, useMemo, useState, type RefObject } from 'react';

/** The case whose artifact has risen. */
interface Risen {
  readonly showId: string;
  readonly caseNumber: number;
}

export interface Reveal {
  // The view as far as the audience may read it.
  readonly seen: PublicShowView | null;
  readonly onRisen: (showId: string, caseNumber: number) => void;
}

const AT_FRONT = new Set(['open', 'owner']);

/** The view with the front case still closed, unless its artifact has risen. */
function seenOf(show: PublicShowView, risen: Risen | null): PublicShowView {
  const { selected, step } = show.live;
  if (show.state !== 'live' || selected === null || !AT_FRONT.has(step)) return show;
  if (risen?.showId === show.id && risen.caseNumber === selected) return show;
  const cases = show.cases.map((c) =>
    c.number === selected ? { ...c, opened: false, artifact: null } : c,
  );
  return { ...show, cases };
}

export function useReveal(show: PublicShowView | null): Reveal {
  const [risen, setRisen] = useState<Risen | null>(null);
  const onRisen = useCallback((showId: string, caseNumber: number) => {
    setRisen({ showId, caseNumber });
  }, []);
  const seen = useMemo(() => (show === null ? null : seenOf(show, risen)), [show, risen]);
  return { seen, onRisen };
}

/** Calls `onRisen` once the artifact inside `ref` has risen, while `rising`. */
export function useRisen(
  ref: RefObject<Element | null>,
  rising: boolean,
  onRisen: () => void,
): void {
  useEffect(() => {
    const rise = rising ? ref.current?.querySelector('.cp-content') : null;
    if (rise === null || rise === undefined) return undefined;
    // jsdom has no animations; a browser answers with the rise, or with nothing where motion is off.
    const running = typeof rise.getAnimations === 'function' ? rise.getAnimations() : [];
    if (running.length === 0) {
      onRisen();
      return undefined;
    }
    let here = true;
    void Promise.all(running.map((a) => a.finished)).then(
      () => {
        if (here) onRisen();
      },
      // Cancelled: the case left the front, so there is nothing to reveal here.
      () => undefined,
    );
    return () => {
      here = false;
    };
  }, [ref, rising, onRisen]);
}
