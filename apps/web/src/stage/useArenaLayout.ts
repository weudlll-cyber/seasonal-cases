/**
 * @file   apps/web/src/stage/useArenaLayout.ts
 * @brief  Measures the stage's arena and returns the plan: where each case sits, how wide a case is, how
 *         wide the case at the front is, and on a PC the stage set the rows stand on.
 *
 * Responsibility: read the arena's visible box (on a phone the height the screen leaves it), the root
 *                 font and the screen's fit scale, hand them to the plan (./rowsPlan.ts on a PC, D125;
 *                 ./phonePlan.ts on a phone, D118), give the front case's width to ./front.css as
 *                 `--front-cw` on the stage, and plan again whenever any of it changes (a resize, the fit
 *                 scale, the root font). The plan needs no measuring of the cases themselves: a case's box
 *                 follows from its size. A PC plan has two sets of spots, idle and held (the back row
 *                 stays, the front row makes room for the case at the front), and the hook returns the one
 *                 the stage's step asks for (D119), with the plates for it. Returns the spots in px, the
 *                 arena's height, the size to set as `--token`, and on a phone the arena's visible height;
 *                 null where nothing can be measured (a test's DOM has no size), so the cases then stand
 *                 in the middle.
 * Depends on:     react, ./rowsPlan.js, ./rowsShape.js (types), ./phonePlan.js, ./plates.js,
 *                 ./frontBox.js, ./frontGhost.js, ./caseBox.js, ./spots.js (types)
 */
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

import type { Block, Layout, Spot } from './spots.js';
import {
  DEFAULT_PARTS,
  FRONT_LEAST,
  frontBlock,
  frontShape,
  frontWidths,
  isShort,
  preferredFront,
  type Arena,
  type FrontParts,
} from './frontBox.js';
import { measureFrontParts } from './frontGhost.js';
import { planPhone } from './phonePlan.js';
import { platesFor, type PlateSlot } from './plates.js';
import { boxOf, CASE_RATIO, LEG_FULL, widestPlate, type Box } from './caseBox.js';
import { planRows } from './rowsPlan.js';
import type { RowsInput, StageShape } from './rowsShape.js';

// The count every size is planned for at least (D120): a show of fewer cases never gets larger ones.
const SIZE_FOR = 30;
// The scrollbar's width is always kept free, so the layout does not flip when one appears.
const SCROLLBAR = 17;
// A phone (CSS: under 700 px): the arena shows this share of what the screen has under the plaques,
// at least 240 px; the front case stands under it in the page's flow and takes what is left, less
// the owner's caption, the label and the meaning (about 150 px) and a margin.
const PHONE_BELOW = 700;
const PHONE_SHARE = 0.52;
const PHONE_ARENA_LEAST = 240;
const PHONE_EXTRAS = 150;

interface Reading {
  readonly width: number;
  readonly height: number;
  // The scrollbar's width kept free: a phone's, else 0.
  readonly reserve: number;
  readonly fontPx: number;
  readonly fit: number;
  // On a phone: the height left in the screen under the arena, for the front case; else null.
  readonly free: number | null;
  // The text parts of the front case, as the page's CSS sizes them.
  readonly parts: FrontParts;
  readonly key: string;
}

export type ArenaLayout = Layout & {
  // The value of `--token`: the case's stand width before the fit scale.
  token: number;
  // On a phone: the arena's visible height (it scrolls down inside it); else null.
  visible: number | null;
  // The value of `--leg`: the tables' legs in case widths (shorter where room is tight, D119).
  leg: number;
  // Each case's owner plate: its widest width and its line (./plates.ts), in the cases' order.
  plates: PlateSlot[];
  // The value of `--plate-h`: one plate line's height in px.
  plateH: number;
  // The picture's ratio (`--ratio`).
  ratio: number;
  // The cases stand without tables on the stage (D125, ./rowsPlan.ts).
  bare: boolean;
  // On a PC: the stage set the rows stand on (./StageSet.tsx); on a phone null.
  shape: StageShape | null;
  // The scrollbar's width kept free (the spots are shifted by half of it).
  reserve: number;
};

/** What the screen is now, or null where there is nothing to measure. */
function read(scroller: HTMLElement, count: number): Reading | null {
  const phone = window.innerWidth < PHONE_BELOW;
  // Only a phone's arena scrolls (down); the PC arena never does, so its whole box is planned (D120).
  const reserve = phone ? SCROLLBAR : 0;
  const width = scroller.offsetWidth - reserve;
  const screen = scroller.closest<HTMLElement>('.stage-screen');
  const stage = scroller.closest<HTMLElement>('.stage');
  if (width <= 0 || screen === null || stage === null) return null;
  const left = screen.clientHeight - stage.offsetTop;
  const height = phone
    ? Math.max(PHONE_ARENA_LEAST, Math.round(left * PHONE_SHARE))
    : scroller.offsetHeight;
  if (height <= 0) return null;
  const fontPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const fit = parseFloat(getComputedStyle(scroller).getPropertyValue('--fit')) || 1;
  const free = phone ? Math.round(left - height - 16) : null;
  const parts = measureFrontParts(stage) ?? DEFAULT_PARTS;
  const key = [count, width, height, fontPx, fit, free, parts.gem, parts.label, parts.meaning].join(
    ':',
  );
  return { width, height, reserve, fontPx, fit, free, parts, key };
}

/** The two plans (idle: nothing at the front; held: a case at the front, D119) and the front's width. */
interface Plans {
  readonly idle: ArenaLayout;
  readonly held: ArenaLayout;
  readonly front: number;
}

