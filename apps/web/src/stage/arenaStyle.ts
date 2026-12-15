/**
 * @file   apps/web/src/stage/arenaStyle.ts
 * @brief  The CSS variables the plan gives the arena.
 *
 * Responsibility: pure; turns the layout (./useArenaLayout.ts) into the arena's `--token`, `--ratio`,
 *                 `--plate-h` and `--arena-min`.
 * Depends on:     react (types), ./useArenaLayout.js (type)
 */
import type { CSSProperties } from 'react';

import type { ArenaLayout } from './useArenaLayout.js';

/**
 * The arena's CSS variables. Before the first plan (and in a test's DOM) a case is 64 px wide and stands
 * in the middle; on a phone the arena is as high as its rows and the screen scrolls (./stageParts.css).
 */
export function arenaStyle(layout: ArenaLayout | null): CSSProperties {
  return {
    '--token': `${String(layout?.token ?? 64)}px`,
    '--ratio': String(layout?.ratio ?? 1.15),
    '--plate-h': `${String(layout?.plateH ?? 25)}px`,
    ...(layout === null ? {} : { '--arena-min': `${String(layout.height)}px` }),
  } as CSSProperties;
}
