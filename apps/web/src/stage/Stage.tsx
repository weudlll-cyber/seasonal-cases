/**
 * @file   apps/web/src/stage/Stage.tsx
 * @brief  The stage: every case in rows over the stage's height, the scoreboard, the opening, the case at the
 *         front with the lower third, the ceremony after the end, and the direction bar for the
 *         direction holder only (CONCEPT §3.4, §7).
 *
 * Responsibility: a `main` with a hidden heading (axe: one landmark, one h1); render the show's view; the stage is the same for everyone (an owner's name under
 *                 a case only from its Owner step on, D103; the viewer's own case reads "Yours",
 *                 D104), and only the
 *                 direction holder gets the bar, "Begin" and clickable cases (once begun). The
 *                 screen scales down evenly where there is no room (the kit's `useFitScale`, the
 *                 cases' floors of `data-sk-game="cases"`, fitted again once the show font has
 *                 loaded: `afterFonts`) and keeps the dock's height free
 *                 (DECISIONS D7); the cases sit in a named scroll area that takes what does not
 *                 fit. On a phone the bar lives in the game bar's direction panel (`barInline`).
 *                 The applause count shows once someone claps, and the confetti grows with it.
 *                 The website's shared-call id (`call`) goes on to the ceremony (D101).
 * Depends on:     react, @seasonal/kit/react, @sc/contracts (types), @sc/ui, ./applause.js, ./arc.js,
 *                 ./CaseToken.js, ./CentreStage.js, ./Ceremony.js, ./DirectionBar.js,
 *                 ./LowerThird.js, ./motion.js, ./Opening.js, ./ownerRule.js, ./Scoreboard.js,
 *                 ./travel.js, ./useArenaLayout.js
 */
import { useDockReserve, useFitScale } from '@seasonal/kit/react';
import type {
  Ack,
  Applause,
  ClientToServerEvents,
  Me,
  OrganiserView,
  PublicShowView,
} from '@sc/contracts';
import type { CSSProperties } from 'react';

import { useApplauseStep, type ApplauseStep } from './applause.js';
import { tokenSize } from './arc.js';
import { CaseToken } from './CaseToken.js';
import { CentreStage } from './CentreStage.js';
import { Ceremony } from './Ceremony.js';
import { DirectionBar } from './DirectionBar.js';
import { Confetti, LowerThird } from './LowerThird.js';
import { motionOf, motionVars } from './motion.js';
import { Opening } from './Opening.js';
import { ownerLabel } from './ownerRule.js';
import { Scoreboard } from './Scoreboard.js';
import { useReturn } from './travel.js';
import { useArenaLayout } from './useArenaLayout.js';

export type Direct = (event: keyof ClientToServerEvents, payload: object) => Promise<Ack>;

export interface StageProps {
  readonly show: PublicShowView;
  readonly organiser: OrganiserView | null;
  readonly me: Me | null;
  readonly direct: Direct;
  // False on a phone, where the bar sits in the game bar's direction panel.
  readonly barInline?: boolean;
  // The show's latest applause count (D39); the stage shows it and the confetti grows with it.
  readonly applause?: Applause | null;
  // The shared call's id in website mode while the call is live (the value the result page gets,
  // D101); the ceremony's end offers "Back to the call" with it. Null: no call.
  readonly call?: number | null;
}

function ApplauseCount({ applause }: { applause: Applause | null }) {
  if (applause === null || applause.total === 0) return null;
  return (
    <p className="applause-count" data-sk-fit-fixed title="Applause in this show" role="status">
      Applause {applause.total}
    </p>
  );
}

// Selecting another case is possible until the case is open (CONCEPT §3.4).
const SELECTABLE = new Set(['idle', 'selected']);

/** The direction holder's view while the show is live; null for everyone else. */
export function holderView(show: PublicShowView, organiser: OrganiserView | null, me: Me | null) {
  return show.state === 'live' && me !== null && organiser?.holder?.id === me.id ? organiser : null;
}

function StateNote({ show }: { show: PublicShowView }) {
  if (show.state !== 'sealed' && show.state !== 'registration' && show.state !== 'setup') {
    return null;
  }
  const text =
    show.state === 'sealed'
      ? 'The cases are sealed. The show starts soon.'
      : 'Registration: pick your case on the start page.';
  return (
    <p className="stage-note" data-sk-fit-fixed>
      {text}
    </p>
  );
}

