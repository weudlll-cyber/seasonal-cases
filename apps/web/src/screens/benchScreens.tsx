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
 *                 another shape shows one line saying why and never a half-drawn page.
 * Depends on:     react, @seasonal/kit/testing (types), @sc/contracts, ./Result.js, ../stage/Stage.js
 */
import type { Recording, ScreenMount } from '@seasonal/kit/testing';
import {
  MeSchema,
  PublicShowViewSchema,
  ShowResultSchema,
  type Applause,
  type Me,
  type PublicShowView,
} from '@sc/contracts';
import type { ReactElement } from 'react';

import { Stage } from '../stage/Stage.js';
import { ResultView } from './Result.js';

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

export const BENCH_MOUNTS: Readonly<Record<string, ScreenMount<ReactElement>>> = { stage, result };
