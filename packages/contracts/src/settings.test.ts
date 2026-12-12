/**
 * @file   packages/contracts/src/settings.test.ts
 * @brief  Tests that the settings schema ignores the retired stage look (SC-N32, D122): old stored settings
 *         and shows that still carry `presentation.stageLook` parse, and the key is gone from the result.
 */
import { describe, expect, it } from 'vitest';

import { DEFAULT_SETTINGS, SettingsSchema } from './settings.js';

describe('the retired stage look', () => {
  it('is dropped when old stored settings are read', () => {
    const old = {
      ...DEFAULT_SETTINGS,
      presentation: { ...DEFAULT_SETTINGS.presentation, stageLook: 'desk' },
    };
    const parsed = SettingsSchema.parse(old);
    expect(parsed.presentation).toEqual(DEFAULT_SETTINGS.presentation);
    expect('stageLook' in parsed.presentation).toBe(false);
  });
});
