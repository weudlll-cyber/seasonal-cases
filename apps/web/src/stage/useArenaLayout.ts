/**
 * @file   apps/web/src/stage/useArenaLayout.ts
 * @brief  Measures the stage's arena and returns the plan: where each case sits, how wide a case is, how
 *         wide the case at the front is, and on a PC the stage set the rows stand on.
 *
 * Responsibility: read the arena's box (on a phone its width and the screen's height in sight), the root
 *                 font and the screen's fit scale, hand them to the plan (./rowsPlan.ts on a PC, D126;
 *                 ./phonePlan.ts on a phone, D118), give the front case's width to ./front.css as
 *                 `--front-cw` on the stage (on a PC also its column's place, `--front-bottom`, and the
 *                 owner tag's, `data-tag` and `--tag-bottom`, D129), and plan
 *                 again whenever any of it changes (a resize, the fit
 *                 scale, the root font). The plan needs no measuring of the cases themselves: a case's box
 *                 follows from its size. A PC plan has two sets of spots, idle and held (the back row
 *                 stays, the front row makes room for the case at the front), and the hook returns the one
 *                 the stage's step asks for (D119), with the plates for it. Returns the spots in px, the
 *                 arena's height, the size to set as `--token`, and on a phone the rows' shelves;
 *                 null where nothing can be measured (a test's DOM has no size), so the cases then stand
 *                 in the middle.
 *                 In development the plan takes the dev way set (./stageWay.ts) and marks it on the stage.
 * Depends on:     react, ./rowsWays.js, ./rowsShape.js (type), ./phonePlan.js, ./plates.js,
 *                 ./frontBox.js, ./frontGhost.js, ./caseBox.js, ./spots.js (types), ./ownerTag.js (type),
 *                 ./stageWay.js
 */
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

import type { Block, Layout, Spot } from './spots.js';
import { DEFAULT_PARTS, FRONT_LEAST, preferredFront, type FrontParts } from './frontBox.js';
import { measureFrontParts } from './frontGhost.js';
import { planPhone } from './phonePlan.js';
import { lowPlates, platesFor, type PlateSlot } from './plates.js';
import { boxOf, CASE_RATIO, widestPlate, type Box } from './caseBox.js';
import { planWay } from './rowsWays.js';
import type { StageShape } from './rowsShape.js';
import type { TagPlace } from './ownerTag.js';
import { stageWay, type StageWay } from './stageWay.js';

// The count every size is planned for at least (D120): a show of fewer cases never gets larger ones.
const SIZE_FOR = 30;
// The scrollbar's width is always kept free, so the layout does not flip when one appears.
const SCROLLBAR = 17;
// A phone (CSS: under 700 px): the rows scroll down with the screen; the front case stands over them in
// the part of the screen in sight under the prize row (./stageParts.css), with its label and meaning
// (about 150 px) and the owner's badge under it (about 96 px).
const PHONE_BELOW = 700;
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
  // The dev way for the smaller PC sizes (./stageWay.ts; "template" in a production build).
  readonly way: StageWay;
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
  const left = Math.round(screen.clientHeight - stage.offsetTop);
  // A phone's rows take the height they need: the screen scrolls (./phonePlan.ts).
  const height = phone ? left : scroller.offsetHeight;
  if (height <= 0) return null;
  const fontPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const fit = parseFloat(getComputedStyle(scroller).getPropertyValue('--fit')) || 1;
  const free = phone ? left : null;
  const parts = measureFrontParts(stage) ?? DEFAULT_PARTS;
  const { gem, label, meaning, badge, badgeW } = parts;
  const way = stageWay();
  const key = [count, width, height, fontPx, fit, free, gem, label, meaning, badge, badgeW, way];
  return { width, height, reserve, fontPx, fit, free, parts, way, key: key.join(':') };
}

/** The two plans (idle: nothing at the front; held: a case at the front, D119), the front's width and,
 * on a PC, its column's bottom (px above the arena's bottom). */
type Unmarked = Omit<ArenaLayout, 'planned'>;
interface Plans {
  readonly idle: Unmarked;
  readonly held: Unmarked;
  readonly front: number;
  readonly frontBottom: number | null;
  // On a PC: where the owner tag stands (./ownerTag.ts) and its bottom px over the arena's; else null.
  readonly tag: { readonly place: TagPlace; readonly bottom: number } | null;
  // On a PC: the dev way taken (./stageWay.ts); else null.
  readonly way: { readonly way: StageWay; readonly part: number; readonly inLine: boolean } | null;
}

/** A plan's layout with its plates, each right under its case (D127), the low ones of a staggered row a line
 * lower (`lows`, D128): clear of the other cases, each other, the parts `blocks` and the walls; `back` the
 * cases of the PC's back row (their plates are drawn over the front row). */
