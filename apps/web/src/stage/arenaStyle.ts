/**
 * @file   apps/web/src/stage/arenaStyle.ts
 * @brief  The CSS variables the plan gives the arena and its scroll area.
 *
 * Responsibility: pure; turns the layout (./useArenaLayout.ts) into the arena's `--token`, `--leg`, `--stand-least` (podiums),
 *                 `--ratio`, `--plate-h` and `--arena-min`, and the scroll area's phone height.
 * Depends on:     react (types), ./caseBox.js, ./useArenaLayout.js (type)
 */
import type { CSSProperties } from 'react';

import { PODIUM_LEAST } from './caseBox.js';
import type { ArenaLayout } from './useArenaLayout.js';

/** The narrowest case on podiums (./caseBox.ts), where it is less than the tables' (D122). */
const podiumStyle = (layout: ArenaLayout | null): Record<string, string> =>
  layout?.podium === true ? { '--stand-least': `${String(PODIUM_LEAST)}px` } : {};

/**
 * The arena's CSS variables and the scroll area's. Before the first plan (and in a test's DOM) a case is
 * 64 px wide and stands in the middle; on a phone the area has the height the plan gives it and scrolls
 * down inside it (./stageParts.css).
 */
export function arenaStyles(layout: ArenaLayout | null): {
  arenaStyle: CSSProperties;
  scrollStyle: CSSProperties;
} {
  const arenaStyle = {
    '--token': `${String(layout?.token ?? 64)}px`,
    '--leg': String(layout?.leg ?? 0.62),
    ...podiumStyle(layout),
    '--ratio': String(layout?.ratio ?? 1.15),
    '--plate-h': `${String(layout?.plateH ?? 25)}px`,
    ...(layout === null ? {} : { '--arena-min': `${String(layout.height)}px` }),
  } as CSSProperties;
  const scrollStyle = (
    layout?.visible == null ? {} : { '--arena-h': `${String(layout.visible)}px` }
  ) as CSSProperties;
  return { arenaStyle, scrollStyle };
}
