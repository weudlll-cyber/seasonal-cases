/**
 * @file   apps/web/src/stage/flip.ts
 * @brief  The cases' glide between the idle plan and the plan beside the front case, as a FLIP
 *         (SC-N31 piece 9, D120).
 *
 * Responsibility: when the stage's `held` flips, every case moves from where it stood to where the new
 *                 plan puts it, in the show's travel time (`travelMs`): the plan is applied at once, then
 *                 each case plays one Web Animation of `transform` (a translation only) from its old spot to
 *                 its new one. Both plans give a case the same box (./rowsPlan.ts), so the move is the
 *                 spots' difference, picture on picture: nothing is read from the page, before or during the
 *                 glide (SC-N40: reading the boxes laid the page out in the frame the glide began, and a box
 *                 that grew with its plate set the case off by up to 25 px). A case still on its way when the
 *                 plan flips again starts from where it is (worked out from its animation's progress). A
 *                 resize, a first plan or reduced motion puts the cases in place at once. The number and the
 *                 plate are inside the case, so they move with it. From a flip until the longest flight of the
 *                 front case is over (`travelMs` times FLIGHT_FACTOR_MAX) the scroller carries `is-gliding`,
 *                 which draws each case with fewer parts (./glide.css, BACKLOG 103 proposal 3): the parts come
 *                 back once nothing moves, not in the middle of a flight (SC-N40).
 * Depends on:     react, ./motion.js (`reducedMotion`), ./variety.js (FLIGHT_FACTOR_MAX), ./spots.js (type),
 *                 ./glide.css (the class's rules)
 */
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';

import { reducedMotion } from './motion.js';
import type { Spot } from './spots.js';
import { FLIGHT_FACTOR_MAX } from './variety.js';

/** The show's travel time and its easing. */
interface Motion {
  readonly travelMs: number;
  readonly travelEase: string;
}

/** What a case was last given: its plan spot and the offset its glide started from. */
interface Glide {
  readonly spot: Spot;
  readonly dx: number;
  readonly dy: number;
  readonly animation: Animation | null;
}

/** Where a case is seen now: its spot moved back by what is left of its glide. */
function visible(glide: Glide): Spot {
  const timing = glide.animation?.effect?.getComputedTiming();
  const done = glide.animation?.playState === 'running' ? (timing?.progress ?? 1) : 1;
  const left = 1 - done;
  return { x: glide.spot.x + glide.dx * left, y: glide.spot.y + glide.dy * left };
}

/** The glide of one case from where it is seen (`from`) to its new spot: one translate animation. */
function start(el: HTMLElement, from: Spot, spot: Spot, motion: Motion): Glide {
  const dx = from.x - spot.x;
  const dy = from.y - spot.y;
  const still = Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5;
  const frames = [
    { transform: `translate(${String(dx)}px, ${String(dy)}px)` },
    { transform: 'none' },
  ];
  const animation = still
    ? null
    : el.animate(frames, { duration: motion.travelMs, easing: motion.travelEase });
  return { spot, dx, dy, animation };
}

/** Draws the cases lighter (`is-gliding`) from now until the longest flight is over. */
function useLighter(): (root: HTMLElement, travelMs: number) => void {
  const settle = useRef<number | undefined>(undefined);
  useEffect(
    () => () => {
      window.clearTimeout(settle.current);
    },
    [],
  );
  return (root, travelMs) => {
    root.classList.add('is-gliding');
    root.setAttribute('data-sk-motion', 'glide');
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      root.classList.remove('is-gliding');
      root.removeAttribute('data-sk-motion');
    }, travelMs * FLIGHT_FACTOR_MAX);
  };
}

/**
 * Glides the cases of `scroller` whenever `held` flips. `spots` are the plan's spots in the cases' order
 * (null before the first plan): the effect runs after the new plan is in the DOM and before it is painted.
 */
export function useFlip(
  scroller: RefObject<HTMLElement | null>,
  spots: readonly Spot[] | null,
  held: boolean,
  motion: Motion,
): void {
  const glides = useRef(new WeakMap<HTMLElement, Glide>());
  const lastHeld = useRef(held);
  const lighter = useLighter();
  useLayoutEffect(() => {
    const root = scroller.current;
    if (root === null || spots === null) return;
    const cases = Array.from(root.querySelectorAll<HTMLElement>('.case-token'));
    const flipped = lastHeld.current !== held && !reducedMotion();
    lastHeld.current = held;
    if (flipped) lighter(root, motion.travelMs);
    cases.forEach((el, i) => {
      const spot = spots[i];
      if (spot === undefined) return;
      const glide = glides.current.get(el);
      // Where the case is seen before this plan, worked out before its animation is cancelled; each is
      // cancelled by reference: `getAnimations()` would flush the style of all thirty.
      const from = glide === undefined ? null : visible(glide);
      glide?.animation?.cancel();
      glides.current.set(
        el,
        flipped && from !== null
          ? start(el, from, spot, motion)
          : { spot, dx: 0, dy: 0, animation: null },
      );
    });
    // `lighter` is made anew each render and only closes over a ref.
  }, [scroller, spots, held, motion.travelMs, motion.travelEase]);
}
