/**
 * @file   apps/web/src/stage/useArenaLayout.ts
 * @brief  Measures the stage's arena and returns where each case sits (./arc.ts).
 *
 * Responsibility: read the arena's visible box, the widest and tallest case token, the root font
 *                 and the screen's fit scale, work out the parts the case at the front and the
 *                 lower third will take (their sizes follow ./front.css and ./stageParts.css), and
 *                 lay the cases out again whenever any of it changes (a resize, the fit scale, a
 *                 name appearing under a case). Returns the spots in px and the arena's height; null
 *                 where nothing can be measured (a test's DOM has no size), so the cases then stand
 *                 in the middle. On a phone the cases are a grid in CSS and ignore the spots.
 * Depends on:     react, ./arc.js
 */
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

import { layoutCases, type Block, type Geometry, type Layout } from './arc.js';

// The scrollbar's width is always kept free, so the layout does not flip when one appears.
const SCROLLBAR = 17;

/** The front case's and the lower third's parts of the arena, in px (./front.css, ./stageParts.css). */
function blocksOf(width: number, height: number, fontPx: number, fit: number): Block[] {
  // front.css: the case is 230 px wide (at least 9.375 rem), or 160 px (at least 130 px) on a
  // wide but short stage; it stands 6 % (2 %) above the bottom, its picture 1.15 widths high with
  // the meaning below it. Room is left for the tilt, the open lid's reach and the meaning's pill
  // (measured: the bare sizes left the lid over a neighbour's number).
  const short = window.innerWidth >= 900 && window.innerHeight <= 800;
  const cw = short ? Math.max(130, fit * 160) : Math.max(9.375 * fontPx, fit * 230);
  const half = Math.max(cw * 0.7, 11 * fontPx);
  const centre: Block = {
    x0: width / 2 - half,
    x1: width / 2 + half,
    bottom: height * (short ? 0.02 : 0.06),
    height: cw * 1.3 + fontPx * 4.5,
  };
  // stageParts.css: left 4 %, at most 34 rem wide, 6 % above the bottom, about 7.5 rem high (its name, its rank badge).
  const third: Block = {
    x0: 0,
    x1: width * 0.04 + Math.min(width * 0.92, 34 * fontPx),
    bottom: height * 0.06,
    height: 7.5 * fontPx,
  };
  return [centre, third];
}

interface Reading {
  readonly geometry: Geometry;
  readonly key: string;
}

/** What the screen is now, or null where there is nothing to measure. */
function read(scroller: HTMLElement): Reading | null {
  const tokens = [...scroller.querySelectorAll<HTMLElement>('.case-token')];
  const width = scroller.offsetWidth - SCROLLBAR;
  const height = scroller.offsetHeight;
  if (tokens.length === 0 || width <= 0 || height <= 0) return null;
  const tokenW = Math.max(...tokens.map((t) => t.offsetWidth));
  const rowH = Math.max(...tokens.map((t) => t.offsetHeight));
  if (tokenW <= 0 || rowH <= 0) return null;
  const fontPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const fit = parseFloat(getComputedStyle(scroller).getPropertyValue('--fit')) || 1;
  const geometry = { width, height, tokenW, rowH, blocks: blocksOf(width, height, fontPx, fit) };
  return { geometry, key: [tokens.length, width, height, tokenW, rowH, fontPx, fit].join(':') };
}

export function useArenaLayout(count: number): {
  scroller: RefObject<HTMLDivElement | null>;
  layout: Layout | null;
} {
  const scroller = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);
  const seen = useRef('');
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el === null) return undefined;
    const lay = (): void => {
      const reading = read(el);
      if (reading === null || reading.key === seen.current) return;
      seen.current = reading.key;
      // The spots are centres in the arena's width less the scrollbar's: shifted by half of it.
      const laid = layoutCases(count, reading.geometry);
      setLayout({
        ...laid,
        spots: laid.spots.map((s) => ({ x: s.x + SCROLLBAR / 2, y: s.y })),
      });
    };
    lay();
    // A test's DOM has neither a size nor a ResizeObserver.
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(lay);
    observer.observe(el);
    for (const token of el.querySelectorAll('.case-token')) observer.observe(token);
    return () => {
      observer.disconnect();
    };
  }, [count]);
  return { scroller, layout };
}
