/**
 * @file   apps/web/src/stage/Stage.tsx
 * @brief  The stage: every case in its row on the stage set (on a phone on its shelf), the prize plaques,
 *         the opening, the case at the front with the owner's badge, the ceremony after the end, and the
 *         direction bar for the direction holder only (CONCEPT §3.4, §7).
 *
 * Responsibility: a `main` with a hidden heading (axe: one landmark, one h1); render the show's view; the stage is the same for everyone (an owner's name under
 *                 a case only from its Owner step on, D103; the viewer's own case reads "Yours",
 *                 D104), and only the
 *                 direction holder gets the bar, "Begin" and clickable cases (once begun). The
 *                 screen scales down evenly where there is no room (the kit's `useFitScale`, the
 *                 cases' floors of `data-sk-game="cases"`, fitted again once the show font has
 *                 loaded: `afterFonts`) and keeps the dock's height free
 *                 (DECISIONS D7); the cases sit in a named area ("Cases"). On a phone the rows scroll
 *                 down with the screen and the front case with the owner's badge stands over them in
 *                 the part in sight (D126). On a phone the bar lives in the direction panel of the show's row above the stage
 *                 (`barInline`, ../shell/FocusBar.tsx, D110). An organiser or admin who does not
 *                 hold the direction gets the take-over line instead (./TakeOver.tsx, D111).
 *                 The applause count shows once someone claps, and the confetti grows with it.
 *                 The website's shared-call id (`call`) goes on to the ceremony (D101).
 * Depends on:     react, @seasonal/kit/react, @sc/contracts (types), @sc/ui, ./applause.js, ./CaseToken.js, ./CentreStage.js, ./Ceremony.js, ./DirectionBar.js,
 *                 ./Confetti.js, ./OwnerBadge.js, ./motion.js, ./Opening.js, ./ownerRule.js, ./Plaques.js,
 *                 ./flip.js, ./StageSet.js, ./StudioSet.js, ./travel.js, ./arenaStyle.js,
 *                 ./useArenaLayout.js
 */
import { useDockReserve, useFitScale } from '@seasonal/kit/react';
import type { Ack, Applause, Me, OrganiserView, PublicShowView } from '@sc/contracts';
import { useEffect, useRef, useState, type CSSProperties } from 'react';

import { useApplauseStep, type ApplauseStep } from './applause.js';
import { FocusBar } from '../shell/FocusBar.js';
import { CaseToken } from './CaseToken.js';
import { CentreStage } from './CentreStage.js';
import { Ceremony } from './Ceremony.js';
import { DirectionBar } from './DirectionBar.js';
import { holderView, takeOverOf, type Direct } from './holder.js';
import { Confetti } from './Confetti.js';
import { OwnerBadge } from './OwnerBadge.js';
import { useFlip } from './flip.js';
import { motionOf, motionVars } from './motion.js';
import { Opening } from './Opening.js';
import { ownerLabel } from './ownerRule.js';
import { Plaques } from './Plaques.js';
import { TakeOver, useLostDirection } from './TakeOver.js';
import { PhoneShelves, StageSet } from './StageSet.js';
import { StudioSet } from './StudioSet.js';
import { useReturn } from './travel.js';
import { arenaStyle } from './arenaStyle.js';
import { useArenaLayout } from './useArenaLayout.js';

export interface StageProps {
  readonly show: PublicShowView;
  readonly organiser: OrganiserView | null;
  readonly me: Me | null;
  readonly direct: Direct;
  // False on a phone, where the bar sits in the direction panel of the show's row.
  readonly barInline?: boolean;
  // The show's latest applause count (D39); the stage shows it and the confetti grows with it.
  readonly applause?: Applause | null;
  // The shared call's id in website mode while the call is live (the value the result page gets,
  // D101); the ceremony's end offers "Back to the call" with it. Null: no call.
  readonly call?: number | null;
  // The stage's sound; with it a live show gets its row of buttons above the stage (D110).
  readonly sound?: { readonly on: boolean; readonly toggle: () => void };
}

function ApplauseCount({ applause }: { applause: Applause | null }) {
  if (applause === null || applause.total === 0) return null;
  return (
    <p className="applause-count" data-sk-fit-fixed title="Applause in this show" role="status">
      Applause {applause.total}
    </p>
  );
}

// The glide's mark outlasts the cases' glide (the show's travel time) by this much.
const GLIDE_MARGIN_MS = 300;

