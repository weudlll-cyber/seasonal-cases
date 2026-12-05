/**
 * @file   apps/web/src/stage/LookArt.tsx
 * @brief  What the cases of the row looks stand on: lit steps in a gentle curve, or one long studio
 *         desk (SC-N31 piece 7, D120).
 *
 * Responsibility: draws, behind the cases, one band per row of the plan (./rowsPlan.ts `RowBand`): a tread
 *                 with a light edge where the cases' floor lines run and the riser's front face under it.
 *                 Steps curve a little (the ends hang lower than the middle); the desk is straight, with a
 *                 darker top edge. The colours are the `--look-*` tokens of ./lookArt.css, light and
 *                 dark; the edge glows in the show's season colour. Pure vector art, no image, no motion
 *                 of its own: the bands move with the plan (a CSS transition on each band, ./lookArt.css).
 * Depends on:     ./useArenaLayout.js (type)
 */
import type { CSSProperties } from 'react';

import type { RowBand } from './rowsPlan.js';
import type { ArenaLayout } from './useArenaLayout.js';

// The scrollbar's half width the spots are shifted by (./useArenaLayout.ts).
const SHIFT = 8.5;
const SEGMENTS = 24;

/** The path of a row's top edge: straight, or hanging `curve` px lower at both ends. */
function edge(band: RowBand, span: number): string {
  const points: string[] = [];
  for (let i = 0; i <= SEGMENTS; i += 1) {
    const x = (span * i) / SEGMENTS;
    const t = (2 * (x - SHIFT)) / (span - 2 * SHIFT) - 1;
    points.push(`${x.toFixed(1)} ${(band.curve * t * t).toFixed(1)}`);
  }
  return points.join(' L');
}

/** One band: the face under the foot line, the tread's light edge and its shadow. */
function Band({ band, span, look }: { band: RowBand; span: number; look: string }) {
  const top = edge(band, span);
  const style = { transform: `translateY(${String(band.y)}px)` } as CSSProperties;
  return (
    <g className={`la-band la-${look}`} style={style}>
      <path
        className="la-face"
        d={`M${top} L${String(span)} ${String(band.face)} L0 ${String(band.face)} Z`}
      />
      <path
        className="la-shade"
        d={`M0 ${String(band.face)} L${String(span)} ${String(band.face)} L${String(span)} ${String(band.face + 8)} L0 ${String(band.face + 8)} Z`}
      />
      <path className="la-edge" d={`M${top}`} />
    </g>
  );
}

export function LookArt({ layout }: { layout: ArenaLayout }) {
  const { span, height, bands, look } = layout;
  return (
    <svg
      className="look-art"
      viewBox={`0 0 ${String(span)} ${String(height)}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {bands.map((band, i) => (
        <Band key={i} band={band} span={span} look={look} />
      ))}
    </svg>
  );
}
