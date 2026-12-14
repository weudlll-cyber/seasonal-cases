/**
 * @file   apps/web/src/stage/useStandingPlates.ts
 * @brief  The owner plates on the stage: placed as their owners are revealed, at their names' real widths
 *         (D153).
 *
 * Responsibility: keep the order in which the plates appeared (by case and shown text, so a case whose text
 *                 changes, "Yours" becoming the name, is placed anew after the others), measure each drawn
 *                 plate's natural width, and give each case its slot from ./plateStand.ts; null for a case
 *                 without a plate. A plate that found no free level asks once for a plan with one level more
 *                 (`onShort`). A test's DOM has no sizes: the plates then all count as empty.
 * Depends on:     react, ./useArenaLayout.js, ./plateStand.js, ./plates.js
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useState, type RefObject } from 'react';

import { standLevels, type Ground } from './plateStand.js';
import { platesFor, type PlateSlot, type Room } from './plates.js';
import type { Spot } from './spots.js';
import { useArenaLayout, type ArenaLayout } from './useArenaLayout.js';

/** What one plan gives the plates: its spots and walls, the box and its planned levels. */
export interface PlateGround {
  readonly spots: readonly Spot[];
  readonly box: Ground['box'];
  readonly room: Room;
  readonly levels: readonly number[];
  readonly widest: number;
}

interface Drawn {
  // The case's place among the cases.
  readonly at: number;
  // The case and the text its plate shows.
  readonly key: string;
  readonly width: number;
}

/** The plates drawn now, in the cases' order: a plate's natural width is its box with its whole name. */
function drawnIn(scroller: HTMLElement): Drawn[] {
  return Array.from(scroller.querySelectorAll<HTMLElement>('.case-token'), (token, at) => {
    const plate = token.querySelector<HTMLElement>('.case-owner');
    const name = plate?.querySelector<HTMLElement>('.owner-name');
    if (!plate || !name) return null;
    const width = plate.offsetWidth - name.clientWidth + name.scrollWidth;
    return { at, key: `${token.dataset['case'] ?? ''}:${name.textContent}`, width };
  }).filter((d) => d !== null);
}

/** The plates standing, in their order: those that stood before keep their places, new ones follow. */
function ordered(before: readonly Drawn[], now: readonly Drawn[]): Drawn[] {
  const byKey = new Map(now.map((d) => [d.key, d]));
  const kept = before.flatMap((d) => byKey.get(d.key) ?? []);
  const known = new Set(before.map((d) => d.key));
  return [...kept, ...now.filter((d) => !known.has(d.key))];
}

const same = (a: readonly Drawn[], b: readonly Drawn[]): boolean =>
  JSON.stringify(a) === JSON.stringify(b);

function useStandingPlates(
  scroller: RefObject<HTMLElement | null>,
  grounds: { readonly idle: PlateGround; readonly held: PlateGround } | null,
  held: boolean,
  onShort: () => void,
): (PlateSlot | null)[] {
  const [standing, setStanding] = useState<readonly Drawn[]>([]);
  // After every draw: a reveal draws a new plate, which is measured and placed before the paint.
  useLayoutEffect(() => {
    if (scroller.current === null) return;
    const next = ordered(standing, drawnIn(scroller.current));
    if (!same(standing, next)) setStanding(next);
  });
  const placed = useMemo(() => {
    if (grounds === null) return { slots: [], short: false };
    const { box, room, widest, levels } = grounds.idle;
    const widths: number[] = [];
    for (const d of standing) widths[d.at] = d.width;
    const names = { order: standing.map((d) => d.at), widths };
    const plans = [grounds.idle.spots, grounds.held.spots];
    const stood = standLevels({ plans, box, room, widest, planned: levels }, names);
    const spots = held ? grounds.held.spots : grounds.idle.spots;
    const slots = platesFor(spots, box, room, { widest, levels: stood.levels, names });
    return { slots, short: stood.short };
  }, [grounds, held, standing]);
  useEffect(() => {
    if (placed.short) onShort();
  }, [placed.short, onShort]);
  return placed.slots;
}

/** The arena's plan (./useArenaLayout.ts) with its standing plates; a plate without a free level has the show
 * planned once more with one level more (D133). */
export function useArenaPlates(
  showId: string,
  count: number,
  held: boolean,
): {
  scroller: RefObject<HTMLDivElement | null>;
  layout: ArenaLayout | null;
  plates: (PlateSlot | null)[];
} {
  const [crowded, setCrowded] = useState<string | null>(null);
  const { scroller, layout, plans } = useArenaLayout(count, held, crowded === showId ? 1 : 0);
  const onShort = useCallback(() => {
    setCrowded(showId);
  }, [showId]);
  const grounds = useMemo(
    () => (plans === null ? null : { idle: plans.idle.ground, held: plans.held.ground }),
    [plans],
  );
  return { scroller, layout, plates: useStandingPlates(scroller, grounds, held, onShort) };
}