/** What stands in the middle of the stage: the opening, the front case, or the ceremony. */
function Middle(props: {
  show: PublicShowView;
  returning: number | null;
  step: ApplauseStep;
  call: number | null | undefined;
  begin?: () => Promise<Ack>;
}) {
  const { show, returning, step, call, begin } = props;
  if (show.state === 'ended' && show.result !== null) {
    return (
      <Ceremony
        showId={show.id}
        result={show.result}
        confetti={show.presentation.confetti}
        applause={step}
        call={call}
      />
    );
  }
  if (show.state === 'live' && !show.live.begun) {
    return <Opening show={show} {...(begin === undefined ? {} : { onBegin: begin })} />;
  }
  return (
    <>
      <CentreStage show={show} returning={returning} />
      <LowerThird show={show} />
    </>
  );
}

/** The holder's two ways onto the stage: a click on a case (once begun) and Begin. */
function holderActions(show: PublicShowView, isHolder: boolean, direct: Direct) {
  if (!isHolder) return { onSelect: undefined, begin: undefined };
  const begin = () => direct('direction:begin', { showId: show.id });
  if (!show.live.begun || !SELECTABLE.has(show.live.step)) return { onSelect: undefined, begin };
  const onSelect = (caseNumber: number) => {
    void direct('direction:select', { showId: show.id, caseNumber });
  };
  return { onSelect, begin };
}

/** The stage's CSS variables: the motion's timings and the dock's height. */
function stageStyle(motion: ReturnType<typeof motionOf>, reserve: number): CSSProperties {
  return { ...motionVars(motion), '--dock-reserve': `${String(reserve)}px` } as CSSProperties;
}

/** The stage's evenly scaled fit; again once the show font has loaded (it changes the widths). */
function useStageFit(caseCount: number, step: string) {
  return useFitScale<HTMLElement>('cases', `${String(caseCount)}:${step}`, true, {
    afterFonts: true,
  });
}

/** Every case in its row of the arena, in its named scroll area; the holder's click selects one. */
function Arena(props: {
  show: PublicShowView;
  me: Me | null;
  returning: number | null;
  onSelect: ((caseNumber: number) => void) | undefined;
}) {
  const { show, me, returning, onSelect } = props;
  const { scroller, layout } = useArenaLayout(show.caseCount);
  const arenaStyle = {
    '--token': `${String(tokenSize(show.caseCount))}px`,
    ...(layout === null ? {} : { '--arena-min': `${String(layout.height)}px` }),
  } as CSSProperties;
  return (
    <div className="arena-scroll" role="region" aria-label="Cases" tabIndex={0} ref={scroller}>
      <ol className="arena" style={arenaStyle}>
        {show.cases.map((c, i) => (
          <CaseToken
            key={c.number}
            view={c}
            owner={ownerLabel(show, c, me)}
            spot={layout?.spots[i] ?? null}
            away={c.number === show.live.selected || c.number === returning}
            {...(onSelect === undefined ? {} : { onSelect })}
          />
        ))}
      </ol>
    </div>
  );
}

export function Stage(props: StageProps) {
  const { show, organiser, me, direct, barInline = true, applause = null } = props;
  const reserve = useDockReserve();
  const cheer = useApplauseStep(applause);
  const { selected, step, begun } = show.live;
  const fitRef = useStageFit(show.caseCount, step);
  // The bar exists only while the show is live: after the end only "See the result" stays.
  const holder = holderView(show, organiser, me);
  const { onSelect, begin } = holderActions(show, holder !== null, direct);
  const motion = motionOf(show.presentation);
  const returning = useReturn(selected, motion.travelMs);
  const style = stageStyle(motion, reserve);
  const opening = show.state === 'live' && !begun;
  return (
    <main
      className="stage-screen"
      data-sk-game="cases"
      data-step={step}
      data-season={show.season ?? undefined}
      data-dimmed={selected !== null || opening || show.state === 'ended'}
      data-opening={opening}
      ref={fitRef}
      style={style}
      aria-label="Stage"
    >
      <h1 className="sk-visually-hidden">Seasonal Cases: the stage</h1>
      <Scoreboard show={show} />
      <StateNote show={show} />
      <ApplauseCount applause={applause} />
      <div className="stage" data-sk-fit-fixed>
        <div className="spotlight" aria-hidden="true" />
        <Arena show={show} me={me} returning={returning} onSelect={onSelect} />
        <Middle
          show={show}
          returning={returning}
          step={cheer}
          call={props.call}
          {...(begin === undefined ? {} : { begin })}
        />
      </div>
      <Confetti show={show} step={cheer} />
      {holder !== null && me !== null && begun && barInline && (
        <DirectionBar view={holder} me={me} direct={direct} />
      )}
    </main>
  );
}
