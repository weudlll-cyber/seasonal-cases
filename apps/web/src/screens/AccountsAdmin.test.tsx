/**
 * @file   apps/web/src/screens/AccountsAdmin.test.tsx
 * @brief  Tests the admin's accounts block: a missing two-factor route (404, website mode) means
 *         "not asked" and the settings and accounts show; any other failure of the status call shows
 *         its sentence and not the accounts, so a network error cannot hide the set-up (audit
 *         webscreens-19).
 */
import { DEFAULT_SETTINGS } from '@sc/contracts';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { MIA } from '../testing/views.js';
import { AdminAccounts } from './AccountsAdmin.js';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const reply = (status: number, body: unknown): Promise<Response> =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));

/** The status call answers as given; the settings and the account list answer normally. */
function stubServer(status: () => Promise<Response>): void {
  vi.stubGlobal(
    'fetch',
    vi.fn((path: string) => {
      if (path.endsWith('/me/2fa')) return status();
      return reply(200, path.endsWith('/settings') ? DEFAULT_SETTINGS : []);
    }),
  );
}

describe('the admin accounts block and the two-factor status', () => {
  it('takes a 404 for "not asked" and shows the settings and the accounts', async () => {
    stubServer(() => reply(404, { error: 'not found' }));
    render(<AdminAccounts me={MIA} />);
    expect(await screen.findByRole('heading', { name: 'Accounts' })).toBeDefined();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows the failure and no accounts on any other answer or a missing server', async () => {
    stubServer(() => reply(500, {}));
    const { unmount } = render(<AdminAccounts me={MIA} />);
    expect((await screen.findByRole('alert')).textContent).toBe('the server answered 500Try again');
    expect(screen.queryByRole('heading', { name: 'Accounts' })).toBeNull();
    unmount();
    stubServer(() => Promise.reject(new TypeError('network down')));
    render(<AdminAccounts me={MIA} />);
    expect((await screen.findByRole('alert')).textContent).toBe(
      'the server did not answerTry again',
    );
    expect(screen.queryByRole('heading', { name: 'Accounts' })).toBeNull();
  });

  it('shows the failure of the account list, and the list when the read succeeds (D210)', async () => {
    const answer = (accounts: () => Promise<Response>) => {
      vi.stubGlobal(
        'fetch',
        vi.fn((path: string) => {
          if (path.endsWith('/me/2fa')) return reply(404, { error: 'not found' });
          return path.endsWith('/admin/accounts')
            ? accounts()
            : reply(200, path.endsWith('/settings') ? DEFAULT_SETTINGS : []);
        }),
      );
    };
    answer(() => reply(500, {}));
    const { unmount } = render(<AdminAccounts me={MIA} />);
    const alerts = await screen.findAllByRole('alert');
    expect(alerts.map((a) => a.textContent)).toEqual(['the server answered 500Try again']);
    unmount();
    answer(() => reply(200, [{ id: 'a1', name: 'Zed', kind: 'local', role: 'player', rank: 1 }]));
    render(<AdminAccounts me={MIA} />);
    expect(await screen.findByText('Zed')).toBeDefined();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
