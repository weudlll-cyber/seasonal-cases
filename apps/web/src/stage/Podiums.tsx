/**
 * @file   apps/web/src/stage/Podiums.tsx
 * @brief  Draws the curved podiums under the cases (./podium.ts), where tables cannot hold them.
 *
 * Responsibility: one SVG over the whole arena, behind the cases, with one low wooden riser per ring
 *                 following its arc (D122). It carries no text, is hidden from assistive technology and
 *                 does not move: the cases glide over it, so a riser is only ever as long as its ring.
 * Depends on:     react (JSX, memo), ./podium.js (type), ./podium.css
 */
import { memo } from 'react';

import type { Podiums as PodiumShape } from './podium.js';

export const Podiums = memo(function Podiums({ shape }: { shape: PodiumShape | null }) {
  if (shape === null) return null;
  return (
    <li className="podiums" aria-hidden="true">
      <svg className="podiums-art" focusable="false">
        {shape.risers.map((r) => (
          <g key={r.path}>
            <path className="pd-base" d={r.path} strokeWidth={shape.thickness} />
            <path
              className="pd-top"
              d={r.path}
              strokeWidth={Math.max(2, shape.thickness * 0.45)}
              transform={`translate(0 ${String(-shape.thickness * 0.18)})`}
            />
          </g>
        ))}
      </svg>
    </li>
  );
});
