/**
 * @file   apps/web/src/stage/flip.ts
 * @brief  The cases' glide between the idle plan and the plan beside the front case, as a FLIP
 *         (SC-N31 piece 9, D120).
 *
 * Responsibility: when the stage's `held` flips, every case moves from where it stood to where the new
 *                 plan puts it, in the show's travel time (`travelMs`): the plan is applied at once, so a case
 *                 has its new size from the first frame (the size change is not animated, SC-N33), then
 *                 each case plays one Web Animation of `transform` (a translation only, from where its
 *                 centre stood to where it goes) to its new box. Nothing is read or written per frame: the
 *                 boxes are read once per plan change and each case has one animation, run by the browser. A case still on its way when the plan flips again starts
 *                 from where it is (worked out from its animation's progress). A resize, a first plan or
 *                 reduced motion puts the cases in place at once. The number and the plate are inside the
 *                 case, so they move with it. From a flip until the travel time is over the scroller carries
 *                 `is-gliding`, which draws each case with fewer parts (./glide.css, BACKLOG 103 proposal 3).
 * Depends on:     react, ./motion.js (`reducedMotion`), ./glide.css (the class's rules)
 */
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';

import { reducedMotion } from './motion.js';

interface Box {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

/** What a case was last given: the plan's box and the offset its glide started from. */
interface Glide {
  readonly box: Box;
  readonly dx: number;
  readonly dy: number;
  readonly animation: Animation | null;
}

const boxOf = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
};

/** Where a case is seen now: its plan box (at its new size) moved back by what is left of its glide. */
function visible(glide: Glide): Box {
  const timing = glide.animation?.effect?.getComputedTiming();
  const done = glide.animation?.playState === 'running' ? (timing?.progress ?? 1) : 1;
  const left = 1 - done;
  return {
    left: glide.box.left + glide.dx * left,
    top: glide.box.top + glide.dy * left,
    width: glide.box.width,
    height: glide.box.height,
  };
}

/** The glide of one case from where its centre stood (`from`) to its box now: one translate animation. */
function start(el: HTMLElement, from: Box, ms: number, ease: string): Glide {
  const box = boxOf(el);
  // Centre to centre: the case already has its new size, so only the move is left.
  const dx = from.left + from.width / 2 - (box.left + box.width / 2);
  const dy = from.top + from.height / 2 - (box.top + box.height / 2);
  const still = Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5;
  const frames = [
    { transform: `translate(${String(dx)}px, ${String(dy)}px)` },
    { transform: 'none' },
  ];
  const animation = still ? null : el.animate(frames, { duration: ms, easing: ease });
  return { box, dx, dy, animation };
}

/**
 * Glides the cases of `scroller` whenever `held` flips. `layoutKey` is the layout the stage shows (null
 * before the first plan): the effect runs after the new plan is in the DOM and before it is painted.
 */
export function useFlip(
  scroller: RefObject<HTMLElement | null>,
  layoutKey: unknown,
  held: boolean,
  motion: { travelMs: number; travelEase: string },
): void {
  const glides = useRef(new WeakMap<HTMLElement, Glide>());
  const lastHeld = useRef(held);
  // Ends the picture's lighter form (`is-gliding`, ./glide.css) once the glide is over.
  const settle = useRef<number | undefined>(undefined);
  useEffect(
    () => () => {
      window.clearTimeout(settle.current);
    },
    [],
  );
  useLayoutEffect(() => {
    const root = scroller.current;
    if (root === null || layoutKey === null) return;
    const cases = Array.from(root.querySelectorAll<HTMLElement>('.case-token'));
    const flipped = lastHeld.current !== held && !reducedMotion();
    lastHeld.current = held;
    if (flipped) {
      // While the cases move they are drawn with fewer parts (BACKLOG 103 proposal 3).
      root.classList.add('is-gliding');
      window.clearTimeout(settle.current);
      settle.current = window.setTimeout(() => {
        root.classList.remove('is-gliding');
      }, motion.travelMs);
    }
    // Where each case is seen before this plan, worked out before its animation is cancelled.
    const from = cases.map((el) => {
      const glide = glides.current.get(el);
      return glide === undefined ? null : visible(glide);
    });
    // Each case's own animation is cancelled by reference: `getAnimations()` would flush the style of all thirty.
    for (const el of cases) glides.current.get(el)?.animation?.cancel();
    cases.forEach((el, i) => {
      const before = from[i] ?? null;
      const glide =
        flipped && before !== null
          ? start(el, before, motion.travelMs, motion.travelEase)
          : { box: boxOf(el), dx: 0, dy: 0, animation: null };
      glides.current.set(el, glide);
    });
  }, [scroller, layoutKey, held, motion.travelMs, motion.travelEase]);
}
