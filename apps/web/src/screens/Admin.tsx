/**
 * @file   apps/web/src/screens/Admin.tsx
 * @brief  The admin area: N, W, prize labels, the organiser's steps per show (CONCEPT §9), and
 *         for an admin the accounts' roles and ranks (D24).
 *
 * Responsibility: create, and per show: open registration, close, seal, start; the list of shows,
 *                 the setup starting from the settings' defaults; the settings and the accounts
 *                 (./AccountsAdmin.tsx). Every button calls the server, which checks the role and
 *                 the rules. The Quick Test (a live show with bots in one click, the caller
 *                 holding the direction) and "Fill with bots" exist in a development build only
 *                 (D34, D63): their parts are loaded on demand under Vite's DEV flag, so a
 *                 production bundle has neither their words nor their paths. A failed read of the
 *                 defaults or of the list of shows shows its sentence (`useApi`, D210). The page offers what it read to the
 *                 screen recorder (`admin`, ../lib/gameRead.ts) and the bench serves it back.
 * Depends on:     react, @sc/contracts, @sc/ui, ../lib/base.js, ../lib/router.js, ../lib/gameRead.js, ../lib/recordedApi.js,
 *                 @seasonal/kit/react, ../lib/useApi.js, ../shell/DevBoundary.js, ./AccountsAdmin.js,
 *                 ./QuickTestParts.js (lazy, development only), ./SetupForm.js
 */
import { canDirect, counted, type Me, type Settings, type ShowSummary } from '@sc/contracts';
import { formatTime } from '@sc/ui';
import { lazy, Suspense, useMemo } from 'react';

import { post } from '../lib/base.js';
import { useAction, ActionMessage, LoadState } from '@seasonal/kit/react';
import { namesOf, useRecordedScreen } from '../lib/gameRead.js';
import { useAnswers } from '../lib/recordedApi.js';
import { useApi } from '../lib/useApi.js';
import { DevBoundary } from '../shell/DevBoundary.js';
import { AdminAccounts } from './AccountsAdmin.js';
import type { Act } from './QuickTestParts.js';
import { SetupForm, type Setup } from './SetupForm.js';
import { showName } from './showName.js';

// The organiser's steps per show: path, label, tooltip.
const STEPS: readonly (readonly [string, string, string])[] = [
  ['open', 'Open registration', 'Players may pick cases from now on'],
  ['close', 'Close', 'Close registration: each case goes to its winning claimant'],
  ['seal', 'Seal', 'Draw the contents and publish the commitment'],
  ['start', 'Start show', 'Go live; you hold the direction'],
];

// "Fill with bots" follows "Open registration", in a development build only (DECISIONS D34, D63):
// the server refuses it anywhere else, and a production bundle does not contain it.
const BOTS: readonly (readonly [string, string, string])[] = import.meta.env.DEV
  ? [['bots', 'Fill with bots', 'A bot claims every case nobody claimed']]
  : [];

// The Quick Test's parts, loaded on demand in a development build only.
const QuickTest = import.meta.env.DEV
  ? lazy(() => import('./QuickTestParts.js').then((m) => ({ default: m.QuickTestControls })))
  : null;

interface ShowListProps {
  // null while the list is still asked for.
  readonly shows: ShowSummary[] | null;
  readonly busy: boolean;
  readonly act: Act;
  readonly dev: boolean;
}

