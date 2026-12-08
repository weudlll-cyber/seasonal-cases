/**
 * @file   apps/web/src/stage/caseReach.test.ts
 * @brief  Tests the row case's reach (D129): the drawing's numbers are the style sheets' own, the half-open
 *         lid reaches less high than the open one, and the gem grows with the case.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { CASE_RATIO, CLOSED_HIGH } from './caseBox.js';
import { DRAWING, rowReach } from './caseReach.js';
import { LID_OPEN_DEG, ROW_LID_DEG } from './motion.js';

// A path, not a URL object: jsdom replaces the URL class, which node:fs does not take.
const HERE = path.dirname(fileURLToPath(import.meta.url));
const read = (name: string): string => readFileSync(path.join(HERE, name), 'utf8');
const CASE = read('case.css');
const STAGE = read('stage.css');
const ARTIFACT = read('artifact.css');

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
    expect(CASE).toContain(`bottom: calc(var(--ch) * ${String(d.contentAt)});`);
    expect(CASE).toMatch(
      new RegExp(
        `\\.cp-handle \\{[^}]*bottom: ${String(d.handleAt * 100)}%;[^}]*height: calc\\(var\\(--cw\\) \\* ${String(d.handle)}\\);`,
      ),
    );
    expect(STAGE).toContain(`--above: calc(var(--cw) * ${String(d.rowAbove)});`);
    expect(ARTIFACT).toMatch(/\.artifact-gem \{[^}]*width: 1\.7em;[^}]*height: 1\.7em;/);
    expect(STAGE).toContain('font-size: calc(var(--cw) * 0.26);');
    expect(d.rowGem).toBeCloseTo(1.7 * 0.26, 6);
  });

  it('draws a row case’s lid at the angle the plan reaches for', () => {
    expect(ROW_LID_DEG).toBe(LID_OPEN_DEG / 2);
    expect(STAGE).toContain('rotateX(calc(90deg + var(--row-lid-deg)))');
  });
});

describe('rowReach', () => {
  it('reaches over the closed case, and less high half open than open', () => {
    for (const cw of [28, 40, 80]) {
      const half = rowReach(cw, CASE_RATIO);
      const open = rowReach(cw, CASE_RATIO, LID_OPEN_DEG);
      expect(half).toBeGreaterThan(CLOSED_HIGH * cw);
      expect(half).toBeLessThan(open);
      // About 0.95 widths half open, 1.15 open (at the ratio 1.15; the lid's 2 px more weigh on a small case;
      // SC-N41 measured 1.16 open at 1920x950).
      expect(half / cw).toBeGreaterThan(0.9);
      expect(open / cw).toBeLessThan(1.25);
    }
  });

  it('grows with the case: the gem is the case’s share, not the text’s', () => {
    expect(rowReach(80, CASE_RATIO) / rowReach(40, CASE_RATIO)).toBeCloseTo(2, 1);
  });
});
