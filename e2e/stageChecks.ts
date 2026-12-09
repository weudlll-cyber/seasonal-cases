/**
 * @file   e2e/stageChecks.ts
 * @brief  What the owner's decisions of 2026-12-09 (D136) make measurable on the stage: the spotlight cones in
 *         front of the studio screen, every prize's name shown in the prize row, no "Rank 0" on the page.
 *
 * Responsibility: `d136Faults` reads the page and returns the faults as short English lines, per assertion;
 *                 none means it holds, at every size, phones included (the cones only where a PC draws the
 *                 set). The planner's own word on the screen is ./stageTemplate.ts's.
 * Depends on:     @playwright/test (types)
 */
import type { Page } from '@playwright/test';

export interface D136Faults {
  // A light cone drawn behind the studio screen (document order in the set's SVG).
  readonly lights: string[];
  // A prize's name not shown in the prize row.
  readonly prizes: string[];
  // A rank shown for a player without one ("Rank 0").
  readonly rank: string[];
}

export function d136Faults(page: Page): Promise<D136Faults> {
  return page.evaluate(() => {
    const screen = document.querySelector('.sg-screen');
    const lights: string[] = [];
    if (screen !== null)
      document.querySelectorAll('.sg-beam').forEach((beam, i) => {
        // A beam after the screen in document order is drawn in front of it.
        if ((screen.compareDocumentPosition(beam) & Node.DOCUMENT_POSITION_FOLLOWING) === 0)
          lights.push(`cone ${String(i)} drawn behind the screen`);
      });
    const prizes: string[] = [];
    document.querySelectorAll<HTMLElement>('.plaque').forEach((li) => {
      const name = li.querySelector<HTMLElement>('.plaque-name');
      const text = li.querySelector<HTMLElement>('.plaque-text');
      if (name === null || text === null) return;
      const { width, height } = name.getBoundingClientRect();
      const label = name.textContent;
      // Shown: painted with a box, not the 1 px read-out-only clip, and whole in its plaque's text box.
      const clipped = width < 4 || height < 4 || name.scrollWidth > name.clientWidth + 1;
      const cut = name.getBoundingClientRect().right > text.getBoundingClientRect().right + 1;
      if (clipped || cut) prizes.push(`prize "${label}" not shown whole in its plaque`);
    });
    const rank = /\bRank 0\b/i.test(document.body.innerText) ? ['"Rank 0" is shown'] : [];
    return { lights, prizes, rank };
  });
}
