/**
 * @file   apps/web/src/stage/useArenaLayout.ts
 * @brief  Measures the stage's arena and returns the plan: where each case sits, how wide a case is, how
 *         wide the case at the front is, and on a PC the stage set the rows stand on.
 *
 * Responsibility: read the arena's box (on a phone its width and the screen's height in sight), the root
 *                 font and the screen's fit scale, hand them to the plan (./rowsPlan.ts on a PC, D126;
 *                 ./phonePlan.ts on a phone, D118), give the front case's width to ./front.css as
 *                 `--front-cw` on the stage (on a PC also its column's place, `--front-bottom`, and the
 *                 owner tag's medal and box, `--tag-medal`, `--tag-bottom`, `--tag-end`, `--tag-width`,
 *                 D131), and plan again whenever any of it changes (a resize, the fit
 *                 scale, the root font). The plan needs no measuring of the cases themselves: a case's box
 *                 follows from its size. A PC plan has two sets of spots, idle and held (the back row
 *                 stays, the front row makes room for the case at the front only where the floor in front
 *                 of it is not enough, D131), and the hook returns the one
 *                 the stage's step asks for (D119), with the plates for it. Returns the spots in px, the
 *                 arena's height, the size to set as `--token`, and on a phone the rows' shelves;
 *                 null where nothing can be measured (a test's DOM has no size), so the cases then stand
 *                 in the middle.
 * Depends on:     react, ./rowsSearch.js, ./rowsShape.js (type), ./phonePlan.js, ./plates.js,
 *                 ./frontBox.js, ./frontGhost.js, ./caseBox.js, ./spots.js (types), ./ownerTag.js
 */
import { useDockView } from '@seasonal/kit/react';
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';

import type { Layout, Spot } from './spots.js';
import { DEFAULT_PARTS, FRONT_LEAST, preferredFront, type FrontParts } from './frontBox.js';
import { measureFrontParts } from './frontGhost.js';
import { planPhone } from './phonePlan.js';
import { PHONE_LEVELS, plateLevels, platesFor, type PlateSlot } from './plates.js';
import { boxOf, CASE_RATIO, widestPlate, type Box } from './caseBox.js';
import type { RowsPlan } from './rowsPlan.js';
import { planRows } from './rowsSearch.js';
import type { StageShape } from './rowsShape.js';
import { tagMedal, type TagBox } from './ownerTag.js';

// The scrollbar's width is always kept free, so the layout does not flip when one appears.
const SCROLLBAR = 17;
// A phone (the kit's view, `useDockView`): the rows scroll down with the screen; the front case stands over them in
// the part of the screen in sight under the prize row (./stageParts.css), with its label and meaning
// (about 150 px) and the owner's badge under it (about 96 px).
const PHONE_EXTRAS = 150 + 96;

interface Reading {
  readonly width: number;
  readonly height: number;
  // The scrollbar's width kept free: a phone's, else 0.
  readonly reserve: number;
  readonly fontPx: number;
  readonly fit: number;
  // On a phone: the screen's height in sight under the prize row, for the front case; else null.
  readonly free: number | null;
  // The text parts of the front case, as the page's CSS sizes them.
  readonly parts: FrontParts;
  readonly key: string;
}

export type ArenaLayout = Layout & {
  // The value of `--token`: the case's stand width before the fit scale.
  token: number;
  // On a phone: each row's shelf, the y of the cases' feet (./phonePlan.ts); else null.
  shelves: readonly number[] | null;
  // Each case's owner plate: its widest width and its lift (./plates.ts), in the cases' order.
  plates: PlateSlot[];
  // How many of the cases (the first ones) stand in the PC's back row; 0 on a phone.
  back: number;
  // The value of `--plate-h`: one plate line's height in px.
  plateH: number;
  // The picture's ratio (`--ratio`).
  ratio: number;
  // On a PC: the stage set the rows stand on (./StageSet.tsx); on a phone null.
  shape: StageShape | null;
  // The scrollbar's width kept free (the spots are shifted by half of it).
  reserve: number;
  // What the plan was made for, "width:height:fit" (px, the fit scale): the stage shows it as `data-plan`,
  // so a browser test knows the plan in place is the one for the arena's box now (e2e/stageGeometry.ts).
  planned: string;
  // False where even the least case leaves an opened lid, the front case, a plate's ten characters, the
  // screen or the owner tag without its room (./rowsPlan.ts `fits`, D128, D129); a phone's rows always fit.
  // The stage shows it as `data-fits`.
  fits: boolean;
  // Why the cases are the size they are (./rowsPlan.ts `limit`, D133): the stage shows it as `data-limit`;
  // null on a phone, whose size the shelves' pitch gives.
  limit: RowsPlan['limit'] | null;
};

