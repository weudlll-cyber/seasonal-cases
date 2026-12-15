/**
 * @file   apps/web/src/stage/flight.test.ts
 * @brief  Tests the flights' keyframes: they start on the start box and end at rest, differ by
 *         flight, use the same transform functions in every frame, run backwards for the way home,
 *         and are plain and straight under reduced motion.
 */
import { describe, expect, it } from 'vitest';

import { flightFrames, reversed, trailFrames, type Way } from './flight.js';
import { FLIGHTS } from './variety.js';

const way: Way = { dx: -300, dy: 120, sx: 0.4, sy: 0.4 };
const functionsOf = (t: unknown): string =>
  String(t)
    .match(/[a-zY]+\(/g)
    ?.join('') ?? '';

describe('flightFrames', () => {
  it.each(FLIGHTS)('%s starts on the start box and ends at rest', (flight) => {
    const frames = flightFrames(flight, way, false);
    expect(frames[0]?.offset).toBe(0);
    expect(frames.at(-1)?.offset).toBe(1);
    expect(String(frames[0]?.['transform'])).toContain('translate(-300.0px, 120.0px)');
    expect(String(frames.at(-1)?.['transform'])).toContain(
      'translate(0.0px, 0.0px) scale(1.000, 1.000)',
    );
  });

  it('uses the same functions in the same order in every frame, so they interpolate', () => {
    for (const flight of FLIGHTS) {
      const shapes = new Set(
        flightFrames(flight, way, false).map((f) => functionsOf(f['transform'])),
      );
      expect(shapes.size).toBe(1);
    }
  });

  it('differs between flights', () => {
    const all = new Set(FLIGHTS.map((f) => JSON.stringify(flightFrames(f, way, false))));
    expect(all.size).toBe(FLIGHTS.length);
  });

  it('starts and ends every flight upright: whole turns only at both ends (SC-N69, case 19 landed upside down)', () => {
    for (const flight of FLIGHTS) {
      const frames = flightFrames(flight, way, false);
      for (const frame of [frames[0], frames.at(-1)]) {
        const turns = [...String(frame?.['transform']).matchAll(/rotate[XY]?\((-?[\d.]+)deg\)/g)];
        expect(turns.length).toBeGreaterThan(0);
        for (const [, deg] of turns) expect(Math.abs(Number(deg)) % 360).toBe(0);
      }
    }
  });

  it('is two plain frames without a turn under reduced motion', () => {
    for (const flight of FLIGHTS) {
      const frames = flightFrames(flight, way, true);
      expect(frames).toHaveLength(2);
      expect(JSON.stringify(frames)).toContain('rotate(0deg) rotateY(0deg)');
    }
  });
});

describe('reversed and the trail', () => {
  it('runs the way home backwards: the end is the start box', () => {
    const back = reversed(flightFrames('arc', way, false));
    expect(back[0]?.offset).toBe(0);
    expect(String(back[0]?.['transform'])).toContain('translate(0.0px, 0.0px)');
    expect(String(back.at(-1)?.['transform'])).toContain('translate(-300.0px, 120.0px)');
  });

  it('follows the same path in bare translations and fades out before the end', () => {
    const trail = trailFrames('hop', way);
    expect(trail[0]?.['transform']).toBe('translate(-300.0px, 120.0px)');
    expect(trail.at(-1)?.['opacity']).toBe(0);
  });
});
