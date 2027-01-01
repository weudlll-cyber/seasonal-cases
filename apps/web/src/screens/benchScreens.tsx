/**
 * @file   apps/web/src/screens/benchScreens.tsx
 * @brief  The screens the kit's screen bench can draw for Cases: one `ScreenMount` for each name the recorder reads (K308, K319).
 *
 * Responsibility: a recording in, the screen's React element out. A view's result is recorded without its secret and
 *                 assignment too (the stage draws neither). `stage` is the show's stage as a viewer sees it (a
 *                 window that directs is not recorded: it holds the direction, which a recording does not carry): the
 *                 show, the view as the audience may read it (`seen`), the viewer, the applause, whether the bar sits
 *                 inline and the shared call; the stage's sound is off and a direction goes nowhere. `result` is the
 *                 result page: the result without its secret and its assignment (no screen shows them; a recording holds
 *                 what a screen shows). What a recording holds is checked by the contracts' schemas, so a recording of
 *                 another shape shows one line saying why and never a half-drawn page. `start` is the start page (the
 *                 registration board and the lobby, or the card of a live show), `admin`, `matches`, `account`, `privacy`,
 *                 `chronicle`, `reset` and `confirm` are the other pages as their route draws them: the page itself, its reads
 *                 answered from the recording (../lib/recordedApi.ts), so the bench draws the live screen's own code.
 * Depends on:     react, @seasonal/kit/testing (types), @sc/contracts, ../account/*, ../lib/devSignIn.js, ../stage/Stage.js,
 *                 ./benchFrame.js, ./Admin.js, ./Chronicle.js, ./PrivacyPage.js, ./Result.js, ./StartPage.js
 */
import type { Recording, ScreenMount } from '@seasonal/kit/testing';
import {
  MeSchema,
  PersonalViewSchema,
  PublicShowViewSchema,
  ShowResultSchema,
  type Applause,
  type Me,
  type PublicShowView,
} from '@sc/contracts';
import type { ReactElement } from 'react';

import { AccountPage } from '../account/AccountPage.js';
import { ConfirmPage } from '../account/ConfirmPage.js';
import { Matches } from '../account/Matches.js';
import { ResetPage } from '../account/ResetPage.js';
import { devSignInOf } from '../lib/devSignIn.js';
import { Stage } from '../stage/Stage.js';
import { Admin } from './Admin.js';
import { frameOf } from './benchFrame.js';
import { Chronicle } from './Chronicle.js';
import { PrivacyPage } from './PrivacyPage.js';
import { ResultView } from './Result.js';
import { StartPage } from './StartPage.js';

const NOTHING = (): void => undefined;
const SEALED = ShowResultSchema.omit({ secret: true, assignment: true });

/** The applause count of a recording, or none. */
function applauseOf(value: unknown): Applause | null {
  if (typeof value !== 'object' || value === null) return null;
  const { showId, total, recent } = value as Partial<Record<keyof Applause, unknown>>;
  if (typeof showId !== 'string' || typeof total !== 'number' || typeof recent !== 'number') {
    return null;
  }
  return { showId, total, recent };
}

function meOf(value: unknown): Me | null {
  return value === null || value === undefined ? null : MeSchema.parse(value);
}

const callOf = (value: unknown): number | null => (typeof value === 'number' ? value : null);

/** A recorded view: its result, where it has one, gets back the secret and assignment the recording left out. */
function viewOf(value: unknown): PublicShowView {
  const view = value as { result?: object | null } | null;
  if (typeof view !== 'object' || view === null) return PublicShowViewSchema.parse(value);
  const { result } = view;
  if (typeof result !== 'object' || result === null) return PublicShowViewSchema.parse(value);
  return PublicShowViewSchema.parse({ ...view, result: { ...result, secret: '', assignment: [] } });
}

function stage(recording: Recording): ReactElement {
  const { props } = recording;
  return (
    <Stage
      show={viewOf(props['show'])}
      reveal={{ seen: viewOf(props['seen']), onRisen: NOTHING }}
      organiser={null}
      me={meOf(props['me'])}
      direct={() => Promise.resolve({ ok: true })}
      barInline={props['barInline'] === true}
      applause={applauseOf(props['applause'])}
      call={callOf(props['call'])}
      sound={{ on: false, toggle: NOTHING }}
    />
  );
}

function result(recording: Recording): ReactElement {
  const { props } = recording;
  return (
    <ResultView
      result={{ ...SEALED.parse(props['result']), secret: '', assignment: [] }}
      call={callOf(props['call'])}
    />
  );
}

/** The start page: the current show as the feed holds it, the viewer and the mode of the frame; the lobby's list is served. */
function start(recording: Recording): ReactElement {
  const { props } = recording;
  const { me, mode } = frameOf(recording);
  const personal = props['personal'];
  const show = props['show'];
  const showId = props['showId'];
  const feed = {
    show: show === null || show === undefined ? null : viewOf(show),
    organiser: null,
    personal:
      personal === null || personal === undefined ? null : PersonalViewSchema.parse(personal),
    applause: null,
    direct: () => Promise.resolve({ ok: true as const }),
  };
  return (
    <StartPage
      me={me}
      mode={mode}
      feed={feed}
      showId={typeof showId === 'string' ? showId : null}
      onSignIn={devSignInOf(NOTHING)}
      onEnter={NOTHING}
    />
  );
}

const done = (): Promise<void> => Promise.resolve();

/** The pages that read the server: the page as the frame's viewer sees it, each read answered from the recording. */
const admin = (r: Recording): ReactElement => (
  <Admin me={frameOf(r).me} onShowChanged={done} dev={r.props['dev'] === true} />
);
const matches = (r: Recording): ReactElement => <Matches me={frameOf(r).me} />;
const account = (r: Recording): ReactElement => (
  <AccountPage me={frameOf(r).me} website={r.props['website'] === true} onGone={done} />
);
const privacy = (r: Recording): ReactElement => (
  <PrivacyPage
    website={r.props['website'] === true}
    contact={typeof r.props['contact'] === 'string' ? r.props['contact'] : ''}
  />
);
const chronicle = (): ReactElement => <Chronicle />;
const reset = (): ReactElement => <ResetPage />;
const confirm = (): ReactElement => <ConfirmPage />;

export const BENCH_MOUNTS: Readonly<Record<string, ScreenMount<ReactElement>>> = {
  start,
  stage,
  result,
  admin,
  matches,
  account,
  privacy,
  chronicle,
  reset,
  confirm,
};
