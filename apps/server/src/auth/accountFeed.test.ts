/**
 * @file   apps/server/src/auth/accountFeed.test.ts
 * @brief  Tests how the account feed's page is read: only well-formed changes are taken. The feed's
 *         effect on sessions and accounts is tested with the website sign-in (../websiteRoutes.test.ts).
 */
import { describe, expect, it } from 'vitest';

import { parsePage } from './accountFeed.js';

describe('the account feed page', () => {
  it('reads only well-formed changes', () => {
    expect(
      parsePage({
        changes: [
          { id: 4, kind: 'locked' },
          { id: 'x', kind: 'locked' },
          { id: 5, kind: 'boom' },
        ],
        next: '9',
      }),
    ).toEqual({
      changes: [{ id: 4, kind: 'locked' }],
      next: '9',
    });
    expect(parsePage({ changes: 'no' })).toBeNull();
  });
});
