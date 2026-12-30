/**
 * @file   apps/web/src/stage/useAutoSteps.ts
 * @brief  The host's "Auto": after Open, the Owner step and Back to stage run by themselves (D154).
 *
 * Responsibility: hold whether this host has ticked "Auto" (off at first, off again once the direction is
 *                 no longer theirs) and, while it is ticked, one timer per step: an open case gets the
 *                 Owner step after the show's pause, the owner's case goes back after the same pause.
 *                 The command is the one the button sends; the server decides. A step pressed by hand
 *                 (`drop`), unticking, leaving the stage and the show's end each take the timer away. A
 *                 refusal is kept as text for the bar.
 * Depends on:     react, @sc/contracts (types), @seasonal/kit/react, ./holder.js
 */
import type { DirectionStep, PublicShowView } from '@sc/contracts';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { useAction } from '@seasonal/kit/react';
import type { Direct } from './holder.js';

export interface AutoSteps {
  readonly on: boolean;
  readonly set: (on: boolean) => void;
  // Takes the waiting step's timer away: the host presses it, or another, by hand.
  readonly drop: () => void;
  readonly error: string | null;
}

// What follows each step by itself; no other step has a follower.
const NEXT: Partial<Record<PublicShowView['live']['step'], DirectionStep>> = {
  open: 'owner',
  owner: 'return',
};

export function useAutoSteps(show: PublicShowView, holding: boolean, direct: Direct): AutoSteps {
  const { run, error } = useAction();
  const [ticked, setTicked] = useState<string | null>(null);
  // The direction given away, or the show ended: a later turn starts unticked.
  if (!holding && ticked !== null) setTicked(null);
  const on = holding && ticked === show.id;
  const send = useRef(direct);
  useLayoutEffect(() => {
    send.current = direct;
  });
  const timer = useRef<number | undefined>(undefined);
  const drop = useCallback(() => {
    window.clearTimeout(timer.current);
  }, []);
  const next = on ? NEXT[show.live.step] : undefined;
  const pause = show.presentation.autoSeconds * 1000;
  const { id } = show;
  const chosen = show.live.selected;
  useEffect(() => {
    if (next === undefined) return undefined;
    timer.current = window.setTimeout(() => {
      void run(() => send.current('direction:step', { showId: id, step: next }));
    }, pause);
    return drop;
  }, [next, pause, id, chosen, run, drop]);
  const set = useCallback(
    (tick: boolean) => {
      setTicked(tick ? id : null);
    },
    [id],
  );
  return { on, set, drop, error };
}
