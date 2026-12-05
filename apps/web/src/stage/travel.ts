/**
 * @file   apps/web/src/stage/travel.ts
 * @brief  The case’s flight between its place on the half circle and the front, measured.
 *
 * Responsibility: one continuous motion from the case’s real position (DECISIONS D21): measure
 *                 the start and end rectangles (`wayOf`), then fly the front case along the keyframes
 *                 of its flight (./flight.ts: arc, spin, hop, rise or flip, chosen per case and show,
 *                 D116) with the Web Animations API, followed by golden dots (the trail). The length
 *                 is the show’s travel time times the case’s factor. Under reduced motion the move is
 *                 short and straight (`REDUCED_FLIGHT_MS`), without turns or trail. Nothing fades out
 *                 and reappears. `useReturn` keeps a case that went back to the stage on screen while
 *                 it closes and flies home. A new view replaces the picture at once: a new selection
 *                 ends any flight in progress.
 * Depends on:     react, ./flight.js, ./motion.js, ./variety.js
 */
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

import { flightFrames, reversed, trailFrames, type Way } from './flight.js';
import { motionMs, reducedMotion, REDUCED_FLIGHT_MS, STAGE_MOTION } from './motion.js';
import { FLIGHT_FACTOR_MAX, type Flight } from './variety.js';

export interface Box {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

const TRAIL_DOTS = 6;

/** How one flight goes: its kind and its length in ms (./variety.ts gives both per show and case). */
export interface FlightPlan {
  readonly flight: Flight;
  readonly ms: number;
}

/** The case's place on the half circle, as the stage lays it out. */
function placeOf(el: HTMLElement, caseNumber: number): DOMRect | null {
  const root = el.closest('.stage-screen');
  const place = root?.querySelector(`.case-token[data-case="${String(caseNumber)}"] .case-body`);
  return place instanceof HTMLElement ? place.getBoundingClientRect() : null;
}

/** The way from the rest box `rest` to the start box `start`: offset and size ratio. */
export function wayOf(start: Box, rest: Box): Way {
  return {
    dx: start.left + start.width / 2 - (rest.left + rest.width / 2),
    dy: start.top + start.height / 2 - (rest.top + rest.height / 2),
    sx: rest.width > 0 ? start.width / rest.width : 1,
    sy: rest.height > 0 ? start.height / rest.height : 1,
  };
}

/** The golden dots that follow the case along its path; gone when the flight ends. */
function emitTrail(el: HTMLElement, frames: Keyframe[], ms: number): void {
  const stage = el.closest('.stage');
  if (stage === null || typeof el.animate !== 'function') return;
  const box = stage.getBoundingClientRect();
  const rest = el.getBoundingClientRect();
  for (let i = 0; i < TRAIL_DOTS; i += 1) {
    const dot = document.createElement('span');
    dot.className = 'flight-trail';
    dot.setAttribute('aria-hidden', 'true');
    dot.style.left = `${(rest.left + rest.width / 2 - box.left).toFixed(1)}px`;
    dot.style.top = `${(rest.top + rest.height / 2 - box.top).toFixed(1)}px`;
    dot.style.setProperty('--dot', String(1 - i / TRAIL_DOTS));
    stage.appendChild(dot);
    const run = dot.animate(frames, {
      duration: ms,
      delay: (i + 1) * ms * 0.045,
      fill: 'forwards',
    });
    run.finished.then(
      () => {
        dot.remove();
      },
      () => {
        dot.remove();
      },
    );
  }
}

/** Flies the element: `toRest` from the start box to rest, else from rest to the start box. */
function fly(el: HTMLElement, start: Box, plan: FlightPlan, toRest: boolean): void {
  if (typeof el.animate !== 'function') return;
  const way = wayOf(start, el.getBoundingClientRect());
  const reduced = reducedMotion();
  const ms = reduced ? REDUCED_FLIGHT_MS : plan.ms;
  const frames = flightFrames(plan.flight, way, reduced);
  el.animate(toRest ? frames : reversed(frames), {
    duration: ms,
    easing: reduced ? 'linear' : 'ease-in-out',
    // Home, the case stays on its place until the view lets it go.
    fill: toRest ? 'none' : 'forwards',
  });
  if (!reduced) {
    const trail = trailFrames(plan.flight, way);
    emitTrail(el, toRest ? trail : reversed(trail), ms);
  }
}

/** On arrival, the front case starts on its place and flies to the front. */
export function useArrival(
  ref: RefObject<HTMLElement | null>,
  caseNumber: number,
  active: boolean,
  plan: FlightPlan,
) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!active || el === null || plan.ms <= 0) return;
    const place = placeOf(el, caseNumber);
    if (place !== null) fly(el, place, plan, true);
    // The plan is fixed for the case; it is read once, at arrival.
  }, [ref, caseNumber, active]);
}

/** After "Back to stage": the case closes at the front, then flies to its place. */
export function useHomeward(
  ref: RefObject<HTMLElement | null>,
  caseNumber: number,
  active: boolean,
  plan: FlightPlan,
) {
  useEffect(() => {
    const el = ref.current;
    if (!active || el === null) return undefined;
    const timer = window.setTimeout(() => {
      const place = placeOf(el, caseNumber);
      if (place !== null && plan.ms > 0) fly(el, place, plan, false);
    }, motionMs(STAGE_MOTION.closeMs));
    return () => {
      window.clearTimeout(timer);
    };
  }, [ref, caseNumber, active]);
}

/**
 * The case on its way back to the stage, or null: set when the selection goes from a case to
 * none, cleared once it is home or as soon as another case is selected.
 */
export function useReturn(
  selected: number | null,
  travelMs: number = STAGE_MOTION.travelMs,
): number | null {
  const previous = useRef(selected);
  const [returning, setReturning] = useState<number | null>(null);
  useEffect(() => {
    const was = previous.current;
    previous.current = selected;
    if (selected !== null || was === null) {
      setReturning(null);
      return undefined;
    }
    setReturning(was);
    // The longest flight home takes the slowest factor; a short straight move under reduced motion.
    const wait = reducedMotion()
      ? REDUCED_FLIGHT_MS
      : STAGE_MOTION.closeMs + travelMs * FLIGHT_FACTOR_MAX;
    const timer = window.setTimeout(() => {
      setReturning(null);
    }, wait);
    return () => {
      window.clearTimeout(timer);
    };
  }, [selected, travelMs]);
  return returning;
}
