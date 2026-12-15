/**
 * @file   apps/web/src/stage/stageClip.test.ts
 * @brief  Pins the cause of the glide's stand-still of the prize cases (SC-N68, BACKLOG 137).
 *
 * Responsibility: the stage must clip sideways in a way the kit's fit reads (`overflow-x`), not only by paint
 *                 containment. The flight's golden dots (./travel.ts) lie far outside the stage; the kit's
 *                 fit counts a fixed part's scroll width unless the part clips sideways by design, so without
 *                 it the whole screen shrank to the floor while a prize case stood at the front and the rows
 *                 were planned twice with no frame drawn. A jsdom has no layout to measure: the rule is read.
 * Depends on:     vitest, node:fs, ./stage.css
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CSS = readFileSync(path.join(HERE, 'stage.css'), 'utf8');

/** The declarations of the first rule whose selector is exactly `.stage`. */
function stageRule(): string {
  const match = /^\.stage \{([^}]*)\}/m.exec(CSS);
  return (match?.[1] ?? '').replace(/\/\*[\s\S]*?\*\//g, '');
}

describe('the stage clips sideways for the kit', () => {
  it('says overflow-x: clip beside its paint containment', () => {
    const rule = stageRule();
    expect(rule).toContain('contain: paint;');
    expect(rule).toMatch(/overflow-x:\s*clip;/);
  });

  it('keeps the vertical axis visible (a clip below would be hidden content for the fit)', () => {
    expect(stageRule()).not.toMatch(/overflow(-y)?:\s*(hidden|clip)/);
  });

  it('the trail dots are drawn out of the flow, so nothing but the clip keeps them out of the width', () => {
    const trail = /^\.flight-trail \{([^}]*)\}/m.exec(
      readFileSync(path.join(HERE, 'studio.css'), 'utf8'),
    );
    expect(trail?.[1]).toMatch(/position:\s*absolute;/);
  });
});