function laid(
  plan: {
    spots: readonly Spot[];
    height: number;
    box: Box;
    back: number;
    lows: readonly boolean[];
    ups: readonly boolean[];
  },
  r: Reading,
  blocks: readonly Block[],
): Pick<ArenaLayout, 'spots' | 'height' | 'plates' | 'plateH' | 'shelves' | 'reserve' | 'back'> {
  const { spots, height, box, back, lows, ups } = plan;
  const room = { width: r.width, height, blocks };
  return {
    spots,
    height,
    plates: platesFor(spots, box, room, { widest: widestPlate(r.fontPx, r.fit), lows, ups }),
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
  const lows = lowPlates([phone.layout.spots], widestPlate(r.fontPx, r.fit));
  const layout: Unmarked = {
    ...laid({ ...phone.layout, box, back: 0, lows, ups: [] }, r, []),
    shelves: phone.shelves,
    token: phone.size / r.fit,
    ratio: CASE_RATIO,
    shape: null,
    fits: true,
  };
  return { idle: layout, held: layout, front, frontBottom: null, tag: null, way: null };
}

/** The plans for `count` cases: each layout, the stand width as `--token`, the front case's width. */
function planFor(count: number, r: Reading): Plans {
  if (r.free !== null) return phonePlans(count, r, preferredFront(r.fontPx, r.fit), r.free);
  const { plan, part } = planWay(
    {
      width: r.width,
      height: r.height,
      fontPx: r.fontPx,
      fit: r.fit,
      ratio: CASE_RATIO,
      parts: r.parts,
      way: r.way,
    },
    count,
    SIZE_FOR,
  );
  const common = { token: plan.size / r.fit, ratio: CASE_RATIO, shape: plan.shape };
  const at = { height: r.height, box: plan.box, back: plan.back, lows: plan.lows, ups: plan.ups };
  // Held, the plates keep clear of the front case: the case with its risen artifact, its label and meaning.
  const blocks = [plan.frontAt.upper, plan.frontAt.lower];
  return {
    idle: { ...laid({ ...at, spots: plan.idle }, r, []), ...common, fits: plan.fits },
    held: { ...laid({ ...at, spots: plan.held }, r, blocks), ...common, fits: plan.fits },
    front: plan.front,
    frontBottom: plan.frontBottom,
    tag: { place: plan.tag, bottom: plan.tagBottom },
    way: { way: r.way, part: part / r.height, inLine: plan.inLine },
  };
}

/** The dev way taken, on the stage for the tests and the pictures: `data-way`, `data-part` (how far the
 * front row's line stands under the template's, in H) and `data-in-line` (variant b). */
function markWay(stage: HTMLElement, way: Plans['way']): void {
  if (way === null) {
    for (const k of ['way', 'part', 'inLine']) Reflect.deleteProperty(stage.dataset, k);
    return;
  }
  stage.dataset['way'] = way.way;
  stage.dataset['part'] = way.part.toFixed(3);
  stage.dataset['inLine'] = String(way.inLine);
}

/** The owner tag's place as the stage's `data-tag` and `--tag-bottom` (./ownerBadge.css); none on a phone. */
function placeTag(stage: HTMLElement, tag: Plans['tag']): void {
  if (tag === null) {
    delete stage.dataset['tag'];
    stage.style.removeProperty('--tag-bottom');
    return;
  }
  stage.dataset['tag'] = tag.place;
  stage.style.setProperty('--tag-bottom', `${String(Math.round(tag.bottom))}px`);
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
  const [plans, setPlans] = useState<{ idle: ArenaLayout; held: ArenaLayout } | null>(null);
  const seen = useRef('');
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el === null) return undefined;
    const lay = (): void => {
      const reading = read(el, count);
      if (reading === null || reading.key === seen.current) return;
      seen.current = reading.key;
      const { idle, held: heldPlan, front, frontBottom, tag, way } = planFor(count, reading);
      const stage = el.closest<HTMLElement>('.stage');
      stage?.style.setProperty('--front-cw', `${String(Math.round(front))}px`);
      // The front case's column on a PC (./front.css); a phone's stands in the page's flow.
      if (frontBottom === null) stage?.style.removeProperty('--front-bottom');
      else stage?.style.setProperty('--front-bottom', `${String(Math.round(frontBottom))}px`);
      // The owner tag's place on a PC (./ownerBadge.css); a phone's stands under the front case.
      if (stage !== null) {
        placeTag(stage, tag);
        markWay(stage, way);
      }
      const planned = `${String(reading.width)}:${String(reading.height)}:${String(reading.fit)}`;
      setPlans({ idle: { ...shifted(idle), planned }, held: { ...shifted(heldPlan), planned } });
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
