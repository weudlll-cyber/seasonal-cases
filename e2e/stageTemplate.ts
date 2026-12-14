/**
 * @file   e2e/stageTemplate.ts
 * @brief  The approved template's lines and sizes as the all-sizes test asserts them on a PC (D126, D129,
 *         D131, D133, D143, D144): the studio screen at half its full height or gone, the rows' distance and
 *         their place on the stage's bottom, the front case's size and its label and meaning inside the
 *         arena, the row case's size against the template's rule (below it only where the planner says the
 *         plates need it), the owner tag's name size, the chat strip's least height.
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

// The template (D126, D130): the screen's bottom 0.26 to 0.30 H, the rows' feet 0.20 H apart (their lines 0.44
// and 0.64 H) and 0.08 H lower at their spans' ends (0.84 and 0.90 of the width), 0.02 H of play, the least
// distance between the rows; the front case 1.7 times a row case, 10 % either way. The screen's full height is
// from 0.045 to 0.30 H, and it is shown at half of that at least (D143).
const SCREEN_TOP = 0.045;
const SCREEN_LEAST = 0.26;
const SCREEN_MOST = 0.3;
const SCREEN_FLOOR = 0.5;
// The kit's least chat strip height, px (css/dock.css:35).
const CHAT_LEAST = 100;
const SAG = 0.08;
const FEET_PLAY = 0.02;
// What the planner keeps free under the lowest name line, px (./apps/web/src/stage/rowsRoom.ts).
const FLOOR_GAP = 2;
// The plate levels a PC's row keeps under its highest (D133) and the gap over each (./apps/web/src/stage/plates.ts).
const KEPT_LEVELS = 2;
const LOW_GAP = 2;
const FRONT_TIMES = 1.7;
const FRONT_PLAY = 0.1;
const ROWS = { back: { foot: 0.44, span: 0.84 }, front: { foot: 0.64, span: 0.9 } } as const;

/** A screen that is shown stands at half its full height at least (D143). */
function halfOf(screen: Box, h: number): string[] {
  const high = screen.b - screen.t;
  const least = SCREEN_FLOOR * (SCREEN_MOST - SCREEN_TOP) * h;
  return high < least - 1
    ? [`screen ${px(high)} px high, half its full height is ${px(least)} px`]
    : [];
}

/**
 * The studio screen as the plan reports it (D135, `limit` of ./apps/web/src/stage/rowsSearch.ts): with `rule` as
 * in the template (shown, bottom 0.26 to 0.30 H); with `screen-lower` shown, its bottom at most 0.30 H (lower
 * than 0.26 H is allowed only here); with `screen-out` or `plates` not drawn; no limit (a phone) is not judged.
 * Shown, it is at least half its full height (D143). Never a part of a case over it.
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
  found.push(...halfOf(screen, h));
  for (const c of cases)
    for (const p of c.parts)
      if (meet(p.box, screen)) found.push(`case ${c.n} ${p.what} over the screen`);
  return found;
}

/**
 * The rows at least their lines' distance apart (D130), 0.02 H of play, and as a whole on the stage's bottom
 * (D144): the lowest name line at most 0.02 H above the arena's bottom, plus the plate levels the plan keeps
 * free for owners who do not stand there (D153: two under the highest, each a plate and `LOW_GAP`). That the
 * planned lines themselves end on the bottom is ../apps/web/src/stage/rowsPlan.test.ts's to show. Only while
 * no case is at the front (with one there the front row makes room, D129).
 */
export function feetOf(cases: readonly CaseRead[], arena: ArenaRead, idle: boolean): string[] {
  if (!idle) return [];
  const { box } = arena;
  const w = box.r - box.l;
  const h = box.b - box.t;
  const mid = (box.l + box.r) / 2;
  const widest = Math.round(7.9 * arena.plateFont);
  // How far below its line each of a row's pictures stands.
  const offs = (row: 'back' | 'front'): number[] => {
    const { foot, span } = ROWS[row];
    const half = Math.min((span * w) / 2, w / 2 - widest / 2 - 1);
    return cases.flatMap((c) => {
      const pic = c.picture;
      if (c.back !== (row === 'back') || pic === null) return [];
      const x = Math.min(Math.abs((pic.l + pic.r) / 2 - mid), half);
      return [pic.b - (box.t + foot * h + SAG * h * (x / half) ** 2)];
    });
  };
  const found: string[] = [];
  const back = offs('back');
  const front = offs('front');
  const together = Math.max(...back) - Math.min(...front);
  if (back.length > 0 && front.length > 0 && together > FEET_PLAY * h)
    found.push(`the rows ${(together / h).toFixed(3)} H closer than their lines`);
  const floor = floorOf(cases, box);
  const line = Math.max(0, ...cases.map((c) => (c.plate === null ? 0 : c.plate.b - c.plate.t)));
  if (floor !== null && floor > FEET_PLAY * h + FLOOR_GAP + KEPT_LEVELS * (line + LOW_GAP))
    found.push(`the lowest name line ${px(floor)} px above the stage's bottom`);
  return found;
}

/**
 * How far above the arena's bottom the lowest name line ends; null where no name is shown. A case whose owner
 * is still secret counts with the line it will carry, as far under its picture as the shown ones hang.
 */
function floorOf(cases: readonly CaseRead[], box: Box): number | null {
  const hang = cases.flatMap((c) =>
    c.plate === null || c.picture === null ? [] : [c.plate.b - c.picture.b],
  );
  if (hang.length === 0) return null;
  const under = Math.max(...hang);
  return (
    box.b -
    Math.max(...cases.map((c) => c.plate?.b ?? (c.picture === null ? box.t : c.picture.b + under)))
  );
}

/** On a PC with the chat docked, its strip never under the kit's least height (D143); null: no strip. */
export function chatOf(height: number | null): string[] {
  return height !== null && height < CHAT_LEAST - 0.5
    ? [`chat strip ${px(height)} px, the kit's least is ${String(CHAT_LEAST)}`]
    : [];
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
