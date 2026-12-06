/**
 * @file   apps/web/src/stage/useArenaLayout.ts
 * @brief  Measures the stage's arena and returns the plan (./stagePlan.ts): where each case sits, how
 *         wide a case is and how wide the case at the front is.
 *
 * Responsibility: read the arena's visible box (on a phone the height the screen leaves it), the root
 *                 font and the screen's fit scale, hand them to the plan, give the front case's width
 *                 to ./front.css as `--front-cw` on the stage, and plan again whenever any of it
 *                 changes (a resize, the fit scale, the root font). The plan needs no measuring of
 *                 the cases themselves: a case's box follows from its size. Plans twice, idle (the whole
 *                 arena) and held (clear of the front case), and returns the one the stage's step
 *                 asks for (D119). Returns the spots in px,
 *                 the arena's height, the size to set as `--token`, and on a phone the arena's visible
 *                 height; null where nothing can be measured (a test's DOM has no size), so the cases
 *                 then stand in the middle.
 * Depends on:     react, @sc/contracts, ./stagePlan.js, ./rowsPlan.js, ./stageLook.js, ./arc.js (types)
 */
import { CASES_RANGE, type StageLook } from '@sc/contracts';
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

import { NO_BLOCK, type Block, type Layout } from './arc.js';
import {
  DEFAULT_PARTS,
  FRONT_LEAST,
  frontBlock,
  frontWidths,
  isShort,
  preferredFront,
  type FrontParts,
} from './frontBox.js';
import { measureFrontParts } from './frontGhost.js';
import { planPhone } from './phonePlan.js';
import { platesFor, type PlateSlot } from './plates.js';
import { boxOf, CASE_RATIO, LEG_FULL, widestPlate } from './caseBox.js';
import { planRows, type RowBand } from './rowsPlan.js';
import { isRows, RATIO_OF } from './stageLook.js';
import { planIdle, planStage, type PlanInput } from './stagePlan.js';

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
  // The value of `--plate-h`: one plate line's height in px (the cases' boxes reserve two).
  plateH: number;
  // The look the plan is for ('tables' on a phone), the picture's ratio (`--ratio`), the rows' bands
  // for the art (./LookArt.tsx) and the width they span.
  look: StageLook;
  ratio: number;
  bands: readonly RowBand[];
  span: number;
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

/** The plates of a plan's cases: clear of the cases, each other, the front case and the walls. */
function platesOf(
  layout: Layout,
  shape: { size: number; leg: number; ratio?: number },
  r: Reading,
  block: Block,
): PlateSlot[] {
  const room = { width: r.width, height: layout.height, block };
  return platesFor(
    layout.spots,
    boxOf(shape.size, r.fontPx, r.fit, shape),
    room,
    widestPlate(r.fontPx, r.fit),
  );
}

/** The plans for `count` cases: each layout, the stand width as `--token`, the front case's width. */
function planFor(count: number, r: Reading, look: StageLook): Plans {
  const short = isShort(window.innerWidth, window.innerHeight);
  const preferred = preferredFront(r.fontPx, r.fit, short);
  if (r.free !== null) {
    const phone = planPhone(
      { width: r.width, height: r.height, fontPx: r.fontPx, fit: r.fit },
      count,
    );
    const front = Math.min(preferred, Math.max(FRONT_LEAST, (r.free - PHONE_EXTRAS) / 1.25));
    // On a phone the cases stand in rows beside no hollow: one plan serves both.
    const laid: ArenaLayout = {
      ...phone.layout,
      token: phone.size / r.fit,
      visible: r.height,
      leg: LEG_FULL,
      plates: platesOf(phone.layout, { size: phone.size, leg: LEG_FULL }, r, NO_BLOCK),
      plateH: boxOf(phone.size, r.fontPx, r.fit).plate,
      look: 'tables',
      ratio: CASE_RATIO,
      bands: [],
      span: r.width + r.reserve,
      reserve: r.reserve,
    };
    return { idle: laid, held: laid, front };
  }
  const ratio = RATIO_OF[look];
  const arena = { width: r.width, height: r.height, short, parts: r.parts };
  // Only the front widths whose case, label and meaning stand inside the arena's height; none: the least.
  const widths = frontWidths(preferred);
  const fitting = widths.filter((w) => frontBlock(arena, w).height <= r.height);
  const input: PlanInput = {
    width: r.width,
    height: r.height,
    fontPx: r.fontPx,
    fit: r.fit,
    ratio,
    fronts: fitting.length > 0 ? fitting : widths.slice(-1),
    blockFor: (front) => frontBlock(arena, front),
  };
  return isRows(look) ? rowsPlans(input, look, count, r) : tablePlans(input, count, r, short);
}

/** The plans of the two row looks: steps and the desk (./rowsPlan.ts), planned for at least 30 cases. */
function rowsPlans(input: PlanInput, look: 'steps' | 'desk', count: number, r: Reading): Plans {
  const rowsInput = { ...input, ratio: input.ratio ?? CASE_RATIO, look };
  const sizeFor = Math.max(count, SIZE_FOR);
  const held = planRows(rowsInput, count, sizeFor, true);
  const idle = planRows(rowsInput, count, sizeFor, false);
  const block = input.blockFor(held.front);
  const laid = (p: typeof held, at: Block): ArenaLayout => ({
    ...p.layout,
    token: p.size / r.fit,
    visible: null,
    leg: 0,
    plates: platesFor(
      p.layout.spots,
      p.box,
      { width: r.width, height: p.layout.height, block: at },
      widestPlate(r.fontPx, r.fit),
    ),
    plateH: p.box.plate,
    look,
    ratio: rowsInput.ratio,
    bands: p.rows,
    span: r.width + r.reserve,
    reserve: r.reserve,
  });
  return { idle: laid(idle, NO_BLOCK), held: laid(held, block), front: held.front };
}

/** The plans of the tables on arcs (./stagePlan.ts), planned for at least 30 cases. */
function tablePlans(input: PlanInput, count: number, r: Reading, short: boolean): Plans {
  const ratio = input.ratio ?? CASE_RATIO;
  const sizeFor = Math.max(count, SIZE_FOR);
  const held = planStage(input, count, CASES_RANGE.max, sizeFor);
  const idle = planIdle(input, count, CASES_RANGE.max, sizeFor);
  const blockOf = frontBlock(
    { width: r.width, height: r.height, short, parts: r.parts },
    held.front,
  );
  const laid = (p: typeof held, block: Block): ArenaLayout => ({
    ...p.layout,
    token: p.size / r.fit,
    visible: null,
    leg: p.leg,
    plates: platesOf(p.layout, { ...p, ratio }, r, block),
    plateH: boxOf(p.size, r.fontPx, r.fit, { leg: p.leg, ratio }).plate,
    look: 'tables',
    ratio,
    bands: [],
    span: r.width + r.reserve,
    reserve: r.reserve,
  });
  return { idle: laid(idle, NO_BLOCK), held: laid(held, blockOf), front: held.front };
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
  look: StageLook,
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
      const key = reading === null ? '' : `${reading.key}:${look}`;
      if (reading === null || key === seen.current) return;
      seen.current = key;
      const { idle, held: heldPlan, front } = planFor(count, reading, look);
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
  }, [count, look]);
  return { scroller, layout: plans === null ? null : held ? plans.held : plans.idle };
}