/** A plan's layout with its plates: clear of the cases, each other, the parts `blocks` and the walls. */
function laid(
  plan: { spots: readonly Spot[]; height: number; box: Box },
  r: Reading,
  blocks: readonly Block[],
): Pick<ArenaLayout, 'spots' | 'height' | 'plates' | 'plateH' | 'visible' | 'reserve'> {
  const { spots, height, box } = plan;
  const room = { width: r.width, height, blocks };
  return {
    spots,
    height,
    plates: platesFor(spots, box, room, widestPlate(r.fontPx, r.fit)),
    plateH: box.plate,
    visible: null,
    reserve: r.reserve,
  };
}

/** The phone's grid: one plan serves both, as the front case stands under the arena. */
function phonePlans(count: number, r: Reading, preferred: number, free: number): Plans {
  const phone = planPhone(
    { width: r.width, height: r.height, fontPx: r.fontPx, fit: r.fit },
    count,
  );
  const front = Math.min(preferred, Math.max(FRONT_LEAST, (free - PHONE_EXTRAS) / 1.25));
  const box = boxOf(phone.size, r.fontPx, r.fit);
  const layout: ArenaLayout = {
    ...laid({ ...phone.layout, box }, r, []),
    visible: r.height,
    token: phone.size / r.fit,
    leg: LEG_FULL,
    ratio: CASE_RATIO,
    bare: false,
    shape: null,
  };
  return { idle: layout, held: layout, front };
}

/** The plans for `count` cases: each layout, the stand width as `--token`, the front case's width. */
function planFor(count: number, r: Reading): Plans {
  const short = isShort(window.innerWidth, window.innerHeight);
  const preferred = preferredFront(r.fontPx, r.fit, short);
  if (r.free !== null) return phonePlans(count, r, preferred, r.free);
  const arena: Arena = { width: r.width, height: r.height, short, parts: r.parts };
  // Only the front widths whose case, label and meaning stand inside the arena's height (the arena is never
  // lower than 14 rem and the text scales with the root font, so the least width, 96 px, always does); else
  // the least width.
  const widths = frontWidths(preferred);
  const fitting = widths.filter((w) => {
    const block = frontBlock(arena, w);
    return block.height + block.bottom <= r.height;
  });
  const input: RowsInput = {
    width: r.width,
    height: r.height,
    fontPx: r.fontPx,
    fit: r.fit,
    ratio: CASE_RATIO,
    plate: widestPlate(r.fontPx, r.fit),
    fronts: fitting.length > 0 ? fitting : widths.slice(-1),
    frontFor: (front) => frontShape(arena, front),
  };
  const plan = planRows(input, count, SIZE_FOR);
  const front = frontShape(arena, plan.front);
  const common = {
    token: plan.size / r.fit,
    leg: plan.leg,
    ratio: CASE_RATIO,
    bare: plan.bare,
    shape: plan.shape,
  };
  // Held, the plates keep clear of the front case: of its label and meaning, and of the case and its
  // risen artifact where the plan keeps the back row clear of them (./rowsShape.ts `level`).
  const blocks = plan.level >= 2 ? [front.lower] : [front.upper, front.lower];
  return {
    idle: { ...laid({ spots: plan.idle, height: r.height, box: plan.box }, r, []), ...common },
    held: { ...laid({ spots: plan.held, height: r.height, box: plan.box }, r, blocks), ...common },
    front: plan.front,
  };
}

/** The spots are centres in the arena's width less the scrollbar's: shifted by half of it. */
const shifted = (l: ArenaLayout): ArenaLayout => ({
  ...l,
  spots: l.spots.map((s) => ({ x: s.x + l.reserve / 2, y: s.y })),
});

/**
 * The layout for `count` cases: the idle plan, or while a case is at the front or on its way back
 * (`held`) the plan that clears the front case's box.
 */
export function useArenaLayout(
  count: number,
  held: boolean,
): {
  scroller: RefObject<HTMLDivElement | null>;
  layout: ArenaLayout | null;
} {
  const scroller = useRef<HTMLDivElement>(null);
  const [plans, setPlans] = useState<Pick<Plans, 'idle' | 'held'> | null>(null);
  const seen = useRef('');
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el === null) return undefined;
    const lay = (): void => {
      const reading = read(el, count);
      if (reading === null || reading.key === seen.current) return;
      seen.current = reading.key;
      const { idle, held: heldPlan, front } = planFor(count, reading);
      el.closest<HTMLElement>('.stage')?.style.setProperty(
        '--front-cw',
        `${String(Math.round(front))}px`,
      );
      setPlans({ idle: shifted(idle), held: shifted(heldPlan) });
    };
    lay();
    // A test's DOM has neither a size nor a ResizeObserver.
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(lay);
    observer.observe(el);
    // The screen's own height changes the room a phone's arena and front case have.
    const screen = el.closest('.stage-screen');
    if (screen !== null) observer.observe(screen);
    // The fit scale (`--fit`, the kit's `useFitScale`) is set on the screen's style and changes the
    // cases' size without changing the arena's box: plan again when the style changes.
    const styled =
      typeof MutationObserver === 'undefined'
        ? null
        : new MutationObserver(() => {
            lay();
          });
    if (screen !== null) styled?.observe(screen, { attributes: true, attributeFilter: ['style'] });
    return () => {
      observer.disconnect();
      styled?.disconnect();
    };
  }, [count]);
  return { scroller, layout: plans === null ? null : held ? plans.held : plans.idle };
}