/** What the screen is now, or null where there is nothing to measure. */
function read(scroller: HTMLElement, count: number, phone: boolean): Reading | null {
  // Only a phone's arena scrolls (down); the PC arena never does, so its whole box is planned (D120).
  const reserve = phone ? SCROLLBAR : 0;
  const width = scroller.offsetWidth - reserve;
  const screen = scroller.closest<HTMLElement>('.stage-screen');
  const stage = scroller.closest<HTMLElement>('.stage');
  if (width <= 0 || screen === null || stage === null) return null;
  const left = Math.round(screen.clientHeight - stage.offsetTop);
  // A phone's rows take the height they need: the screen scrolls (./phonePlan.ts).
  const height = phone ? left : scroller.offsetHeight;
  if (height <= 0) return null;
  const fontPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const fit = parseFloat(getComputedStyle(scroller).getPropertyValue('--fit')) || 1;
  const free = phone ? left : null;
  // The owner tag's medal on a PC (D131, ./ownerTag.ts), set before the tag is measured at it.
  if (phone) stage.style.removeProperty('--tag-medal');
  else stage.style.setProperty('--tag-medal', `${String(tagMedal(height))}px`);
  const parts = measureFrontParts(stage) ?? DEFAULT_PARTS;
  const { gem, label, meaning, badge, badgeW } = parts;
  const key = [
    count,
    phone,
    width,
    height,
    fontPx,
    fit,
    free,
    gem,
    label,
    meaning,
    badge,
    badgeW,
  ].join(':');
  return { width, height, reserve, fontPx, fit, free, parts, key };
}

/** The two plans (idle: nothing at the front; held: a case at the front, D119), the front's width and,
 * on a PC, its column's bottom (px above the arena's bottom). */
type Unmarked = Omit<ArenaLayout, 'planned'>;
interface Plans {
  readonly idle: Unmarked;
  readonly held: Unmarked;
  readonly front: number;
  readonly frontBottom: number | null;
  // On a PC: the owner tag's box beside the front case (./ownerTag.ts), px from the arena's top left; else
  // null.
  readonly tag: TagBox | null;
}

/** A plan's layout with its plates, each right under its case (D127), the low ones of a staggered row a line
 * lower (`levels`, D128, D133): clear of the other cases, each other and the walls; `back` the cases of the PC's back
 * row (their plates are drawn over the front row). */
function laid(
  plan: {
    spots: readonly Spot[];
    height: number;
    box: Box;
    back: number;
    levels: readonly number[];
  },
  r: Reading,
): Pick<ArenaLayout, 'spots' | 'height' | 'plates' | 'plateH' | 'shelves' | 'reserve' | 'back'> {
  const { spots, height, box, back, levels } = plan;
  const room = { width: r.width, height, blocks: [] };
  return {
    spots,
    height,
    plates: platesFor(spots, box, room, { widest: widestPlate(r.fontPx, r.fit), levels }),
    plateH: box.plate,
    shelves: null,
    reserve: r.reserve,
    back,
  };
}

/** The phone's rows: one plan serves both, as the front case stands over the dimmed rows (D126). */
function phonePlans(count: number, r: Reading, preferred: number, free: number): Plans {
  const phone = planPhone({ width: r.width, fontPx: r.fontPx, fit: r.fit }, count);
  const front = Math.min(preferred, Math.max(FRONT_LEAST, (free - PHONE_EXTRAS) / 1.25));
  const box = boxOf(phone.size, r.fontPx, r.fit);
  const levels = plateLevels([phone.layout.spots], widestPlate(r.fontPx, r.fit), PHONE_LEVELS);
  const layout: Unmarked = {
    ...laid({ ...phone.layout, box, back: 0, levels }, r),
    shelves: phone.shelves,
    token: phone.size / r.fit,
    ratio: CASE_RATIO,
    shape: null,
    fits: true,
    limit: null,
  };
  return { idle: layout, held: layout, front, frontBottom: null, tag: null };
}

