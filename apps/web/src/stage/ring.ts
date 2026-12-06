/**
 * @file   apps/web/src/stage/ring.ts
 * @brief  The geometry of one ring of cases: its points and its length measured in case boxes.
 *
 * Responsibility: pure. A ring is a superellipse arc standing on the arena's floor (an ellipse where the
 *                 stage is tall, boxier where it is low and wide, SC-N32); `boxLength` measures how many
 *                 boxes it takes to follow it, `evenAlong` puts points evenly along it, so ./arc.ts can ask
 *                 how many cases a ring holds.
 * Depends on:     nothing
 */

export const SAMPLES = 160;

export interface Ring {
  readonly rx: number;
  readonly ry: number;
  // 2 / p of the ring's superellipse (1: an ellipse; less: boxier, SC-N32).
  readonly e: number;
}

/** The point of a ring at the angle a, relative to the arc's centre on the floor: x to the right, y up. */
export function onRing(ring: Ring, a: number): { x: number; y: number } {
  const c = Math.cos(a);
  return {
    x: Math.sign(c) * Math.abs(c) ** ring.e * ring.rx,
    y: Math.abs(Math.sin(a)) ** ring.e * ring.ry,
  };
}

/** The angle of the point u (0 to 1) along the arc, from its left end to its right end. */
export const angleAt = (u: number, from: number): number =>
  Math.PI * (1 - from - u * (1 - 2 * from));

/**
 * The ring's arc measured in boxes: how many case boxes (w by h) it takes to follow it, where a step
 * from one sample to the next counts as much as the box's larger relative move. Where the arc runs steep
 * a case needs a box's height, where it runs flat its width. Entry i is the length up to sample i.
 */
export function boxLength(ring: Ring, w: number, h: number, from: number): number[] {
  const cumulative: number[] = [0];
  let last = onRing(ring, angleAt(0, from));
  for (let i = 1; i <= SAMPLES; i += 1) {
    const next = onRing(ring, angleAt(i / SAMPLES, from));
    const step = Math.max(Math.abs(next.x - last.x) / w, Math.abs(next.y - last.y) / h);
    cumulative.push((cumulative[i - 1] ?? 0) + step);
    last = next;
  }
  return cumulative;
}

/** u at which each of `count` points lies, evenly along the arc in boxes, the arc's ends included. */
export function evenAlong(cumulative: readonly number[], count: number): number[] {
  const length = cumulative[SAMPLES] ?? 1;
  const out: number[] = [];
  let at = 1;
  for (let c = 0; c < count; c += 1) {
    // From the first end to the other, both ends included (one point stands in the middle).
    const want = count === 1 ? length / 2 : (c / (count - 1)) * length;
    while (at < SAMPLES && (cumulative[at] ?? 0) < want) at += 1;
    const lo = cumulative[at - 1] ?? 0;
    const hi = cumulative[at] ?? lo + 1;
    out.push((at - 1 + (want - lo) / Math.max(1e-9, hi - lo)) / SAMPLES);
  }
  return out;
}

/** 2 / p for the outer ring's height-to-width ratio: p is 2 (an ellipse) from 0.5 up, to 4 at 0.25 and below. */
export const exponentOf = (aspect: number): number =>
  2 / Math.min(4, Math.max(2, 2 + (0.5 - aspect) * 8));
