/**
 * @file   apps/web/src/stage/flight.ts
 * @brief  The keyframes of a case's flight between its place and the front: arc, spin, hop, rise,
 *         flip (D116), a short straight move under reduced motion.
 *
 * Responsibility: pure. From the way to go (`Way`: the offset and the size ratio between the two
 *                 boxes, as ./travel.ts measures them) and a flight's name it gives transform
 *                 keyframes that start on the start box and end on the rest state, or the other
 *                 way round for the way home. Every frame uses the same functions in the same
 *                 order, so the browser interpolates them. The trail is the same path as bare
 *                 translations, for the golden dots that follow the case. No clock, no DOM.
 * Depends on:     ./variety.js (type)
 */
import type { Flight } from './variety.js';

/** From the end (rest) box to the start box: the offset and the size ratio of the start. */
export interface Way {
  readonly dx: number;
  readonly dy: number;
  readonly sx: number;
  readonly sy: number;
}

interface Pose {
  // Where along the way (0 = the start, 1 = the end), the lift and the turns at that point.
  readonly at: number;
  readonly lift: number;
  readonly spin: number;
  readonly flip: number;
}

// One list of poses per flight; a pose's lift is a share of the way's length.
const POSES: Record<Flight, readonly Pose[]> = {
  arc: [
    { at: 0, lift: 0, spin: 0, flip: 0 },
    { at: 0.5, lift: 0.28, spin: 0, flip: 0 },
    { at: 1, lift: 0, spin: 0, flip: 0 },
  ],
  spin: [
    { at: 0, lift: 0, spin: -540, flip: 0 },
    { at: 0.55, lift: 0.1, spin: -150, flip: 0 },
    { at: 1, lift: 0, spin: 0, flip: 0 },
  ],
  hop: [
    { at: 0, lift: 0, spin: 0, flip: 0 },
    { at: 0.2, lift: 0.14, spin: 0, flip: 0 },
    { at: 0.4, lift: 0, spin: 0, flip: 0 },
    { at: 0.6, lift: 0.14, spin: 0, flip: 0 },
    { at: 0.8, lift: 0, spin: 0, flip: 0 },
    { at: 1, lift: 0, spin: 0, flip: 0 },
  ],
  rise: [
    { at: 0, lift: 0, spin: 0, flip: 0 },
    { at: 0.4, lift: 0.42, spin: 0, flip: 0 },
    { at: 1, lift: 0, spin: 0, flip: 0 },
  ],
  flip: [
    { at: 0, lift: 0, spin: 0, flip: -540 },
    { at: 0.5, lift: 0.18, spin: 0, flip: -180 },
    { at: 1, lift: 0, spin: 0, flip: 0 },
  ],
};

const hypot = (way: Way): number => Math.max(80, Math.hypot(way.dx, way.dy));

/** The flight's keyframes towards rest, for `Element.animate`. */
export function flightFrames(flight: Flight, way: Way, reduced: boolean): Keyframe[] {
  if (reduced)
    return [
      { transform: pose(way, { at: 0, lift: 0, spin: 0, flip: 0 }) },
      { transform: pose(way, { at: 1, lift: 0, spin: 0, flip: 0 }) },
    ];
  return POSES[flight].map((p) => ({
    offset: p.at,
    transform: pose(way, { ...p, lift: p.lift * hypot(way) }),
  }));
}

/** The same path as bare translations (for the trail's dots, which have no size and no turn). */
export function trailFrames(flight: Flight, way: Way): Keyframe[] {
  return POSES[flight].map((p) => {
    const rest = 1 - p.at;
    const lift = p.lift * hypot(way);
    return {
      offset: p.at,
      transform: `translate(${(way.dx * rest).toFixed(1)}px, ${(way.dy * rest - lift).toFixed(1)}px)`,
      // Gone by the time it arrives, so a dot never lies over the case at the front.
      opacity: p.at >= 0.9 ? 0 : 0.75,
    };
  });
}

/** The way home is the way there, run backwards. */
export const reversed = (frames: Keyframe[]): Keyframe[] =>
  [...frames].reverse().map((f) => ({ ...f, offset: 1 - (f.offset ?? 0) }));

/** One transform (`p.lift` in px here): the same functions in the same order for every frame. */
function pose(way: Way, p: Pose): string {
  const { at, lift, spin, flip } = p;
  const rest = 1 - at;
  const sx = 1 + (way.sx - 1) * rest;
  const sy = 1 + (way.sy - 1) * rest;
  return [
    'perspective(1200px)',
    `translate(${(way.dx * rest).toFixed(1)}px, ${(way.dy * rest - lift).toFixed(1)}px)`,
    `scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`,
    `rotate(${String(spin)}deg)`,
    `rotateY(${String(flip)}deg)`,
  ].join(' ');
}
