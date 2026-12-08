/**
 * @file   e2e/stageTemplate.ts
 * @brief  The approved template's lines and sizes as the all-sizes test asserts them on a PC (D126, D129,
 *         D131): the studio screen, the rows' feet, the front case's size and its body on the floor in front
 *         of the front row, the row case's size against the template's rule, the owner tag's name size.
 *
 * Responsibility: each function takes the reads of ./stageReads.ts and returns the faults it found as short
 *                 English lines; none means the template holds. The shares of the arena height H are the
 *                 template's (./apps/web/src/stage/rowsShape.ts `AT`, `SAG`; ./rowsShift.ts `FRONT_TIMES`).
 * Depends on:     ./stageReads.ts (types)
 */
import type { ArenaRead, Box, CaseRead, FrontRead, SetRead } from './stageReads.js';

const px = (n: number): string => n.toFixed(1);
const meet = (a: Box, b: Box): boolean =>
  Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1;

// The template (D126, D130): the screen's bottom 0.26 to 0.30 H, the rows' feet 0.44 and 0.64 H in the middle
// and 0.08 H lower at their spans' ends (0.84 and 0.90 of the width), 0.02 H of play, the least distance between
// the rows; the front case 1.7 times a row case, 10 % either way.
const SCREEN_LEAST = 0.26;
const SCREEN_MOST = 0.3;
const SAG = 0.08;
const FEET_PLAY = 0.02;
const FRONT_TIMES = 1.7;
const FRONT_PLAY = 0.1;
const ROWS = { back: { foot: 0.44, span: 0.84 }, front: { foot: 0.64, span: 0.9 } } as const;

/** The screen shown, its bottom between 0.26 and 0.30 H, and no part of a case over it. */
export function screenOf(set: SetRead, arena: ArenaRead, cases: readonly CaseRead[]): string[] {
  const { screen } = set;
  if (screen === null) return ['no studio screen'];
  const h = arena.box.b - arena.box.t;
  const bottom = (screen.b - arena.box.t) / h;
  const found =
    bottom < SCREEN_LEAST - 0.002 || bottom > SCREEN_MOST + 0.002
      ? [`screen bottom at ${bottom.toFixed(3)} H`]
      : [];
  for (const c of cases)
    for (const p of c.parts)
      if (meet(p.box, screen)) found.push(`case ${c.n} ${p.what} over the screen`);
  return found;
}

/**
 * Each row's feet (its pictures' bottoms) on the template's line at their x, 0.02 H of play: the lines are the
 * least distance between the rows (D130), so the back row may stand higher and the front row lower, never the
 * other way; the front row only while no case is at the front (with one there it makes room, D129).
 */
export function feetOf(cases: readonly CaseRead[], arena: ArenaRead, idle: boolean): string[] {
  const { box } = arena;
  const w = box.r - box.l;
  const h = box.b - box.t;
  const mid = (box.l + box.r) / 2;
  const widest = Math.round(8.2 * arena.plateFont);
  return (['back', 'front'] as const).flatMap((row) => {
    if (row === 'front' && !idle) return [];
    const { foot, span } = ROWS[row];
    const half = Math.min((span * w) / 2, w / 2 - widest / 2 - 1);
    const worst = cases
      .filter((c) => c.back === (row === 'back') && c.picture !== null)
      .reduce((most, c) => {
        const pic = c.picture ?? box;
        const x = Math.min(Math.abs((pic.l + pic.r) / 2 - mid), half);
        const line = box.t + foot * h + SAG * h * (x / half) ** 2;
        // How far the row stands towards the other one: the back row down, the front row up.
        const toward = row === 'back' ? pic.b - line : line - pic.b;
        return Math.max(most, toward);
      }, 0);
    return worst > FEET_PLAY * h
      ? [`${row} row's feet ${(worst / h).toFixed(3)} H past its line towards the other row`]
      : [];
  });
}

