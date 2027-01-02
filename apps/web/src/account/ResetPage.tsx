/**
 * @file   apps/web/src/account/ResetPage.tsx
 * @brief  `/reset#token=…`: the page the forgotten-password mail links to (the token after the
 *         `#`, D63).
 *
 * Responsibility: one new password for the token in the address; the server takes the token
 *                 once, checks the rules and ends every session of the account. Afterwards the
 *                 page sends the user to the start page to sign in with the new password.
 * Depends on:     react, @sc/contracts, ../lib/*, ../screens/fields.js
 */
import { PASSWORD_LIMIT, type ResetRequest } from '@sc/contracts';
import { useState } from 'react';

import { post } from '../lib/base.js';
import { useRecordedScreen } from '../lib/gameRead.js';
import { linkToken, spendToken } from '../lib/linkToken.js';
import { Link } from '../lib/router.js';
import { useAction, ActionMessage } from '@seasonal/kit/react';
import { TextField } from '../screens/fields.js';

export function ResetPage() {
  const [token] = useState(linkToken);
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);
  const action = useAction();
  // The form as its mail link opens it, without a token in the address (a token is a secret, never recorded).
  useRecordedScreen(token === '' && !done ? 'reset' : null, {}, {}, []);
  const body: ResetRequest = { token, password };
  if (done) {
    return (
      <main className="page">
        <p className="sk-panel sk-panel--bare" role="status">
          Your new password is set. <Link to="/">Sign in</Link>
        </p>
      </main>
    );
  }
  return (
    <main className="page">
      <form
        className="sk-panel sk-panel--bare sign-in"
        aria-label="Choose a new password"
        onSubmit={(event) => {
          event.preventDefault();
          void action.run(async () => {
            await post('/auth/reset', body);
            // The token is spent: off the address, so a reload shows no dead form.
            spendToken();
            setDone(true);
          });
        }}
      >
        <h2>Choose a new password</h2>
        <TextField
          label="New password"
          tip="At least 12 characters"
          type="password"
          maxLength={PASSWORD_LIMIT}
          required
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
        />
        <button
          type="submit"
          className="sk-btn sk-btn--primary"
          disabled={action.busy || token === ''}
          title="Set the new password"
        >
          Set password
        </button>
        {action.error !== null && <ActionMessage tone="error">{action.error}</ActionMessage>}
      </form>
    </main>
  );
}