function ShowList({ shows, busy, act, dev }: ShowListProps) {
  const steps = dev ? [...STEPS.slice(0, 1), ...BOTS, ...STEPS.slice(1)] : STEPS;
  return (
    <section className="sk-panel sk-panel--bare" aria-label="Shows">
      <h2>Shows</h2>
      {shows === null && <LoadState status="loading" />}
      {shows?.length === 0 && <LoadState status="empty">No show yet.</LoadState>}
      <ul className="admin-shows">
        {(shows ?? []).map((s) => (
          <li key={s.id} data-show={s.id}>
            {/* The show by name (D138); its id is the tooltip, the id is no text to read. */}
            <strong className="admin-show-name" title={s.id}>
              {showName(s)}
            </strong>
            <span>
              {s.state} · {counted(s.caseCount, 'case')} · {counted(s.winnerCount, 'winner')} ·{' '}
              <span data-sk-volatile>{formatTime(s.createdAt)}</span>
            </span>
            <span className="admin-steps">
              {steps.map(([path, label, tip]) => (
                <button
                  key={path}
                  type="button"
                  className="sk-btn"
                  title={tip}
                  disabled={busy}
                  onClick={() => {
                    act(() => post(`/shows/${s.id}/${path}`));
                  }}
                >
                  {label}
                </button>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// What the admin page reads, by path: the list of shows, the settings, and for an admin the accounts (./AccountsAdmin.tsx).
const ADMIN_READS = ['/shows', '/settings', '/me/2fa', '/admin/accounts'];

type Defaults = { cases: number; winners: number } | null;

/**
 * The settings' default N and W for an organiser or admin: undefined while asked, null when not
 * to be had (the form then starts from the catalogue's), with the failure's sentence when the
 * read failed.
 */
function useDefaults(me: Me | null): {
  defaults: Defaults | undefined;
  error: string | null;
  reload: () => void;
} {
  const may = me !== null && canDirect(me.role);
  const { data, error, reload } = useApi<Settings>(may ? '/settings' : null);
  const defaults = useMemo<Defaults | undefined>(
    () => (data === null ? undefined : { cases: data.defaultCases, winners: data.defaultWinners }),
    [data],
  );
  if (!may) return { defaults: null, error: null, reload };
  return error === null ? { defaults, error, reload } : { defaults: null, error, reload };
}

/** The recorder's view of the page (../lib/gameRead.ts), once both lists are read; the bench serves the reads back. */
function useRecordedAdmin(me: Me | null, dev: boolean, read: boolean): void {
  useRecordedScreen(
    read && me !== null && canDirect(me.role) ? 'admin' : null,
    { dev, answers: useAnswers(ADMIN_READS) },
    {},
    namesOf(me?.name),
  );
}

export interface AdminProps {
  readonly me: Me | null;
  // Asks the server for the show to follow at once, before any navigation.
  readonly onShowChanged: () => Promise<void>;
  // The Quick Test exists only in development.
  readonly dev: boolean;
}

/** The failed reads (each with its way to read again) and the refusal of the last action. */
function Problems(props: {
  readonly read: readonly (readonly [string | null, () => void])[];
  readonly done: string | null;
}) {
  return (
    <>
      {props.read.map(
        ([error, retry], at) =>
          error !== null && (
            // The two reads are fixed places, so the place is the key.
            <LoadState key={at} status="failed" onRetry={retry}>
              {error}
            </LoadState>
          ),
      )}
      {props.done !== null && <ActionMessage tone="error">{props.done}</ActionMessage>}
    </>
  );
}

export function Admin({ me, onShowChanged, dev }: AdminProps) {
  const { data: listed, error: listError, reload: refresh } = useApi<ShowSummary[]>('/shows');
  const { defaults, error: defaultsError, reload: reloadDefaults } = useDefaults(me);
  const action = useAction();
  useRecordedAdmin(me, dev, defaults !== undefined && listed !== null);
  const act: Act = (call, then) => {
    void action.run(async () => {
      await call();
      refresh();
      await onShowChanged();
      await then?.();
    });
  };
  if (me === null || !canDirect(me.role)) {
    return (
      <main className="page sk-panel">Sign in as an organiser or admin to use the admin area.</main>
    );
  }
  const quick =
    dev && QuickTest !== null
      ? (setup: Setup) => (
          <DevBoundary>
            <Suspense fallback={null}>
              <QuickTest busy={action.busy} setup={setup} act={act} />
            </Suspense>
          </DevBoundary>
        )
      : undefined;
  const create = (setup: Setup) => {
    act(() => post('/shows', setup));
  };
  return (
    <main className="page admin">
      <h1>Admin</h1>
      {/* The form waits for the defaults: arriving later, they would replace what was typed. */}
      {defaults === undefined ? (
        <div className="sk-panel sk-panel--bare">
          <LoadState status="loading" />
        </div>
      ) : (
        <SetupForm
          {...(defaults === null ? {} : { defaults })}
          busy={action.busy}
          {...(quick === undefined ? {} : { quick })}
          onCreate={create}
        />
      )}
      <Problems
        read={[
          [defaultsError, reloadDefaults],
          [listError, refresh],
        ]}
        done={action.error}
      />
      <ShowList shows={listed} busy={action.busy} act={act} dev={dev} />
      {me.role === 'admin' && <AdminAccounts me={me} />}
    </main>
  );
}
