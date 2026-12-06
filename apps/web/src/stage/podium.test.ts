/**
 * @file   apps/web/src/stage/podium.test.ts
 * @brief  Tests the curved podiums (SC-N32, D122): the screens whose tables cannot hold 30 cases take them,
 *         the others keep tables, a podium plan holds all 30 inside the arena, and each ring has one riser.
 */
import { describe, expect, it, vi } from 'vitest';

import { frontBlock, frontWidths, preferredFront } from './frontBox.js';
import { boxOf, PODIUM_LEAST } from './caseBox.js';
import { podiumsOf } from './podium.js';
import { needsPodium, planIdle, planStage, type PlanInput } from './stagePlan.js';

// The most cases a show can have (`CASES_RANGE.max`): the plan is searched up to it.
const CEILING = 32;

// The arena boxes (px) of the three PC sweep sizes with the dock, and the front case's text parts as measured.
// The plan of each screen is searched once: slow under load.
vi.setConfig({ testTimeout: 60000 });

const PARTS = { gem: 85, label: 19, meaning: 40 };
const BOXES = [
  { name: '1920x950', window: [1920, 950], width: 1854, height: 454 },
  { name: '1280x720', window: [1280, 720], width: 1214, height: 340 },
  { name: '1024x600', window: [1024, 600], width: 965, height: 222 },
] as const;

function inputOf(box: (typeof BOXES)[number]): PlanInput {
  const short = box.window[0] >= 900 && box.window[1] <= 800;
  const arena = { width: box.width, height: box.height, short, parts: PARTS };
  return {
    width: box.width,
    height: box.height,
    fontPx: 16,
    fit: 1,
    fronts: frontWidths(preferredFront(16, 1, short)),
    blockFor: (front) => frontBlock(arena, front),
  };
}

describe('a podium box', () => {
  it("has no leg and is no wider than its case, so it is lower than the table's", () => {
    const table = boxOf(40, 16, 1);
    const podium = boxOf(40, 16, 1, { podium: true });
    expect(podium.w).toBe(40);
    expect(podium.h).toBeLessThan(table.h);
  });
});

describe.each(BOXES)('the curved podiums at $name', (box) => {
  const input = inputOf(box);
  const podium = needsPodium(input, 30, CEILING);

  it('are used only where the tables cannot hold 30 cases', () => {
    expect(podium).toBe(box.name === '1024x600');
  });

  it('hold 30 cases idle and beside the front case, each ring with one riser', () => {
    const planned = { ...input, podium };
    for (const plan of [planIdle(planned, 30, CEILING, 30), planStage(planned, 30, CEILING, 30)]) {
      expect(plan.layout.spots).toHaveLength(30);
      expect(plan.layout.height).toBeLessThanOrEqual(box.height);
      expect(plan.podium).toBe(podium);
      if (podium) expect(plan.size).toBeGreaterThanOrEqual(PODIUM_LEAST);
      const sizes = plan.layout.ringSizes ?? [];
      expect(sizes.reduce((a, b) => a + b, 0)).toBe(30);
      const shape = podiumsOf(
        plan.layout,
        boxOf(plan.size, 16, 1, { leg: plan.leg, podium }),
        1.15,
      );
      expect(shape?.risers).toHaveLength(sizes.length);
      for (const riser of shape?.risers ?? []) expect(riser.path.startsWith('M')).toBe(true);
    }
  });
});
