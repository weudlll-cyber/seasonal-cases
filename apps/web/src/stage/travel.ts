/**
 * @file   apps/web/src/stage/travel.ts
 * @brief  The case’s flight between its place on the half circle and the front, measured.
 *
 * Responsibility: one continuous motion from the case’s real position (DECISIONS D21): measure
 *                 the start and end pictures (`wayOf`: one size ratio, centre on centre), then fly the front case along the keyframes
 *                 of its flight (./flight.ts: arc, spin, hop, rise or flip, chosen per case and show,
 *                 D116) with the Web Animations API, followed by golden dots (the trail). The length
 *                 is the show’s travel time times the case’s factor. Under reduced motion the move is
 *                 short and straight (`REDUCED_FLIGHT_MS`), without turns or trail. Nothing fades out
 *                 and reappears. `useReturn` keeps a case that went back to the stage on screen while
 *                 it closes and flies home, from the same render on. A new view replaces the picture at
 *                 once: a new selection ends any flight in progress, and an undone effect stops its flight.
 * Depends on:     react, ./flight.js, ./motion.js, ./motionMark.js, ./variety.js
 */
import { useEffect, useLayoutEffect, useState, type RefObject } from 'react';

import { flightFrames, reversed, trailFrames, type Way } from './flight.js';
import { motionMs, reducedMotion, REDUCED_FLIGHT_MS, STAGE_MOTION } from './motion.js';
import { markMoving } from './motionMark.js';
import { FLIGHT_FACTOR_MAX, type Flight } from './variety.js';

export interface Box {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

const TRAIL_DOTS = 6;
// How long a case that flew home stays past its longest flight, resting on its place (fill forwards), before
// the row shows it again: after slow frames a flight begins late, and with 30 cases at 1920x950 the case was
// let go 4 px before it landed (SC-N40).
export const RETURN_MARGIN_MS = 300;

/** How one flight goes: its kind and its length in ms (./variety.ts gives both per show and case). */
export interface FlightPlan {
  readonly flight: Flight;
  readonly ms: number;
}

/** The picture of the case's place in the rows, as the stage lays it out (not its plate: picture to picture). */
function placeOf(el: HTMLElement, caseNumber: number): DOMRect | null {
  const root = el.closest('.stage-screen');
  const place = root?.querySelector(`.case-token[data-case="${String(caseNumber)}"] .case-picture`);
  return place instanceof HTMLElement ? place.getBoundingClientRect() : null;
}

const centre = (b: Box) => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 });

/**
 * The way from the rest box `rest` (the front case's picture) to the start box `start` (the picture at its
 * place): one size ratio for both axes, so the case is never squeezed, and the offset that puts the picture's
 * centre on the start's centre when the element (`frame`, scaled about its own centre) carries the picture
 * somewhere inside it.
 */
export function wayOf(start: Box, rest: Box, frame: Box = rest): Way {
  const s = rest.width > 0 ? start.width / rest.width : 1;
  const [to, from, origin] = [centre(start), centre(rest), centre(frame)];
  return {
    dx: to.x - origin.x - s * (from.x - origin.x),
    dy: to.y - origin.y - s * (from.y - origin.y),
    sx: s,
    sy: s,
  };
}

