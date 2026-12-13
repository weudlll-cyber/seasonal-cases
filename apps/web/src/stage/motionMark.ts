/**
 * @file   apps/web/src/stage/motionMark.ts
 * @brief  Marks a part while it moves (`data-sk-motion`), for the played match's frame pictures
 *         (kit HANDBOOK "The played match", K172). It changes nothing that is seen.
 *
 * Responsibility: `markMoving(el, what, ms)` sets the mark and takes it off after `ms` (or when the
 *                 returned function is called); `useMotionMark` does the same for an element of a
 *                 component while `what` is set, anew each time `what` changes. The mark must go when
 *                 the motion ends: sk-play sees a new motion only where none was marked before.
 * Depends on:     react
 * Used by:        ./CentreStage.tsx, ./Confetti.tsx, ./flip.ts, ./Stage.tsx, ./travel.ts
 */
import { useEffect, type RefObject } from 'react';

export function markMoving(el: Element, what: string, ms: number): () => void {
  el.setAttribute('data-sk-motion', what);
  const timer = window.setTimeout(() => {
    el.removeAttribute('data-sk-motion');
  }, ms);
  return () => {
    window.clearTimeout(timer);
    el.removeAttribute('data-sk-motion');
  };
}

export function useMotionMark(
  ref: RefObject<Element | null>,
  what: string | null,
  ms: number,
): void {
  useEffect(() => {
    const el = ref.current;
    return el === null || what === null ? undefined : markMoving(el, what, ms);
  }, [ref, what, ms]);
}
