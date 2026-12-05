/**
 * @file   apps/web/src/stage/useArenaLayout.ts
 * @brief  Measures the stage's arena and returns where each case sits (./arc.ts) and how large the
 *         case at the front is.
 *
 * Responsibility: read the arena's visible box, the widest and tallest case token, the root font
 *                 and the screen's fit scale; choose the front case's width from the measured free
 *                 box (the preferred width, made smaller step by step until the arc keeps its hollow
 *                 free, never below `FRONT_LEAST` or 1.4 times a token; BACKLOG 96, 98) and give it to ./front.css as
 *                 `--front-cw` on the stage; lay the cases out again whenever any of it changes (a
 *                 resize, the fit scale, a name appearing under a case). Returns the spots in px, the
 *                 arena's height and the token size; null where nothing can be measured (a test's DOM
 *                 has no size), so the cases then stand in the middle. On a phone the cases are a
 *                 grid in CSS and ignore the spots.
 * Depends on:     react, ./arc.js
 */
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

import {
  layoutCases,
  TOKEN_LEAST,
  tokenSizeFor,
  type Block,
  type Geometry,
  type Layout,
} from './arc.js';

// The scrollbar's width is always kept free, so the layout does not flip when one appears.
const SCROLLBAR = 17;
// The front case is never narrower than this (px): its number, lid and artifact stay readable.
const FRONT_LEAST = 96;
// The front case is at least this many times as wide as a token on the arc.
const FRONT_OVER_TOKEN = 1.4;
// The shares of the preferred width tried, largest first.
const FRONT_STEPS = [1, 0.88, 0.76, 0.66, 0.56] as const;

/** The front case's preferred width in px (./front.css): 230 wide, or 160 on a wide but short stage. */
function preferredFront(fontPx: number, fit: number): number {
  const short = window.innerWidth >= 900 && window.innerHeight <= 800;
  return short ? Math.max(130, fit * 160) : Math.max(9.375 * fontPx, fit * 230);
}

/** The part of the arena the case at the front takes, in px, for a case width `cw` (./front.css). */
function blockOf(width: number, height: number, fontPx: number, cw: number): Block {
  // The case stands 6 % (2 % on a short stage) above the bottom, its picture 1.15 widths high with
  // the label above the risen artifact and the meaning below. Room is left for the tilt and the open
  // lid's reach (measured: the bare sizes left the lid over a neighbour's number).
  const short = window.innerWidth >= 900 && window.innerHeight <= 800;
  // The label and the meaning pill wrap at one and a half case widths (./front.css), so the block is
  // as wide as that and no wider.
  const half = cw * 0.8;
  // The lower third (./stageParts.css, bottom left) is a brief caption at the "Owner" step over the
  // dimmed stage; it is not kept free: the arc's ends stay clear of the corner instead (./arc.ts).
  return {
    x0: width / 2 - half,
    x1: width / 2 + half,
    bottom: height * (short ? 0.02 : 0.06),
    height: cw * 1.45 + fontPx * 6.5,
  };
}

interface Reading {
  readonly width: number;
  readonly height: number;
  readonly tokenW: number;
  readonly rowH: number;
  readonly fontPx: number;
  readonly fit: number;
  // The token size for this box (./arc.ts `tokenSizeFor`), set as `--token` by the stage.
  readonly token: number;
  // The case is narrower than a name needs: its name is only a dot (./studio.css `is-compact`).
  readonly compact: boolean;
  // On a phone: the height left in the screen under the arena, for the front case; else null.
  readonly free: number | null;
  readonly key: string;
}

// On a phone (CSS: under 700 px) the arena is two rows in a scroll area and the front case stands under
// it in the page's flow: it takes what the screen has left, less the owner's caption, the label and the
// meaning (about 150 px) and a margin.
// A name such as "bot-24" stays whole at the text floor from this width (px) on.
const NAME_WIDTH = 62;
const PHONE_BELOW = 700;
const PHONE_EXTRAS = 150;

/** The height left in the screen under the arena on a phone, or null on a wider screen. */
function phoneFree(scroller: HTMLElement): number | null {
  if (window.innerWidth >= PHONE_BELOW) return null;
  const screen = scroller.closest<HTMLElement>('.stage-screen');
  const stage = scroller.closest<HTMLElement>('.stage');
  if (screen === null || stage === null) return null;
  return Math.round(
    screen.clientHeight - (stage.offsetTop + scroller.offsetTop + scroller.offsetHeight) - 16,
  );
}

