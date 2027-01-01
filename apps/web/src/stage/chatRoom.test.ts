/**
 * @file   apps/web/src/stage/chatRoom.test.ts
 * @brief  The giving-way order's first two steps (D143): the chat strip shrinks before the studio screen
 *         does and never below the kit's least; the screen is at half its full height at least or gone.
 */
import { DOCK_STRIP } from '@seasonal/kit';
import { describe, expect, it, vi } from 'vitest';

import { CASE_RATIO } from './caseBox.js';
import { CHAT_FULL, planWithChat } from './chatRoom.js';
import { DEFAULT_PARTS } from './frontBox.js';
import { screenIsFull } from './rowsScreen.js';
import { planRows } from './rowsSearch.js';
import { SCREEN_FLOOR, screenFull } from './rowsShape.js';

// Arenas from roomy to the owner's 1920 px screen at 150 % (the stage about 240 px high).
const ARENAS = [
  [1855, 583],
  [1855, 480],
  [1215, 339],
  [1215, 242],
  [1214, 275],
] as const;

vi.setConfig({ testTimeout: 120_000 });

describe.each(ARENAS)('the chat strip over an arena of %d x %d', (width, height) => {
  const input = { width, height, fontPx: 16, fit: 1, ratio: CASE_RATIO, parts: DEFAULT_PARTS };

  it('gives only while the screen is not full, never more than down to the least strip', () => {
    for (const n of [12, 24, 30]) {
      const { plan, give } = planWithChat(input, n);
      expect(give).toBeGreaterThanOrEqual(0);
      expect(give).toBeLessThanOrEqual(CHAT_FULL - DOCK_STRIP.least);
      // Nothing given: the screen was full. Something kept back: what was given made it full.
      if (give < CHAT_FULL - DOCK_STRIP.least) expect(screenIsFull(plan.shape)).toBe(true);
      if (give > 0) expect(screenIsFull(planRows(input, n).shape)).toBe(false);
      expect(plan.shape.height).toBe(height + give);
      const high = plan.shape.screenBottom - plan.shape.screenTop;
      if (plan.fits && high > 1e-6)
        expect(high).toBeGreaterThanOrEqual(SCREEN_FLOOR * screenFull(height + give) - 1e-6);
    }
  });
});