/** The plans for `count` cases: each layout, the stand width as `--token`, the front case's width. */
function planFor(count: number, r: Reading): Plans {
  if (r.free !== null) return phonePlans(count, r, preferredFront(r.fontPx, r.fit), r.free);
  const plan = planRows(
    {
      width: r.width,
      height: r.height,
      fontPx: r.fontPx,
      fit: r.fit,
      ratio: CASE_RATIO,
      parts: r.parts,
    },
    count,
  );
  const common = {
    token: plan.size / r.fit,
    ratio: CASE_RATIO,
    shape: plan.shape,
    limit: plan.limit,
  };
  const at = { height: r.height, box: plan.box, back: plan.back, levels: plan.levels };
  // Held, the plates keep their idle widths: the front case and the owner tag may lie over the dimmed rows'
  // cases and plates, which are whole again when the case goes back (D131, 2026-12-08).
  return {
    idle: { ...laid({ ...at, spots: plan.idle }, r), ...common, fits: plan.fits },
    held: { ...laid({ ...at, spots: plan.held }, r), ...common, fits: plan.fits },
    front: plan.front,
    frontBottom: plan.frontBottom,
    tag: plan.tag,
  };
}

const TAG_VARS = ['--tag-bottom', '--tag-end', '--tag-width'] as const;

/** The owner tag's box as the stage's `--tag-bottom` (px over the arena's bottom), `--tag-end` (its right end,
 * px from the arena's left) and `--tag-width` (./ownerBadge.css); none on a phone. */
function placeTag(stage: HTMLElement, tag: Plans['tag'], height: number): void {
  if (tag === null) {
    for (const v of TAG_VARS) stage.style.removeProperty(v);
    return;
  }
  const px = (n: number): string => `${String(Math.round(n))}px`;
  stage.style.setProperty('--tag-bottom', px(height - tag.y1));
  stage.style.setProperty('--tag-end', px(tag.x1));
  stage.style.setProperty('--tag-width', px(tag.x1 - tag.x0));
}

/** The spots are centres in the arena's width less the scrollbar's: shifted by half of it. */
const shifted = (l: Unmarked): Unmarked => ({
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
  const phone = useDockView() === 'phone';
  const [plans, setPlans] = useState<{ idle: ArenaLayout; held: ArenaLayout } | null>(null);
  const seen = useRef('');
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el === null) return undefined;
    const lay = (): void => {
      const reading = read(el, count, phone);
      if (reading === null || reading.key === seen.current) return;
      seen.current = reading.key;
      const { idle, held: heldPlan, front, frontBottom, tag } = planFor(count, reading);
      const stage = el.closest<HTMLElement>('.stage');
      stage?.style.setProperty('--front-cw', `${String(Math.round(front))}px`);
      // The front case's column on a PC (./front.css); a phone's stands in the page's flow.
      if (frontBottom === null) stage?.style.removeProperty('--front-bottom');
      else stage?.style.setProperty('--front-bottom', `${String(Math.round(frontBottom))}px`);
      // The owner tag's place on a PC (./ownerBadge.css); a phone's stands under the front case.
      if (stage !== null) placeTag(stage, tag, reading.height);
      const planned = `${String(reading.width)}:${String(reading.height)}:${String(reading.fit)}`;
      setPlans({ idle: { ...shifted(idle), planned }, held: { ...shifted(heldPlan), planned } });
    };
    lay();
    // A test's DOM has neither a size nor a ResizeObserver.
    if (typeof ResizeObserver === 'undefined') return undefined;
    // A new plan is committed at once, not at React's next turn: the kit's fit measures in the next frame, and a
    // stage still at the old plan's places would be measured as over its box, marked `scroll` and stay so (SC-N49).
    const replan = (): void => {
      flushSync(lay);
    };
    const observer = new ResizeObserver(replan);
    observer.observe(el);
    // The screen's own height changes the room a phone's arena and front case have.
    const screen = el.closest('.stage-screen');
    if (screen !== null) observer.observe(screen);
    // The fit scale (`--fit`, the kit's `useFitScale`) is set on the screen's style and changes the
    // cases' size without changing the arena's box: plan again when the style changes.
    const styled = typeof MutationObserver === 'undefined' ? null : new MutationObserver(replan);
    if (screen !== null) styled?.observe(screen, { attributes: true, attributeFilter: ['style'] });
    return () => {
      observer.disconnect();
      styled?.disconnect();
    };
  }, [count, phone]);
  return { scroller, layout: plans === null ? null : held ? plans.held : plans.idle };
}
