/**
 * @file   apps/web/src/stage/rowsWays.test.ts
 * @brief  Tests the dev ways for the smaller PC sizes (SC-N43, ./stageWay.ts): "template" plans as before,
 *         "part" lowers only the front row's line and only where the template does not fit, "above" stands
 *         the back row's plates over their cases' opened reach, and under 260 px of arena height both stand
 *         the front case in the front row's line with nothing moved (variant b). The setting is
 *         "template" unless development sets another.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CASE_RATIO, footOf, widestPlate } from './caseBox.js';
import { platesFor } from './plates.js';
import type { RowsInput } from './rowsPlan.js';
import { planRows, planWay } from './rowsWays.js';
import { STAGE_WAY_KEY, stageWay } from './stageWay.js';

// The arenas and parts the browser measured on rc.40 (website mode with the dock, SC-N42).
const AT_1280: RowsInput = {
  width: 1214,
  height: 350,
  fontPx: 16,
  fit: 1,
  ratio: CASE_RATIO,
  parts: { gem: 127, label: 19, meaning: 19, badge: 94, badgeW: 455 },
};
const AT_1024: RowsInput = {
  ...AT_1280,
  width: 965,
  height: 230,
  fit: 0.6,
  parts: { gem: 53, label: 17, meaning: 17, badge: 78, badgeW: 338 },
};
const AT_1920: RowsInput = {
  ...AT_1280,
  width: 1854,
  height: 490,
  parts: { gem: 132, label: 19, meaning: 19, badge: 72, badgeW: 695 },
};

vi.setConfig({ testTimeout: 240000 });

describe('the dev ways', () => {
  afterEach(() => {
    localStorage.removeItem(STAGE_WAY_KEY);
  });

  it('is "template" unless development sets another', () => {
    expect(stageWay()).toBe('template');
    localStorage.setItem(STAGE_WAY_KEY, 'part');
    expect(stageWay()).toBe('part');
    localStorage.setItem(STAGE_WAY_KEY, 'other');
    expect(stageWay()).toBe('template');
  });

  it('"template" and a fitting size plan as before, with no part', () => {
    const before = planRows(AT_1920, 24);
    for (const way of ['template', 'part'] as const) {
      const { plan, part } = planWay({ ...AT_1920, way }, 24);
      expect(part).toBe(0);
      expect(plan.size).toBe(before.size);
      expect(plan.idle).toEqual(before.idle);
    }
  });

  it('"part" lowers only the front row, by the part, where the template does not fit', () => {
    const template = planRows(AT_1280, 24);
    expect(template.fits).toBe(false);
    const { plan, part } = planWay({ ...AT_1280, way: 'part' }, 24);
    expect(part).toBeGreaterThan(0);
    expect(plan.band).toBe(true);
    const back = plan.back;
    const foot = (p: typeof plan, i: number): number => footOf(p.idle[i]?.y ?? 0, p.box);
    // Middle cases of each row: the back row on its line within its play, the front row `part` lower.
    expect(Math.abs(foot(plan, Math.floor(back / 2)) - 0.44 * 350)).toBeLessThan(0.016 * 350);
    const frontMid = back + Math.floor((24 - back) / 2);
    expect(foot(plan, frontMid) - 0.64 * 350).toBeGreaterThan(part - 0.016 * 350);
  });

  it('"above" stands each back-row plate over its case\'s opened reach', () => {
    const { plan } = planWay({ ...AT_1280, way: 'above' }, 24);
    const room = { width: AT_1280.width, height: AT_1280.height, blocks: [] };
    const plates = platesFor(plan.idle, plan.box, room, {
      widest: widestPlate(16, 1),
      lows: plan.lows,
      ups: plan.ups,
    });
    plan.idle.forEach((s, i) => {
      const p = plates[i];
      if (p === undefined) return;
      const top = s.y - plan.box.h / 2 + plan.box.stand + p.dy;
      const foot = footOf(s.y, plan.box);
      if (i < plan.back) expect(top + plan.box.plate).toBeLessThanOrEqual(foot - plan.box.reach);
      else expect(top).toBeGreaterThanOrEqual(foot - 0.5);
    });
  });

  it("under 260 px of height both ways stand the front case in the front row's line, nothing moved", () => {
    for (const way of ['part', 'above'] as const) {
      const { plan } = planWay({ ...AT_1024, way }, 30);
      expect(plan.inLine).toBe(true);
      expect(plan.held).toEqual(plan.idle);
    }
    expect(planWay({ ...AT_1024, way: 'template' }, 30).plan.inLine).toBe(false);
    expect(planWay({ ...AT_1280, way: 'part' }, 30).plan.inLine).toBe(false);
  });
});