/** What the screen is now, or null where there is nothing to measure. */
function read(scroller: HTMLElement): Reading | null {
  const tokens = [...scroller.querySelectorAll<HTMLElement>('.case-token')];
  const width = scroller.offsetWidth - SCROLLBAR;
  const height = scroller.offsetHeight;
  if (tokens.length === 0 || width <= 0 || height <= 0) return null;
  const tokenW = Math.max(...tokens.map((t) => t.offsetWidth));
  const fontPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  // A case's name appears under it only from its Owner step on: the room for one line is always
  // kept, so the cases do not move when the first name shows.
  const named = scroller.querySelector('.case-owner') !== null;
  const rowH =
    Math.max(...tokens.map((t) => t.offsetHeight)) + (named ? 0 : Math.ceil(fontPx * 1.4));
  if (tokenW <= 0 || rowH <= 0) return null;
  const fit = parseFloat(getComputedStyle(scroller).getPropertyValue('--fit')) || 1;
  const token = tokenSizeFor(tokens.length, width, height, fit);
  const free = phoneFree(scroller);
  const compact = free === null && Math.max(TOKEN_LEAST, fit * token) < NAME_WIDTH;
  const key = [tokens.length, width, height, token, tokenW, rowH, fontPx, fit, free].join(':');
  return { width, height, tokenW, rowH, fontPx, fit, token, compact, free, key };
}

/** The layout with the largest front case that keeps the arc's hollow free, and that width. */
function fitFront(count: number, r: Reading): { laid: Layout; front: number } {
  const preferred = preferredFront(r.fontPx, r.fit);
  // A phone ignores the spots: one pass, the case as wide as the free height lets it (picture 1.25 wide).
  const phone = r.free === null ? null : Math.max(FRONT_LEAST, (r.free - PHONE_EXTRAS) / 1.25);
  // With few cases the tokens are large; the case at the front stays clearly larger than one of them
  // (1.4 times its width), lying over a dimmed neighbour where there is no room (BACKLOG 98).
  const least = Math.min(preferred, Math.max(FRONT_LEAST, r.token * r.fit * FRONT_OVER_TOKEN));
  let found: { laid: Layout; front: number } | null = null;
  for (const share of FRONT_STEPS) {
    const front = phone === null ? Math.max(least, preferred * share) : Math.min(preferred, phone);
    const blocks = [blockOf(r.width, r.height, r.fontPx, front)];
    const geometry: Geometry = {
      width: r.width,
      height: r.height,
      tokenW: r.tokenW,
      rowH: r.rowH,
      blocks,
    };
    found = { laid: layoutCases(count, geometry), front };
    if (phone !== null || found.laid.hits === 0 || front === least) break;
  }
  // FRONT_STEPS is not empty, so the loop ran at least once.
  return found ?? { laid: { spots: [], height: r.height, rings: 0, hits: 0 }, front: preferred };
}

export function useArenaLayout(count: number): {
  scroller: RefObject<HTMLDivElement | null>;
  layout: (Layout & { token: number; compact: boolean }) | null;
} {
  const scroller = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<(Layout & { token: number; compact: boolean }) | null>(null);
  const seen = useRef('');
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el === null) return undefined;
    const lay = (): void => {
      const reading = read(el);
      if (reading === null || reading.key === seen.current) return;
      seen.current = reading.key;
      const { laid, front } = fitFront(count, reading);
      el.closest<HTMLElement>('.stage')?.style.setProperty(
        '--front-cw',
        `${String(Math.round(front))}px`,
      );
      // The spots are centres in the arena's width less the scrollbar's: shifted by half of it.
      setLayout({
        ...laid,
        token: reading.token,
        compact: reading.compact,
        spots: laid.spots.map((s) => ({ x: s.x + SCROLLBAR / 2, y: s.y })),
      });
    };
    lay();
    // A test's DOM has neither a size nor a ResizeObserver.
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(lay);
    observer.observe(el);
    // The screen's own height changes the room a phone's front case has under the arena.
    const screen = el.closest('.stage-screen');
    if (screen !== null) observer.observe(screen);
    for (const token of el.querySelectorAll('.case-token')) observer.observe(token);
    return () => {
      observer.disconnect();
    };
  }, [count]);
  return { scroller, layout };
}
