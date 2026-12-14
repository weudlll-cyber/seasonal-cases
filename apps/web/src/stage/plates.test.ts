/**
 * @file   apps/web/src/stage/plates.test.ts
 * @brief  Tests the owner plates' placement (D127, D128, D129): each plate starts right under its own case,
 *         at most `PLATE_TOP` px under its foot, and centred; room gives ten characters; neighbours in a row
 *         share the pitch and never meet; a row too tight for whole plates is staggered, each plate whole,
 *         the low ones one plate line under their neighbours' (on an arc, under the lower neighbour's) and
 *         never more; a plate is narrower, never moved, where the front case's parts are in its way. The
 *         plates of the PC's rows at the owner's arenas: ./rowsPlan.test.ts.
 */
import { describe, expect, it } from 'vitest';

import { PC_LEVELS, plateLevels, PLATE_APART } from './plateLevels.js';
import { lowDrop, PLATE_TOP, plateDrop, platesFor } from './plates.js';
import { boxOf, footOf, widestPlate } from './caseBox.js';

describe('an owner plate', () => {
  const box = boxOf(60, 16, 1);
  const room = { width: 400, height: 300, blocks: [] };
  const widest = widestPlate(16, 1);

  it('has ten characters at least at the small text token, and more where nothing is near (D136)', () => {
    const [only] = platesFor([{ x: 200, y: 100 }], box, room, { widest });
    expect(only).toMatchObject({ dy: plateDrop(box).dy, level: 0, low: false });
    // As many as fit, up to the longest name's 32 characters.
    expect(only?.width).toBeGreaterThan(widest);
    expect(only?.width).toBeLessThanOrEqual(3.2 * widest + 1e-9);
    // The kit's small token at a 16 px root: 14 px, ten wide letters, the ellipsis, the dot and padding.
    expect(widest).toBe(Math.round(7.9 * 14));
  });

  it('starts right under its case, at most PLATE_TOP px below its foot', () => {
    for (const size of [36, 44, 60, 100, 128]) {
      const b = boxOf(size, 16, 1);
      const { top } = plateDrop(b);
      expect(top).toBeGreaterThanOrEqual(0);
      expect(top).toBeLessThanOrEqual(PLATE_TOP);
      // The lift is from the place the box lays the plate at (under the stand).
      expect(footOf(100, b) + top).toBeCloseTo(100 - b.h / 2 + b.stand + plateDrop(b).dy, 9);
    }
  });

  it('shares the pitch with its neighbours in a row, which never meet', () => {
    const pitch = 70;
    const spots = [0, 1, 2, 3].map((i) => ({ x: 80 + i * pitch, y: 100 }));
    const slots = platesFor(spots, box, room, { widest });
    slots.forEach((s) => {
      expect(s.width).toBeLessThanOrEqual(pitch - PLATE_APART);
      expect(s.dy).toBe(plateDrop(box).dy);
    });
  });

  it('staggers a row too tight for whole plates: every second one a line lower, each whole (D128)', () => {
    const pitch = 70;
    const spots = [0, 1, 2, 3].map((i) => ({ x: 80 + i * pitch, y: 100 }));
    const levels = plateLevels([spots], widest);
    expect(levels).toEqual([0, 1, 0, 1]);
    const slots = platesFor(spots, box, room, { widest, levels });
    slots.forEach((s, i) => {
      expect(s.width).toBeGreaterThanOrEqual(widest);
      expect(s.level).toBe(levels[i]);
      expect(s.dy).toBe(plateDrop(box).dy + s.level * lowDrop(box));
    });
  });

  it('on an arc, stands a low plate one line under the lower neighbour’s plate, never more', () => {
    // Each case 6 px lower than the one before it, as towards a PC row's end; closer than a whole plate.
    const spots = [0, 1, 2, 3].map((i) => ({ x: 80 + i * 100, y: 100 + 6 * i }));
    const levels = plateLevels([spots], widest);
    expect(levels).toEqual([0, 1, 0, 1]);
    const slots = platesFor(spots, box, { ...room, width: 500, height: 400 }, { widest, levels });
    const top = (i: number): number => footOf(spots[i]?.y ?? 0, box) + plateDrop(box).top;
    slots.forEach((s) => {
      expect(s.width).toBeGreaterThanOrEqual(widest);
      if (!s.low) expect(s.dy).toBe(plateDrop(box).dy);
    });
    // Case 1 low: under case 2's plate (6 px lower than its own line), one plate line and its gap.
    expect(top(1) + (slots[1]?.dy ?? 0) - plateDrop(box).dy).toBeCloseTo(top(2) + lowDrop(box), 9);
  });

  it('staggers a row whose held plan is tight though its idle one is not, so no plate changes height', () => {
    const idle = [0, 1, 2].map((i) => ({ x: 80 + i * 150, y: 100 }));
    const held = [0, 1, 2].map((i) => ({ x: 80 + i * 70, y: 100 }));
    expect(plateLevels([idle], widest)).toEqual([0, 0, 0]);
    expect(plateLevels([idle, held], widest)).toEqual([0, 1, 0]);
  });

  it('staggers on up to three levels where two are not enough, each plate whole and a line under the one above (D133)', () => {
    // 115 px of plate and gap over 3 pitches of 44: two levels would leave two plates 88 px apart.
    const pitch = 44;
    const spots = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 60 + i * pitch, y: 100 }));
    const two = plateLevels([spots], widest, 2);
    const three = plateLevels([spots], widest, PC_LEVELS);
    expect(two).toEqual([0, 1, 0, 1, 0, 1]);
    expect(three).toEqual([0, 1, 2, 0, 1, 2]);
    const slots = platesFor(spots, box, { ...room, width: 600 }, { widest, levels: three });
    slots.forEach((s, i) => {
      expect(s.width).toBeGreaterThanOrEqual(widest);
      expect(s.level).toBe(three[i]);
      expect(s.dy).toBe(plateDrop(box).dy + s.level * lowDrop(box));
    });
    // Never more than the row needs: room for two levels gives two, room for none gives one.
    expect(plateLevels([spots], widest, 1)).toEqual([0, 0, 0, 0, 0, 0]);
    expect(
      plateLevels([[0, 1, 2, 3].map((i) => ({ x: i * 70, y: 100 }))], widest, PC_LEVELS),
    ).toEqual([0, 1, 0, 1]);
  });

  it('keeps plates narrower than ten characters only where three levels are still too few', () => {
    // 4 pitches of 30 hold no whole plate on three levels (90 px): the plates take the room there is.
    const spots = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 60 + i * 30, y: 100 }));
    const levels = plateLevels([spots], widest, PC_LEVELS);
    expect(levels).toEqual([0, 1, 2, 0, 1, 2]);
    const slots = platesFor(spots, box, { ...room, width: 600 }, { widest, levels });
    slots.forEach((s) => {
      expect(s.width).toBeLessThan(widest);
    });
  });

  it('takes the pitch of its own row only: a second row starts where x falls back', () => {
    const spots = [
      { x: 100, y: 100 },
      { x: 300, y: 100 },
      { x: 120, y: 220 },
    ];
    const slots = platesFor(spots, box, { ...room, height: 400 }, { widest });
    slots.forEach((s) => {
      expect(s.width).toBeGreaterThanOrEqual(widest);
    });
  });

  it('is narrower, never moved, where a part of the front case is in its way', () => {
    // A block over the plate's line beside the case (from 30 px right of its centre on).
    const y0 = footOf(100, box) + plateDrop(box).top;
    const blocks = [{ x0: 230, x1: 330, bottom: 300 - y0 - box.plate, height: box.plate }];
    const [only] = platesFor([{ x: 200, y: 100 }], box, { ...room, blocks }, { widest });
    expect(only?.dy).toBe(plateDrop(box).dy);
    expect(only?.width).toBeLessThanOrEqual(60);
  });
});