// Selecting another case is possible until the case is open (CONCEPT §3.4).
const SELECTABLE = new Set(['idle', 'selected']);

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
  // One layer: on a PC it adds no box (./stageParts.css); on a phone it stands over the dimmed rows in
  // the part of the screen in sight (D126).
  return (
    <div className="front-layer">
      <CentreStage show={show} returning={returning} />
      <OwnerBadge show={show} />
    </div>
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

/**
 * True while the cases move between the idle plan and the plan beside the front case: only then do they
 * glide (./stage.css); a resize or a first plan puts them in place at once.
 */
function useGlide(held: boolean, travelMs: number): boolean {
  const [glide, setGlide] = useState(false);
  const last = useRef(held);
  if (last.current !== held) {
    last.current = held;
    setGlide(true);
  }
  useEffect(() => {
    if (!glide) return undefined;
    const timer = window.setTimeout(() => {
      setGlide(false);
    }, travelMs + GLIDE_MARGIN_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [glide, travelMs]);
  return glide;
}

/** Every case on the half circle of the arena, in its named scroll area; the holder's click selects one. */
function Arena(props: {
  show: PublicShowView;
  me: Me | null;
  returning: number | null;
  motion: ReturnType<typeof motionOf>;
  onSelect: ((caseNumber: number) => void) | undefined;
}) {
  const { show, me, returning, motion, onSelect } = props;
  // While a case is at the front or on its way back, the others stand clear of its box (D119).
  const held = show.live.selected !== null || returning !== null;
  const { scroller, layout } = useArenaLayout(show.caseCount, held);
  const glide = useGlide(held, motion.travelMs);
  useFlip(scroller, layout, held, motion);
  return (
    <div className="arena-scroll" role="region" aria-label="Cases" tabIndex={0} ref={scroller}>
      <ol className="arena" style={arenaStyle(layout)} data-glide={glide}>
        <StageSet shape={layout?.shape ?? null} />
        <PhoneShelves shelves={layout?.shelves ?? null} />
        {show.cases.map((c, i) => (
          <CaseToken
            key={c.number}
            showId={show.id}
            view={c}
            owner={ownerLabel(show, c, me)}
            spot={layout?.spots[i] ?? null}
            plate={layout?.plates[i] ?? null}
            ratio={layout?.ratio}
            away={c.number === show.live.selected || c.number === returning}
            back={layout !== null && i < layout.back}
            {...(onSelect === undefined ? {} : { onSelect })}
          />
        ))}
      </ol>
    </div>
  );
}

/** What stands under the stage: the holder's bar, or the take-over line for another organiser. */
function DirectionLine(props: StageProps & { lost: boolean }) {
  const { show, organiser, me, direct, barInline = true, lost } = props;
  const holder = holderView(show, organiser, me);
  if (holder !== null && me !== null) {
    return show.live.begun && barInline ? (
      <DirectionBar view={holder} me={me} direct={direct} />
    ) : null;
  }
  const taking = takeOverOf(show, organiser, me);
  if (taking === null) return null;
  return <TakeOver showId={show.id} holder={taking.name} lost={lost} direct={direct} />;
}

export function Stage(props: StageProps) {
  const { show, organiser, me, direct, applause = null, sound } = props;
  const reserve = useDockReserve();
  const cheer = useApplauseStep(applause);
  const { selected, step, begun } = show.live;
  const fitRef = useStageFit(show.caseCount, step);
  // The bar exists only while the show is live: after the end only "See the result" stays.
  const holding = holderView(show, organiser, me) !== null;
  const lost = useLostDirection(holding);
  const column = useRef<HTMLDivElement>(null);
  const { onSelect, begin } = holderActions(show, holding, direct);
  const motion = motionOf(show.presentation);
  const returning = useReturn(selected, motion.travelMs);
  const style = stageStyle(motion, reserve);
  const opening = show.state === 'live' && !begun;
  return (
    <div className="stage-column" ref={column}>
      {show.state === 'live' && sound !== undefined && (
        <FocusBar
          show={show}
          organiser={organiser}
          me={me}
          direct={direct}
          target={column}
          sound={sound}
        />
      )}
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
        <Plaques show={show} />
        <StateNote show={show} />
        <ApplauseCount applause={applause} />
        <div className="stage" data-sk-fit-fixed>
          <StudioSet />
          <div className="spotlight" aria-hidden="true" />
          <Arena show={show} me={me} returning={returning} motion={motion} onSelect={onSelect} />
          <Middle
            show={show}
            returning={returning}
            step={cheer}
            call={props.call}
            {...(begin === undefined ? {} : { begin })}
          />
        </div>
        <Confetti show={show} step={cheer} />
        <DirectionLine {...props} lost={lost} />
      </main>
    </div>
  );
}
