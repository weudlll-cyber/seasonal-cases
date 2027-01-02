/**
 * @file   e2e/axeStrip.ts
 * @brief  An axe builder that reads a control the held chat strip half covers as a user can: scrolled clear of it.
 *
 * Responsibility: the kit holds the chat strip over the window's foot on every page but the stage (`otherPage`), so axe
 *                 reads a control under it at this scroll position as a `target-size` finding. `AxeWithStrip` drops such
 *                 a finding only when it is gone once that control is scrolled clear of the strip and read again (the
 *                 control can be reached by scrolling: ./stripClear.spec.ts proves it for every control of every
 *                 scrolling page); every other finding stands, and the page is scrolled back where it was.
 * Depends on:     @axe-core/playwright, @playwright/test
 */
import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';

type Result = Awaited<ReturnType<AxeBuilder['analyze']>>;

/** Whether `target-size` is satisfied by this control once it is scrolled to the window's middle, clear of the strip. */
export async function clearOfStrip(page: Page, selector: string): Promise<boolean> {
  const control = page.locator(selector).first();
  if ((await control.count()) === 0) return false;
  const before = await page.evaluate(() => window.scrollY);
  await control.evaluate((el) => {
    el.scrollIntoView({ block: 'center' });
  });
  const again = await new AxeBuilder({ page })
    .include(selector)
    .withRules(['target-size'])
    .analyze();
  await page.evaluate((y) => {
    window.scrollTo(0, y);
  }, before);
  return again.violations.length === 0;
}

/** AxeBuilder whose `analyze` leaves out the `target-size` nodes that are clear of the strip when scrolled to. */
export class AxeWithStrip extends AxeBuilder {
  private readonly at: Page;

  public constructor(options: { page: Page }) {
    super(options);
    this.at = options.page;
  }

  public override async analyze(): Promise<Result> {
    const result = await super.analyze();
    for (const v of result.violations) {
      if (v.id !== 'target-size') continue;
      const kept: typeof v.nodes = [];
      for (const node of v.nodes) {
        const [selector] = node.target;
        const single = node.target.length === 1 && typeof selector === 'string';
        if (!single || !(await clearOfStrip(this.at, selector))) kept.push(node);
      }
      v.nodes = kept;
    }
    result.violations = result.violations.filter((v) => v.nodes.length > 0);
    return result;
  }
}