/** The golden dots that follow the case along its path; gone when the flight ends. Returns the dots. */
function emitTrail(el: HTMLElement, frames: Keyframe[], ms: number): HTMLElement[] {
  const stage = el.closest('.stage');
  if (stage === null || typeof el.animate !== 'function') return [];
  const box = stage.getBoundingClientRect();
  const rest = el.getBoundingClientRect();
  const dots: HTMLElement[] = [];
  for (let i = 0; i < TRAIL_DOTS; i += 1) {
    const dot = document.createElement('span');
    dot.className = 'flight-trail';
    dot.setAttribute('aria-hidden', 'true');
    dot.style.left = `${(rest.left + rest.width / 2 - box.left).toFixed(1)}px`;
    dot.style.top = `${(rest.top + rest.height / 2 - box.top).toFixed(1)}px`;
    dot.style.setProperty('--dot', String(1 - i / TRAIL_DOTS));
    stage.appendChild(dot);
    dots.push(dot);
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
  return dots;
}

/** Share of the flight home in which the lid shuts from its opened angle to the row's ajar one. */
const LID_SHUT_SHARE = 0.4;

/**
 * Turns the lid of an opened front case from `--lid-open-deg` to `--row-lid-deg` (./motion.ts) over the first
 * part of its flight home, and holds it there (fill forwards), so the lid is not left standing open over the
 * body and snapped to the row's angle on landing (SC-N69). The angles are read from the same variables the
 * stylesheets use; null for a case without an open lid.
 */
function closeLid(picture: Element, ms: number): Animation | null {
  const lid = picture.querySelector('.cp-lid');
  if (!(lid instanceof HTMLElement) || !picture.classList.contains('is-open')) return null;
  const at = (deg: string) => `translateZ(calc(var(--cd) / -2)) rotateX(calc(90deg + ${deg}))`;
  return lid.animate(
    [{ transform: at('var(--lid-open-deg, 105deg)') }, { transform: at('var(--row-lid-deg)') }],
    { duration: ms * LID_SHUT_SHARE, easing: 'ease-in-out', fill: 'forwards' },
  );
}

/**
 * Flies the element: `toRest` from the start box to rest, else from rest to the start box. Returns what
 * stops the flight and takes its dots away (nothing to stop without the Web Animations API).
 */
function fly(el: HTMLElement, start: Box, plan: FlightPlan, toRest: boolean): () => void {
  if (typeof el.animate !== 'function') return () => undefined;
  const picture = el.querySelector('.case-picture') ?? el;
  const way = wayOf(start, picture.getBoundingClientRect(), el.getBoundingClientRect());
  const reduced = reducedMotion();
  const ms = reduced ? REDUCED_FLIGHT_MS : plan.ms;
  const frames = flightFrames(plan.flight, way, reduced);
  const run = el.animate(toRest ? frames : reversed(frames), {
    duration: ms,
    easing: reduced ? 'linear' : 'ease-in-out',
    // Home, the case stays on its place until the view lets it go.
    fill: toRest ? 'none' : 'forwards',
  });
  const trail = trailFrames(plan.flight, way);
  const dots = reduced ? [] : emitTrail(el, toRest ? trail : reversed(trail), ms);
  const unmark = markMoving(el, 'flight', ms);
  // Home, the lid shuts to the row's ajar angle while the case flies, so it lands as it will stand in its row.
  const lid = toRest ? null : closeLid(picture, ms);
  return () => {
    unmark();
    run.cancel();
    lid?.cancel();
    for (const dot of dots) dot.remove();
  };
}

/**
 * On arrival, the front case starts on its place and flies to the front. The flight is stopped when the
 * effect is undone: a second run (React's development check runs it twice, after the first paint) then
 * measures the case at rest again and flies the whole way, instead of measuring it held at its place by the
 * first flight, which gave a way of nothing that put the case at the front at once (SC-N40).
 */
export function useArrival(
  ref: RefObject<HTMLElement | null>,
  caseNumber: number,
  active: boolean,
  plan: FlightPlan,
) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!active || el === null || plan.ms <= 0) return undefined;
    const place = placeOf(el, caseNumber);
    return place === null ? undefined : fly(el, place, plan, true);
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
    let stop: (() => void) | undefined;
    const timer = window.setTimeout(() => {
      const place = placeOf(el, caseNumber);
      if (place !== null && plan.ms > 0) stop = fly(el, place, plan, false);
    }, motionMs(STAGE_MOTION.closeMs));
    return () => {
      window.clearTimeout(timer);
      stop?.();
    };
  }, [ref, caseNumber, active]);
}

/** What `useReturn` last saw: the selection, and the case on its way home or null. */
interface Seen {
  readonly selected: number | null;
  readonly returning: number | null;
}

/**
 * The case on its way back to the stage, or null: set when the selection goes from a case to
 * none, cleared once it is home or as soon as another case is selected. It is worked out in the
 * same render as the selection's change: a value set afterwards (in an effect) left one frame without
 * the front case, so the case was seen back in its row and then again at the front before it flew
 * home (SC-N40).
 */
export function useReturn(
  selected: number | null,
  travelMs: number = STAGE_MOTION.travelMs,
): number | null {
  const [seen, setSeen] = useState<Seen>({ selected, returning: null });
  let now = seen;
  if (seen.selected !== selected) {
    // Set during the render: React draws again at once, before anything is committed.
    now = { selected, returning: selected === null ? seen.selected : null };
    setSeen(now);
  }
  const { returning } = now;
  useEffect(() => {
    if (returning === null) return undefined;
    // The longest flight home takes the slowest factor; a short straight move under reduced motion. The
    // margin: a slow frame can start the flight late, and the case must be home before it is let go.
    const wait =
      RETURN_MARGIN_MS +
      (reducedMotion() ? REDUCED_FLIGHT_MS : STAGE_MOTION.closeMs + travelMs * FLIGHT_FACTOR_MAX);
    const timer = window.setTimeout(() => {
      setSeen((s) => (s.returning === returning ? { ...s, returning: null } : s));
    }, wait);
    return () => {
      window.clearTimeout(timer);
    };
  }, [returning, travelMs]);
  return returning;
}
