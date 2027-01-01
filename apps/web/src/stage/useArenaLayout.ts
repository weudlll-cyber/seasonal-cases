/**
 * @file   apps/web/src/stage/useArenaLayout.ts
 * @brief  Takes the stage's arena box from the kit and returns the plan: where each case sits, how wide a case is, how
 *         wide the case at the front is, and on a PC the stage set the rows stand on.
 *
 * Responsibility: hand what the screen is now (./arenaReading.ts) to the plan (./rowsPlan.ts on a PC, D126;
 *                 ./phonePlan.ts on a phone, D118), give the front case's width to ./front.css as
 *                 `--front-cw` on the stage (on a PC also its column's place, `--front-bottom`, and the
 *                 owner tag's box, `--tag-bottom`, `--tag-end`, `--tag-width`, D131), set the chat strip as much lower as the plan needs (D143, ./chatRoom.ts), and plan
 *                 again when a web font finishes loading (the front parts' text sizes change) or the kit's box changes (`useDrawingBox`: width, height, fit scale) or `extra` plate
 *                 levels are asked for (./useStandingPlates.ts). On a phone the planned rows are the box's least
 *                 height; `ref` goes on the arena's scroll area. The plan needs no measuring of
 *                 the cases themselves: a case's box follows from its size. A PC plan has two sets of spots, idle and
 *                 held (the back row stays, the front row makes room for the case at the front only where the floor in
 *                 front of it is not enough, D131), and the hook returns the one the stage's step asks for (D119), with
 *                 both for the plates. Returns the spots in px, the arena's height, the size to set as `--token`, and on
 *                 a phone the rows' shelves; null where the box cannot be measured (a test's DOM has no size), so the
 *                 cases then stand in the middle.
 * Depends on:     react, react-dom, ./useFontsLoaded.js, @seasonal/kit/react, ./chatRoom.js, ./rowsShape.js (type), ./phonePlan.js, ./plates.js,
 *                 ./arenaReading.js, ./frontBox.js, ./caseBox.js, ./spots.js (types), ./ownerTag.js, ./stageMarks.js
 */
import { useDockView, useDrawingBox } from '@seasonal/kit/react';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { RefCallback, RefObject } from 'react';

import type { Layout, Spot } from './spots.js';
import { read, stripGives, type ArenaBox, type Reading } from './arenaReading.js';
import { FRONT_LEAST, preferredFront } from './frontBox.js';
import { planPhone } from './phonePlan.js';
import { PHONE_LEVELS, plateLevels } from './plateLevels.js';
import type { PlateGround } from './arenaTypes.js';
import { boxOf, CASE_RATIO, widestPlate, type Box } from './caseBox.js';
import { planWithChat } from './chatRoom.js';
import type { RowsPlan } from './rowsPlan.js';
import { giveChat, placeFront, placeTag } from './stageMarks.js';
import { useFontsLoaded } from './useFontsLoaded.js';
import type { StageShape } from './rowsShape.js';
import type { TagBox } from './ownerTag.js';

// A phone (the kit's view, `useDockView`): the rows scroll down with the screen; the front case stands over them in
// the part of the screen in sight under the prize row (./stageParts.css), with its label and meaning
// (about 150 px) and the owner's badge under it (about 96 px).
const PHONE_EXTRAS = 150 + 96;

export type ArenaLayout = Layout & {
  // The value of `--token`: the case's stand width before the fit scale.
  token: number;
  // On a phone: each row's shelf, the y of the cases' feet (./phonePlan.ts); else null.
  shelves: readonly number[] | null;
  // What the owner plates are placed in (./useStandingPlates.ts).
  ground: PlateGround;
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

/** The two plans (idle: nothing at the front; held: a case at the front, D119), the front's width and,
 * on a PC, its column's bottom (px above the arena's bottom). */
type Unmarked = Omit<ArenaLayout, 'planned'>;
interface Plans {
  readonly idle: Unmarked;
  readonly held: Unmarked;
  readonly front: number;
  readonly frontBottom: number | null;
  // On a PC: the owner tag's box beside the front case (./ownerTag.ts), px from the arena's top left; else null.
  readonly tag: TagBox | null;
  // The arena's height the plans are made for, and what the chat strip gives of it (D143); a phone gives 0.
  readonly height: number;
  readonly give: number;
}

/** A plan's layout and the ground its owner plates stand in (./plateStand.ts): the spots and walls before the
 * scrollbar's shift, the box, the planned levels; `back` the cases of the PC's back row (their plates are drawn over
 * the front row). */
function laid(
  plan: {
    spots: readonly Spot[];
    height: number;
    box: Box;
    back: number;
    levels: readonly number[];
  },
  r: Reading,
): Pick<ArenaLayout, 'spots' | 'height' | 'ground' | 'plateH' | 'shelves' | 'reserve' | 'back'> {
  const { spots, height, box, back, levels } = plan;
  const room = { width: r.width, height, blocks: [] };
  return {
    spots,
    height,
    ground: { spots, box, room, levels, widest: widestPlate(r.fontPx, r.fit) },
    plateH: box.plate,
    shelves: null,
    reserve: r.reserve,
    back,
  };
}

/** The phone's rows: one plan serves both, as the front case stands over the dimmed rows (D126). */
function phonePlans(count: number, r: Reading, free: number, extra: number): Plans {
  const preferred = preferredFront(r.fontPx, r.fit);
  const phone = planPhone({ width: r.width, fontPx: r.fontPx, fit: r.fit, extra }, count);
  const front = Math.min(preferred, Math.max(FRONT_LEAST, (free - PHONE_EXTRAS) / 1.25));
  const box = boxOf(phone.size, r.fontPx, r.fit);
  const widest = widestPlate(r.fontPx, r.fit);
  const levels = plateLevels([phone.layout.spots], widest, PHONE_LEVELS + extra, extra);
  const layout: Unmarked = {
    ...laid({ ...phone.layout, box, back: 0, levels }, r),
    shelves: phone.shelves,
    token: phone.size / r.fit,
    ratio: CASE_RATIO,
    shape: null,
    fits: true,
    limit: null,
  };
  return {
    idle: layout,
    held: layout,
    front,
    frontBottom: null,
    tag: null,
    height: r.height,
    give: 0,
  };
}

/** The plans for `count` cases: each layout, the stand width as `--token`, the front case's width. */
function planFor(count: number, reading: Reading, extra: number): Plans {
  if (reading.free !== null) return phonePlans(count, reading, reading.free, extra);
  const { plan, give } = planWithChat(
    {
      width: reading.width,
      height: reading.height,
      fontPx: reading.fontPx,
      fit: reading.fit,
      ratio: CASE_RATIO,
      parts: reading.parts,
      extra,
    },
    count,
  );
  const r = { ...reading, height: reading.height + give };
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
    height: r.height,
    give,
  };
}

