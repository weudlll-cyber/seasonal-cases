/**
 * @file   e2e/stageTemplate.ts
 * @brief  The approved template's lines and sizes as the all-sizes test asserts them on a PC (D126, D129,
 *         D131, D133): the studio screen, the rows' feet, the front case's size and its label and meaning
 *         inside the arena, the row case's size against the template's rule (below it only where the planner
 *         says the plates need it), the owner tag's name size.
 *
 * Responsibility: each function takes the reads of ./stageReads.ts and returns the faults it found as short
 *                 English lines; none means the template holds. The shares of the arena height H are the
 *                 template's (./apps/web/src/stage/rowsShape.ts `AT`, `SAG`; ./rowsShift.ts `FRONT_TIMES`).
 * Depends on:     ./stageReads.ts (types)
 */
import type { ArenaRead, Box, CaseRead, FrontRead, Part, SetRead } from './stageReads.js';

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

/**
 * The studio screen as the plan reports it (D135, `limit` of ./apps/web/src/stage/rowsSearch.ts): with `rule` as
 * in the template (shown, bottom 0.26 to 0.30 H); with `screen-lower` shown, its bottom at most 0.30 H (lower
 * than 0.26 H is allowed only here); with `screen-out` or `plates` not drawn; no limit (a phone) is not judged.
 * Never a part of a case over it.
 */
export function screenOf(
  set: SetRead,
  arena: ArenaRead,
  cases: readonly CaseRead[],
  limit: string | null,
): string[] {
  const { screen } = set;
  if (limit === null) return [];
  const out = limit === 'screen-out' || limit === 'plates';
  if (screen === null) return out ? [] : [`no studio screen, the plan says ${limit}`];
  if (out) return [`studio screen shown, the plan says ${limit}`];
  const h = arena.box.b - arena.box.t;
  const bottom = (screen.b - arena.box.t) / h;
  const least = limit === 'rule' ? SCREEN_LEAST - 0.002 : 0;
  const found =
    bottom < least || bottom > SCREEN_MOST + 0.002
      ? [`screen bottom at ${bottom.toFixed(3)} H, the plan says ${limit}`]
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
  const widest = Math.round(7.9 * arena.plateFont);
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
 * With a case at the front, its label and its meaning (the pill) whole inside the arena on a PC (D133): the
 * front case may stand on the free floor or up into the dimmed front row, its text under it never leaves the
 * arena.
 */
export function labelsOf(front: FrontRead, arena: ArenaRead): string[] {
  const { box } = arena;
  const out = (p: Part): boolean =>
    p.box.l < box.l - 0.5 ||
    p.box.r > box.r + 0.5 ||
    p.box.t < box.t - 0.5 ||
    p.box.b > box.b + 0.5;
  return front.parts
    .filter((p) => p.what === 'label' || p.what === 'pill')
    .filter(out)
    .map(
      (p) =>
        `front ${p.what} ${px(p.box.t - box.t)} to ${px(p.box.b - box.t)} px, the arena ${px(box.b - box.t)} px high`,
    );
}

// The template's rule for a row case (D126, D131): 0.78 of the tighter row's pitch, at most the width whose
// closed height (0.75 widths) is 0.155 H, at most 120 px; planned for the show's own count (D134); 10 % either way.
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
  const m = count;
  const back = Math.round((m * 14) / 30);
  const widest = Math.round(7.9 * arena.plateFont);
  const pitch = (row: 'back' | 'front', n: number): number => {
    const half = Math.min((ROWS[row].span * w) / 2, w / 2 - widest / 2 - 1);
    return n > 1 ? (2 * half) / (n - 1) : Number.POSITIVE_INFINITY;
  };
  const byPitch = PITCH_SHARE * Math.min(pitch('back', back), pitch('front', m - back));
  return Math.min(byPitch, (ROW_HIGH * h) / CLOSED_HIGH, PICTURE_MOST);
}

/**
 * A row case at the template's rule, 10 % either way (D131), or below it only where the planner says the plates
 * need it (`limit` 'plates', D133, D135: the screen has left by then, ./apps/web/src/stage/rowsPlan.ts); never above it.
 */
export function sizeOf(
  set: SetRead,
  arena: ArenaRead,
  look: { count: number; limit: string | null },
): string[] {
  const { rowCase } = set;
  if (rowCase === null) return [];
  const rule = ruleOf(arena, look.count);
  const below = rowCase / rule < 1 - SIZE_PLAY && look.limit !== 'plates';
  return below || rowCase / rule > 1 + SIZE_PLAY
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
