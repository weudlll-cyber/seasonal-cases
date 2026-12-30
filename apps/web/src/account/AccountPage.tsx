/**
 * @file   apps/web/src/account/AccountPage.tsx
 * @brief  `/account`: the signed-in player's own data, downloaded or deleted (DECISIONS D61).
 *
 * Responsibility: show the profile, offer "Download my data" (a JSON file the server builds from the
 *                 account's own records) and "Delete my account": the password, and a current code
 *                 when the account has a second factor, then a last confirmation. After the
 *                 deletion the shows keep "deleted player" and the page signs the browser out.
 *                 A website member's account belongs to the website: the page says so and links to
 *                 the privacy page; it offers no button the server would refuse. The server checks
 *                 everything again; a refusal (wrong password, the last admin) is shown as the
 *                 sentence it comes with.
 * Depends on:     react, @sc/contracts, ../lib/base.js, ../lib/roleText.js, ../lib/router.js,
 *                 ../lib/useAction.js, ../screens/fields.js, ./account.css
 */
import { PASSWORD_LIMIT, type DeleteAccountRequest, type Me } from '@sc/contracts';
import { useState } from 'react';

import { api, LONG_CALL_MS, post } from '../lib/base.js';
import { roleText } from '../lib/roleText.js';
import { Link } from '../lib/router.js';
import { useAction } from '../lib/useAction.js';
import { TextField } from '../screens/fields.js';
import './account.css';

interface AccountPageProps {
  readonly me: Me | null;
  readonly website: boolean;
  // Called once the account is gone: the browser forgets the session.
  readonly onGone: () => Promise<void>;
}

/**
 * Whether the second factor's code is asked: the server says so for this account. Asked before the form opens, so
 * the form stands with its final fields and never grows when the answer comes (it did, by a field, in some runs).
 */
async function asksSecondFactor(): Promise<boolean> {
  try {
    return (await api<{ enabled: boolean }>('/me/2fa')).enabled;
  } catch {
    return false;
  }
}

interface FieldsProps {
  readonly second: boolean;
  readonly password: string;
  readonly code: string;
  readonly onPassword: (value: string) => void;
  readonly onCode: (value: string) => void;
}

function DeleteFields({ second, password, code, onPassword, onCode }: FieldsProps) {
  return (
    <>
      <TextField
        label="Password"
        tip="The password of this account"
        type="password"
        autoComplete="current-password"
        required
        maxLength={PASSWORD_LIMIT}
        value={password}
        onChange={onPassword}
      />
      {second && (
        <TextField
          label="Code of your second factor"
          tip="A current code of your authenticator, or a recovery code"
          autoComplete="one-time-code"
          required
          maxLength={32}
          value={code}
          onChange={onCode}
        />
      )}
    </>
  );
}

function DeleteActions({ busy, onCancel }: { busy: boolean; onCancel: () => void }) {
  return (
    <div className="account-actions">
      <button type="submit" className="sk-btn sk-btn--danger" disabled={busy}>
        Delete my account for good
      </button>
      <button type="button" className="sk-btn" onClick={onCancel}>
        Keep my account
      </button>
    </div>
  );
}

function DeleteForm({ onGone }: { onGone: () => Promise<void> }) {
  // `second` is null until the form is asked for; the form opens only with the answer in hand.
  const [second, setSecond] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const action = useAction();
  if (second === null) {
    return (
      <button
        type="button"
        className="sk-btn sk-btn--danger"
        disabled={action.busy}
        onClick={() => {
          action.run(async () => {
            setSecond(await asksSecondFactor());
          });
        }}
      >
        Delete my account
      </button>
    );
  }
  const body: DeleteAccountRequest = { password, ...(second ? { code: code.trim() } : {}) };
  return (
    <form
      aria-label="Delete my account"
      className="account-delete"
      onSubmit={(event) => {
        event.preventDefault();
        action.run(async () => {
          await post('/me/delete', body);
          await onGone();
        });
      }}
    >
      <p>
        This removes your name, e-mail, password and sign-ins for good. Past shows keep your case,
        shown as &quot;deleted player&quot;. It cannot be undone.
      </p>
      <DeleteFields
        second={second}
        password={password}
        code={code}
        onPassword={setPassword}
        onCode={setCode}
      />
      <DeleteActions
        busy={action.busy}
        onCancel={() => {
          setSecond(null);
        }}
      />
      {action.error !== null && <p role="alert">{action.error}</p>}
    </form>
  );
}

/** Saves the data file: fetched here, so a refusal is a sentence on the page, never the server's raw JSON (D138). */
function DownloadData() {
  const action = useAction();
  const save = async (): Promise<void> => {
    // The export collects every row of the account: it may take longer than the kit's 10 s.
    const data = await api<unknown>('/me/export', { timeoutMs: LONG_CALL_MS });
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'seasonal-cases-my-data.json';
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <>
      <button
        type="button"
        className="sk-btn"
        disabled={action.busy}
        onClick={() => {
          action.run(save);
        }}
      >
        Download my data
      </button>
      {action.error !== null && <p role="alert">{action.error}</p>}
    </>
  );
}

export function AccountPage({ me, website, onGone }: AccountPageProps) {
  if (me === null) return <main className="page sk-panel">Sign in to see your account.</main>;
  return (
    <main className="page">
      <section className="sk-panel" aria-label="My account">
        <h1>My account</h1>
        <p>
          {me.name} ({roleText(me)})
        </p>
        {website ? (
          <p>
            Your account belongs to the website: delete or download your data there. Past shows show
            &quot;deleted player&quot; once it is gone. <Link to="/privacy">Privacy</Link>
          </p>
        ) : (
          <>
            <div className="account-actions">
              <DownloadData />
              <DeleteForm onGone={onGone} />
            </div>
            <p>
              <Link to="/privacy" className="tap">
                What is stored, and why
              </Link>
            </p>
          </>
        )}
      </section>
    </main>
  );
}
