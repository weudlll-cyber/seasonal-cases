/**
 * @file   apps/web/src/stage/StageSet.tsx
 * @brief  The PC stage set of design F (D126, after D5/D6 of D125), drawn in the arena's own pixels at
 *         the composition's fractions (./rowsShape.ts).
 *
 * Responsibility: one SVG behind the cases (./rowsShape.ts `StageShape`): the back wall down to its
 *                 skirting line, a truss with lamps and soft light cones, two short glowing pillars, the
 *                 framed screen on the wall with the game's emblem (`--set-emblem`, D122), the raised
 *                 lower level reaching back to the wall with its curved front edge, a glowing light strip
 *                 and a front face, the lit spot in the front's middle, and along the back the curved
 *                 bench: its lighter top, end walls, panelled front face, lit front edge and its shadow.
 *                 Nothing in it moves or carries text; it is hidden from assistive technology. Colours
 *                 are tokens of ./stageSet.css with a light and a dark value. On a phone only the
 *                 shelves under the rows of five are drawn (`PhoneShelves`, ./phonePlan.ts).
 * Depends on:     react (JSX, memo), ./rowsShape.js (type), ./stageSet.css, assets/brand/emblem.webp
 */
import { memo } from 'react';

import emblem from '../../../../assets/brand/emblem.webp';
import { SCREEN_SHOWN, type StageShape } from './rowsShape.js';

const f = (n: number): string => n.toFixed(1);
// The lamps along the truss, as shares of the width.
const LAMPS = [0.1, 0.25, 0.4, 0.6, 0.75, 0.9] as const;
// The pillars' distance from the middle: at the wall's outer ends, beyond the bench, so no case stands
// before them.
const PILLAR_AT = 0.478;

/** A parabola through (cx - half, end), (cx, mid) and (cx + half, end) as one quadratic curve. */
const arc = (cx: number, half: number, mid: number, end: number): string =>
  `M${f(cx - half)} ${f(end)} Q${f(cx)} ${f(2 * mid - end)} ${f(cx + half)} ${f(end)}`;

/** Such a curve drawn back from its right end, where the path stands, to its left end (to close a band). */
const back = (cx: number, half: number, mid: number, end: number): string =>
  `Q${f(cx)} ${f(2 * mid - end)} ${f(cx - half)} ${f(end)}`;

function Wall({ s }: { s: StageShape }) {
  const trussY = Math.max(4, s.screenTop - 16);
  const lamps = LAMPS.map((share) => share * s.width);
  return (
    <g>
      <rect className="sg-wall" width={s.width} height={Math.max(0, s.wallY)} />
      <rect className="sg-side-l" width={s.width * 0.18} height={Math.max(0, s.wallY)} />
      <rect
        className="sg-side-r"
        x={s.width * 0.82}
        width={s.width * 0.18}
        height={Math.max(0, s.wallY)}
      />
      <rect
        className="sg-truss"
        x={s.width * 0.03}
        y={trussY}
        width={s.width * 0.94}
        height="6"
        rx="2"
      />
      {lamps.map((x) => (
        <g key={`lamp-${f(x)}`}>
          <polygon
            className="sg-lamp"
            points={`${f(x - 9)},${f(trussY + 6)} ${f(x + 9)},${f(trussY + 6)} ${f(x + 6)},${f(trussY + 18)} ${f(x - 6)},${f(trussY + 18)}`}
          />
          <rect className="sg-lens" x={x - 5} y={trussY + 16} width="10" height="2" />
        </g>
      ))}
    </g>
  );
}

/** The light cones from the lamps, drawn after the screen so they lie in front of it, never behind (D136). */
function Beams({ s }: { s: StageShape }) {
  const trussY = Math.max(4, s.screenTop - 16);
  return (
    <g>
      {LAMPS.map((share) => share * s.width).map((x) => (
        <polygon
          key={`beam-${f(x)}`}
          className="sg-beam"
          points={`${f(x - 6)},${f(trussY + 18)} ${f(x + 6)},${f(trussY + 18)} ${f(x + 0.08 * s.width)},${f(s.edge.y0)} ${f(x - 0.08 * s.width)},${f(s.edge.y0)}`}
        />
      ))}
    </g>
  );
}

function Screen({ s }: { s: StageShape }) {
  const cx = s.width / 2;
  const height = s.screenBottom - s.screenTop;
  const sw = s.screenWidth;
  const pillarTop = s.screenTop + 0.3 * Math.max(0, s.wallY - s.screenTop);
  const pillarW = Math.max(6, 0.006 * s.width);
  const pillars = [cx - PILLAR_AT * s.width, cx + PILLAR_AT * s.width];
  return (
    <g>
      {s.wallY - pillarTop > 12 &&
        pillars.map((x) => (
          <rect
            key={`pillar-${f(x)}`}
            className="sg-pillar"
            x={x - pillarW / 2}
            y={pillarTop}
            width={pillarW}
            height={s.wallY - 3 - pillarTop}
            rx={pillarW / 2}
          />
        ))}
      {height >= SCREEN_SHOWN && (
        <g>
          <rect
            className="sg-screen"
            x={cx - sw / 2}
            y={s.screenTop}
            width={sw}
            height={height}
            rx="8"
          />
          <image
            className="sg-emblem"
            href={emblem}
            x={cx - sw / 2}
            y={s.screenTop + height * 0.13}
            width={sw}
            height={height * 0.74}
            preserveAspectRatio="xMidYMid meet"
          />
        </g>
      )}
      <rect className="sg-skirting" y={s.wallY - 2} width={s.width} height="3" />
    </g>
  );
}

