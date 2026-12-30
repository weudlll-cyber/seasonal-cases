/**
 * @file   apps/web/src/stage/recordStage.ts
 * @brief  Offers the stage to the played match's screen recorder (kit K308, K319).
 *
 * Responsibility: while the stage is shown to a viewer, the recorder can read it: the show, the view as the audience may
 *                 read it, the viewer, the applause, where the bar sits and the shared call, and the real names on it. A
 *                 window that directs (an organiser view) is not offered: it holds the direction, which a recording does not
 *                 carry (../screens/benchScreens.tsx).
 * Depends on:     ../lib/gameRead.js, ./stageProps.js (type)
 */
import type { PublicShowView } from '@sc/contracts';

import { namesOf, useRecordedScreen } from '../lib/gameRead.js';
import type { StageProps } from './stageProps.js';

/** The view without its result's secret and assignment: no stage draws them, and a recording holds what a screen shows. */
function sealed(view: PublicShowView): unknown {
  if (view.result === null) return view;
  return { ...view, result: { ...view.result, secret: undefined, assignment: undefined } };
}

export function useRecordedStage(props: StageProps): void {
  const { show, reveal, organiser, me, applause, barInline, call } = props;
  const names = namesOf(
    me?.name,
    ...show.players.map((p) => p.name),
    ...show.cases.map((c) => c.ownerName),
    ...(show.result?.winners.map((w) => w.ownerName) ?? []),
  );
  useRecordedScreen(
    organiser === null ? 'stage' : null,
    { show: sealed(show), seen: sealed(reveal.seen ?? show), me, applause, barInline, call },
    {},
    names,
  );
}
