/**
 * @file   e2e/stageSteps.ts
 * @brief  The organiser's steps on a case, shared by the specs that read the stage after them.
 *
 * Responsibility: `revealCase` selects a case on the stage and takes it through the direction's steps: "Open" (the
 *                 meaning shows), "Owner" (the owner tag shows) and "Back to stage" (the stage is idle again),
 *                 each step waited for on what the page says (`data-step`, the meaning, the owner badge). `to`
 *                 names the last step ("open", "owner", "stage"; default "stage"); `lid` waits out the lid's
 *                 opening after "Open" (`LID_WAIT_MS`) for a spec that reads the lid's picture.
 * Depends on:     @playwright/test, ./helpers.ts
 */
import { expect, type Page } from '@playwright/test';

import { direct, LID_WAIT_MS } from './helpers.js';

const press = (page: Page, name: string): Promise<void> =>
  direct(page, (bar) => bar.getByRole('button', { name }).click());

export async function revealCase(
  page: Page,
  n: number,
  { to = 'stage', lid = false }: { to?: 'open' | 'owner' | 'stage'; lid?: boolean } = {},
): Promise<void> {
  const stage = page.locator('.stage-screen');
  await page.locator(`.case-token[data-case="${String(n)}"] .case-body`).click();
  await expect(stage).toHaveAttribute('data-step', 'selected');
  await press(page, 'Open');
  if (lid) await page.waitForTimeout(LID_WAIT_MS);
  await expect(page.locator('.centre .centre-meaning')).toBeVisible();
  if (to === 'open') return;
  await press(page, 'Owner');
  await expect(page.locator('.owner-badge')).toBeVisible();
  if (to === 'owner') return;
  await press(page, 'Back to stage');
  await expect(stage).toHaveAttribute('data-step', 'idle');
}