function Level({ s }: { s: StageShape }) {
  const cx = s.width / 2;
  const { y0, sag } = s.edge;
  const end = y0 + sag;
  // The front face below the lit edge, its lower edge a darker line before the arena's bottom.
  const face = Math.max(2, Math.min(0.03 * s.height, s.height - end - 1));
  return (
    <g>
      <path
        className="sg-level"
        d={`M0 ${f(Math.max(0, s.wallY))} H${f(s.width)} V${f(end)} ${back(cx, cx, y0, end)} Z`}
      />
      <ellipse className="sg-spot" cx={cx} cy={s.spot.y} rx={s.spot.rx} ry={s.spot.ry} />
      <path className="sg-front" d={`${arc(cx, cx, y0, end)} V${f(s.height)} H0 Z`} />
      <path className="sg-strip-glow" d={arc(cx, cx, y0, end)} />
      <path className="sg-strip" d={arc(cx, cx, y0, end)} />
      <path className="sg-front-line" d={arc(cx, cx, y0 + face, end + face)} />
    </g>
  );
}

function Bench({ s }: { s: StageShape }) {
  const cx = s.width / 2;
  const { half, halfFront: hf, y0, sag, depth, face } = s.bench;
  const backEnd = y0 + sag;
  const frontMid = y0 + depth;
  const frontEnd = frontMid + sag * (hf / half) ** 2;
  const front = arc(cx, hf, frontMid, frontEnd);
  const panels = Math.max(6, Math.round((2 * hf) / 90));
  const panelXs = Array.from(
    { length: panels - 1 },
    (_, i) => cx - hf + ((i + 1) * 2 * hf) / panels,
  );
  const faceAt = (x: number): number => frontMid + sag * ((x - cx) / half) ** 2;
  return (
    <g>
      <path
        className="sg-shadow"
        d={`${arc(cx, hf + 6, frontMid + face, frontEnd + face)} L${f(cx + hf + 6)} ${f(frontEnd + face + 8)} ${back(cx, hf + 6, frontMid + face + 8, frontEnd + face + 8)} Z`}
      />
      <path
        className="sg-bench-top"
        d={`${arc(cx, half, y0, backEnd)} L${f(cx + hf)} ${f(frontEnd)} ${back(cx, hf, frontMid, frontEnd)} Z`}
      />
      {[-1, 1].map((side) => (
        <path
          key={`end-${String(side)}`}
          className="sg-bench-end"
          d={`M${f(cx + side * hf)} ${f(frontEnd)} L${f(cx + side * half)} ${f(backEnd)} V${f(backEnd + face)} L${f(cx + side * hf)} ${f(frontEnd + face)} Z`}
        />
      ))}
      <path
        className="sg-bench-face"
        d={`${front} V${f(frontEnd + face)} ${back(cx, hf, frontMid + face, frontEnd + face)} Z`}
      />
      {panelXs.map((x) => (
        <line
          key={`panel-${f(x)}`}
          className="sg-panel"
          x1={x}
          x2={x}
          y1={faceAt(x) + 2}
          y2={faceAt(x) + face - 2}
        />
      ))}
      <path className="sg-bench-edge" d={front} />
    </g>
  );
}

/** The gradients: the wall's and the level's fall of light, the darker sides, the cones, the spot. */
function Defs() {
  return (
    <defs>
      <linearGradient id="sg-wall-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" className="sg-wall-top" />
        <stop offset="1" className="sg-wall-bottom" />
      </linearGradient>
      <linearGradient id="sg-level-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" className="sg-level-back" />
        <stop offset="1" className="sg-level-front" />
      </linearGradient>
      <linearGradient id="sg-side-l" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" className="sg-side-edge" />
        <stop offset="1" className="sg-side-in" />
      </linearGradient>
      <linearGradient id="sg-side-r" x1="1" y1="0" x2="0" y2="0">
        <stop offset="0" className="sg-side-edge" />
        <stop offset="1" className="sg-side-in" />
      </linearGradient>
      <linearGradient id="sg-beam-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" className="sg-beam-top" />
        <stop offset="1" className="sg-beam-bottom" />
      </linearGradient>
      <radialGradient id="sg-spot-grad">
        <stop offset="0" className="sg-spot-in" />
        <stop offset="1" className="sg-spot-out" />
      </radialGradient>
    </defs>
  );
}

/** A phone's shelves (D126): one straight plank under each row of five, at the cases' feet. */
export const PhoneShelves = memo(function PhoneShelves({
  shelves,
}: {
  shelves: readonly number[] | null;
}) {
  if (shelves === null) return null;
  return (
    <li className="phone-shelves" aria-hidden="true">
      {shelves.map((y) => (
        <span key={y} className="phone-shelf" style={{ top: `${f(y)}px` }} />
      ))}
    </li>
  );
});

export const StageSet = memo(function StageSet({ shape }: { shape: StageShape | null }) {
  if (shape === null) return null;
  return (
    <li className="stage-set" aria-hidden="true">
      <svg
        className="stage-set-art"
        viewBox={`0 0 ${f(shape.width)} ${f(shape.height)}`}
        focusable="false"
      >
        <Defs />
        <Wall s={shape} />
        <Screen s={shape} />
        <Beams s={shape} />
        <Level s={shape} />
        <Bench s={shape} />
      </svg>
    </li>
  );
});
