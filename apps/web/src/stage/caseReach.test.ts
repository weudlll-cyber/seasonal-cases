/**
 * @file   apps/web/src/stage/caseReach.test.ts
 * @brief  Tests the row case's reach (D129, D130): the drawing's numbers are the style sheets' own, the
 *         ajar lid rises at most 0.25 case widths and reaches less high than the open one, and the reach
 *         grows with the case.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { CASE_RATIO, CLOSED_HIGH, TOKEN_MOST, PICTURE_INSET } from './caseBox.js';
import { DRAWING, lidRise, rowReach } from './caseReach.js';
import { LID_OPEN_DEG, ROW_LID_DEG } from './motion.js';

// A path, not a URL object: jsdom replaces the URL class, which node:fs does not take.
const HERE = path.dirname(fileURLToPath(import.meta.url));
const read = (name: string): string => readFileSync(path.join(HERE, name), 'utf8');
const CASE = read('case.css');
const STAGE = read('stage.css');

describe('the drawing the reach is drawn from', () => {
  it('is the style sheets’ own geometry', () => {
    const d = DRAWING;
    expect(CASE).toContain(`--ch: calc(var(--cw) * (var(--ratio, 1.15) - ${String(d.bodyLess)}));`);
    expect(CASE).toContain(`--cd: calc(var(--cw) * ${String(d.depth)});`);
    expect(CASE).toContain(`--ct: calc(var(--cw) * ${String(d.lip)});`);
    expect(CASE).toContain(`--below: calc(var(--cw) * ${String(d.below)});`);
    expect(CASE).toContain(`--tilt: -${String(d.tilt)}deg;`);
    expect(CASE).toContain(`perspective: calc(var(--cw) * ${String(d.perspective)});`);
    expect(CASE).toContain(`height: calc(var(--cd) + ${String(d.lidMore)}px);`);
    expect(CASE).toMatch(
      new RegExp(
        `\\.cp-handle \\{[^}]*bottom: ${String(d.handleAt * 100)}%;[^}]*height: calc\\(var\\(--cw\\) \\* ${String(d.handle)}\\);`,
      ),
    );
    expect(STAGE).toContain(`--above: calc(var(--cw) * ${String(d.rowAbove)});`);
  });

  it('draws a row case’s lid at the angle the plan reaches for, its gem out of sight', () => {
    expect(STAGE).toContain('rotateX(calc(90deg + var(--row-lid-deg)))');
    expect(STAGE).toMatch(/\.case-token \.cp-content \.artifact-gem \{\s*visibility: hidden;/);
  });
});

describe('the ajar lid (D130, D157)', () => {
  it("rises at most 0.25 case widths at every case size from 36 px (smaller ones only where the plates need it, D133, the drawing's fixed play then shows), and still opens a gap", () => {
    for (let size = 36; size <= TOKEN_MOST; size += 4) {
      const cw = size - PICTURE_INSET;
      expect(lidRise(cw)).toBeLessThanOrEqual(0.25 * cw);
      expect(lidRise(cw)).toBeGreaterThan(0.19 * cw);
    }
    expect(ROW_LID_DEG).toBeLessThan(LID_OPEN_DEG / 2);
  });
});

describe('rowReach', () => {
  it('reaches over the closed case, and less high ajar than open', () => {
    for (const cw of [28, 40, 80]) {
      const ajar = rowReach(cw, CASE_RATIO);
      const open = rowReach(cw, CASE_RATIO, LID_OPEN_DEG);
      expect(ajar).toBeGreaterThan(CLOSED_HIGH * cw);
      expect(ajar).toBeLessThan(open);
      // An ajar lid stays within a quarter width over the closed case (the lid's 2 px more weigh on a small
      // case); open it reaches about 1.15 widths (SC-N41 measured 1.16 at 1920x950).
      expect(ajar / cw).toBeLessThan(CLOSED_HIGH + 0.25);
      expect(open / cw).toBeLessThan(1.25);
    }
  });

  it('grows with the case', () => {
    expect(rowReach(80, CASE_RATIO) / rowReach(40, CASE_RATIO)).toBeCloseTo(2, 1);
  });
});