/** The case at the front 1.7 times as wide as a row case (10 % either way). */
export function frontOf(set: SetRead): string[] {
  const { rowCase, frontCase } = set;
  if (rowCase === null || frontCase === null || rowCase <= 0) return [];
  const times = frontCase / rowCase;
  return Math.abs(times / FRONT_TIMES - 1) > FRONT_PLAY
    ? [`front case ${px(frontCase)} px, ${times.toFixed(2)} times a row case`]
    : [];
}

/**
 * With a case at the front, its body (its front face and latches) on the floor in front of the front row's
 * feet line (D131): its top under the line's middle, which the front row's cases give (each case's foot less
 * the line's fall at its x; the row parts and moves only along its line).
 */
export function floorOf(front: FrontRead, cases: readonly CaseRead[], arena: ArenaRead): string[] {
  const body = front.parts.filter((p) => p.what === 'case' || p.what === 'latch');
  if (body.length === 0) return [];
  const { box } = arena;
  const w = box.r - box.l;
  const h = box.b - box.t;
  const mid = (box.l + box.r) / 2;
  const widest = Math.round(8.2 * arena.plateFont);
  const half = Math.min((ROWS.front.span * w) / 2, w / 2 - widest / 2 - 1);
  const middles = cases
    .filter((c) => !c.back && c.picture !== null)
    .map((c) => {
      const pic = c.picture ?? box;
      const x = Math.min(Math.abs((pic.l + pic.r) / 2 - mid), half);
      return pic.b - SAG * h * (x / half) ** 2;
    });
  if (middles.length === 0) return [];
  const line = Math.max(...middles);
  const top = Math.min(...body.map((p) => p.box.t));
  return top < line - 1
    ? [
        `front case body top ${px(top - box.t)} px, ${px(line - top)} px behind the front row's feet line`,
      ]
    : [];
}

// The template's rule for a row case (D126, D131): 0.78 of the tighter row's pitch, at most the width whose
// closed height (0.75 widths) is 0.155 H, at most 120 px; planned for 30 cases at least (D120); 10 % either way.
const PITCH_SHARE = 0.78;
const ROW_HIGH = 0.155;
const CLOSED_HIGH = 0.75;
const PICTURE_MOST = 120;
const SIZE_PLAY = 0.1;

/** The template's rule for a row case's picture width in this arena with `count` cases. */
export function ruleOf(arena: ArenaRead, count: number): number {
  const { box } = arena;
  const w = box.r - box.l;
  const h = box.b - box.t;
  const m = Math.max(count, 30);
  const back = Math.round((m * 14) / 30);
  const widest = Math.round(8.2 * arena.plateFont);
  const pitch = (row: 'back' | 'front', n: number): number => {
    const half = Math.min((ROWS[row].span * w) / 2, w / 2 - widest / 2 - 1);
    return n > 1 ? (2 * half) / (n - 1) : Number.POSITIVE_INFINITY;
  };
  const byPitch = PITCH_SHARE * Math.min(pitch('back', back), pitch('front', m - back));
  return Math.min(byPitch, (ROW_HIGH * h) / CLOSED_HIGH, PICTURE_MOST);
}

/** A row case within 10 % of the template's rule (D131). */
export function sizeOf(set: SetRead, arena: ArenaRead, count: number): string[] {
  const { rowCase } = set;
  if (rowCase === null) return [];
  const rule = ruleOf(arena, count);
  return Math.abs(rowCase / rule - 1) > SIZE_PLAY
    ? [
        `row case ${px(rowCase)} px, ${((rowCase / rule) * 100).toFixed(0)} % of the rule's ${px(rule)} px`,
      ]
    : [];
}

/** The owner tag's name never larger than the lead size (D126). */
export function nameOf(set: SetRead): string[] {
  const { name, lead } = set;
  if (name === null || lead === null) return [];
  return name > lead + 0.5 ? [`tag name ${px(name)} px, lead ${px(lead)} px`] : [];
}
