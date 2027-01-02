/**
 * @file   apps/web/src/account/ConfirmPage.tsx
 * @brief  `/confirm#token=…`: the page the registration mail links to (DECISIONS D42; the
 *         token after the `#`, D63).
 *
 * Responsibility: one button makes the account from the token in the address; the server takes
 *                 the token once. A press, not the page's load, so a mail program that opens
 *                 links to look at them makes nothing. Afterwards the page names the account and
 *                 sends the user to the start page to sign in with the password they chose; a
 *                 used or expired link, or a name taken in the meantime, shows the server's
 *                 sentence.
 * Depends on:     react, @sc/contracts, ../lib/*
 */
import type { ConfirmRequest, ConfirmResult } from '@sc/contracts';
import { useState } from 'react';

import { post } from '../lib/base.js';
import { useRecordedScreen } from '../lib/gameRead.js';
import { linkToken, spendToken } from '../lib/linkToken.js';
import { Link } from '../lib/router.js';
import { ActionButton } from '@seasonal/kit/react';

export function ConfirmPage() {
  const [token] = useState(linkToken);
  const [made, setMade] = useState<string | null>(null);
  // The page as its mail link opens it (the token is not recorded: a secret); the bench draws this form's first state.
  useRecordedScreen(token === '' && made === null ? 'confirm' : null, {}, {}, []);
  const body: ConfirmRequest = { token };
  if (made !== null) {
    return (
      <main className="page">
        <p className="sk-panel sk-panel--bare" role="status">
          Your account {made} is ready. <Link to="/">Sign in</Link> with your name or e-mail and
          your password.
        </p>
      </main>
    );
  }
  return (
    <main className="page">
      <section className="sk-panel sk-panel--bare sign-in" aria-label="Confirm your account">
        <h2>Confirm your account</h2>
        <p>One press makes the account you registered.</p>
        <ActionButton
          tone="primary"
          disabled={token === ''}
          action={async () => {
            const result = await post<ConfirmResult>('/auth/confirm', body);
            // The token is spent: off the address, so a reload shows no dead button.
            spendToken();
            setMade(result.name);
          }}
        >
          Confirm
        </ActionButton>
      </section>
    </main>
  );
}