/** The spots are centres in the arena's width less the scrollbar's: shifted by half of it. */
const shifted = (l: Unmarked): Unmarked => ({
  ...l,
  spots: l.spots.map((s) => ({ x: s.x + l.reserve / 2, y: s.y })),
});

type BothPlans = { readonly idle: ArenaLayout; readonly held: ArenaLayout };

/** Sets the plans' marks on the stage (the chat strip, the front case's place, the owner tag's) and
 * returns the two layouts as drawn. */
function marked(el: HTMLElement, made: Plans, reading: Reading): BothPlans {
  const { idle, held, front, frontBottom, tag, height, give } = made;
  const stage = el.closest<HTMLElement>('.stage');
  giveChat(stage, give);
  placeFront(stage, front, frontBottom);
  // The owner tag's place on a PC (./ownerBadge.css); a phone's stands under the front case.
  if (stage !== null) placeTag(stage, tag, height);
  const planned = `${String(reading.width)}:${String(height)}:${String(reading.fit)}`;
  return { idle: { ...shifted(idle), planned }, held: { ...shifted(held), planned } };
}

/** The arena's element with the kit's box of it: `ref` goes on the scroll area, `scroller` holds it for
 * the others; `setRows` says a phone's rows' height, the box's least. */
function useArenaBox(phone: boolean): {
  scroller: RefObject<HTMLDivElement | null>;
  ref: RefCallback<HTMLDivElement>;
  box: ArenaBox | null;
  setRows: (px: number) => void;
} {
  const scroller = useRef<HTMLDivElement>(null);
  const [rows, setRows] = useState(0);
  const { ref: draw, box } = useDrawingBox({ least: phone ? rows : 0 });
  const ref = useCallback(
    (el: HTMLDivElement | null) => {
      if (el === null) return undefined;
      scroller.current = el;
      const stop = draw(el);
      return () => {
        scroller.current = null;
        if (typeof stop === 'function') stop();
      };
    },
    [draw],
  );
  return { scroller, ref, box, setRows };
}

/** The layout for `count` cases: the idle plan, or while a case is at the front or on its way back (`held`) the
 * plan that clears the front case's box. */
export function useArenaLayout(
  count: number,
  held: boolean,
  extra: number,
): {
  scroller: RefObject<HTMLDivElement | null>;
  ref: RefCallback<HTMLDivElement>;
  layout: ArenaLayout | null;
  plans: BothPlans | null;
} {
  const phone = useDockView() === 'phone';
  const fonts = useFontsLoaded();
  const { scroller, ref, box, setRows } = useArenaBox(phone);
  const [plans, setPlans] = useState<BothPlans | null>(null);
  const seen = useRef('');
  // What the chat strip gave when the box was measured: a plan made again for the same box (`extra`) must
  // not read a strip the box does not know yet.
  const strip = useRef<{ box: ArenaBox; given: number } | null>(null);
  // Another screen keeps the kit's strip (D134); the stage that is left takes back what it gave.
  useLayoutEffect(() => {
    const stage = scroller.current?.closest<HTMLElement>('.stage') ?? null;
    return () => {
      giveChat(stage, 0);
      seen.current = '';
    };
  }, [scroller]);
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el === null || box === null) return;
    if (strip.current?.box !== box) strip.current = { box, given: stripGives(el) };
    const reading = read(el, strip.current, count, phone);
    const key = `${reading?.key ?? ''}:${String(extra)}`;
    if (reading === null || key === seen.current) return;
    seen.current = key;
    const made = marked(el, planFor(count, reading, extra), reading);
    setPlans(made);
    // A phone's box is never lower than its rows; the kit scales the least with the fit again.
    setRows(phone ? Math.ceil(made.idle.height / box.fit) : 0);
  }, [box, count, phone, extra, fonts, scroller, setRows]);
  const layout = plans === null ? null : held ? plans.held : plans.idle;
  return { scroller, ref, layout, plans };
}
