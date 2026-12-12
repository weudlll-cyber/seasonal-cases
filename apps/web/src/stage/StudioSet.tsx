/**
 * @file   apps/web/src/stage/StudioSet.tsx
 * @brief  The TV studio behind the cases, drawn as layered vector art (SC-N31 piece 5, D120; one screen, D122):
 *         the phone's backdrop; on a PC the stage set of D125 (./StageSet.tsx) is drawn instead.
 *
 * Responsibility: one inline SVG that fills the stage and sits under the cases: a back wall, darker side
 *                 walls, a light truss and the soft beams of its spotlights, a glossy floor with streaks and
 *                 light pools; the lamps and the one large studio screen are HTML parts over it, so they
 *                 are not stretched. The screen stands in the centre of the back wall, glows softly in the
 *                 show's season colour and shows the game's emblem (assets/brand/emblem.webp). Depth comes
 *                 from light falling off towards the edges and the floor's horizon, not from detail: the set
 *                 is calm so that the cases and their numbers stay the clearest things. Colours are CSS
 *                 tokens (./studioSet.css) with a light and a dark value. It carries no text and is hidden
 *                 from assistive technology. Nothing in it moves.
 * Depends on:     react (JSX, memo), ./studioSet.css, assets/brand/emblem.webp
 */
import { memo } from 'react';

import emblem from '../../../../assets/brand/emblem.webp';

// The drawing's own box; the SVG is stretched to the stage (its parts are rectangles and soft shapes).
const W = 1600;
const H = 600;
// The horizon: where the wall meets the floor.
const HORIZON = 330;
// The side walls: each a strip this wide that darkens towards the edge.
const SIDE = 260;
// The spotlights hang on the truss, evenly across the width.
const LAMPS = [160, 400, 640, 800, 960, 1200, 1440] as const;

/** The darker studio side walls: a strip at each edge, darkest at the edge, fading into the back wall. */
function SideWalls() {
  return (
    <g>
      <rect className="ss-side" x="0" y="0" width={SIDE} height={HORIZON} fill="url(#ss-side-l)" />
      <rect
        className="ss-side"
        x={W - SIDE}
        y="0"
        width={SIDE}
        height={HORIZON}
        fill="url(#ss-side-r)"
      />
    </g>
  );
}

/** The light truss with its lamps and the beams: each beam a soft triangle fading towards the floor. */
function Rig() {
  return (
    <g>
      {LAMPS.map((x) => (
        <polygon
          key={`beam-${String(x)}`}
          className="ss-beam"
          points={`${String(x - 14)},38 ${String(x + 14)},38 ${String(x + 170)},${String(HORIZON + 40)} ${String(x - 170)},${String(HORIZON + 40)}`}
        />
      ))}
      <rect className="ss-truss" x="60" y="22" width={W - 120} height="10" rx="2" />
      <rect className="ss-truss-line" x="60" y="26" width={W - 120} height="2" />
    </g>
  );
}

/** The floor: a glossy plane with a few long streaks of reflected light and pools under the lamps. */
function Floor() {
  return (
    <g>
      <rect className="ss-floor" x="0" y={HORIZON} width={W} height={H - HORIZON} />
      <rect className="ss-horizon" x="0" y={HORIZON - 1} width={W} height="2" />
      {LAMPS.map((x, i) => (
        <ellipse
          key={`pool-${String(x)}`}
          className="ss-pool"
          cx={x}
          cy={HORIZON + 70 + (i % 2) * 40}
          rx="150"
          ry="22"
        />
      ))}
      {[0.12, 0.3, 0.5, 0.7, 0.88].map((share) => (
        <rect
          key={`streak-${String(share)}`}
          className="ss-streak"
          x={W * share - 110}
          y={HORIZON + 22 + ((share * 100) % 60)}
          width="220"
          height="3"
          rx="1.5"
        />
      ))}
    </g>
  );
}

/** The spotlights themselves, as HTML so that they keep their shape however wide the stage is. */
function Lamps() {
  return (
    <span className="ss-rig">
      {LAMPS.map((x) => (
        <span key={x} className="ss-lamp-head" style={{ left: `${String((x / W) * 100)}%` }} />
      ))}
    </span>
  );
}

/** The studio's one large screen in the centre of the back wall: it glows softly and shows the game's emblem. */
function Screen() {
  return (
    <span className="ss-screen">
      <img className="ss-emblem" src={emblem} alt="" width="420" height="374" />
    </span>
  );
}

// No props: drawn once, not again with every update of the stage (SC-N33).
export const StudioSet = memo(function StudioSet() {
  return (
    <>
      <svg
        className="studio-set"
        viewBox={`0 0 ${String(W)} ${String(H)}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id="ss-wall-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="ss-wall-top" />
            <stop offset="1" className="ss-wall-bottom" />
          </linearGradient>
          <linearGradient id="ss-floor-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="ss-floor-top" />
            <stop offset="1" className="ss-floor-bottom" />
          </linearGradient>
          <linearGradient id="ss-beam-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="ss-beam-top" />
            <stop offset="1" className="ss-beam-bottom" />
          </linearGradient>
          <linearGradient id="ss-side-l" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" className="ss-side-edge" />
            <stop offset="1" className="ss-side-in" />
          </linearGradient>
          <linearGradient id="ss-side-r" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" className="ss-side-edge" />
            <stop offset="1" className="ss-side-in" />
          </linearGradient>
          <radialGradient id="ss-fall" cx="0.5" cy="0.45" r="0.75">
            <stop offset="0.45" className="ss-fall-clear" />
            <stop offset="1" className="ss-fall-edge" />
          </radialGradient>
        </defs>
        <rect
          className="ss-back"
          x="0"
          y="0"
          width={W}
          height={HORIZON}
          fill="url(#ss-wall-grad)"
        />
        <SideWalls />
        <Rig />
        <Floor />
        {/* Light falls off towards the edges: the set's depth. */}
        <rect x="0" y="0" width={W} height={H} fill="url(#ss-fall)" />
      </svg>
      <Lamps />
      <Screen />
    </>
  );
});
