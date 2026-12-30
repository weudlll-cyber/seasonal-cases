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
 *                 screen scales down evenly where there is no room and never grows (D145) (the kit's `useFitScale`, the
 *                 cases' floors of `data-sk-game="cases"`, fitted again once the show font has
 *                 loaded, which the kit always does) and takes the box the docked screen leaves it (D7, D138); the cases sit in a named area ("Cases"). On a phone the rows scroll
 *                 down with the screen and the front case with the owner's badge stands over them in
 *                 the part in sight (D126). On a phone the bar lives in the direction panel of the show's row above the stage
 *                 (`barInline`, ../shell/FocusBar.tsx, D110). An organiser or admin who does not
 *                 hold the direction gets the take-over line instead (./TakeOver.tsx, D111).
 *                 The applause count shows once someone claps, and the confetti grows with it.
 *                 From "Open" until the artifact has risen, what tells the outcome reads `reveal.seen`
 *                 (./reveal.ts), the owner's badge too; only the case itself reads the view as sent.
 *                 The recorder reads it while a viewer sees it (./recordStage.ts). The website's shared-call id (`call`) goes on to the ceremony (D101). The spotlight's
 *                 fade is marked as motion (./motionMark.ts).
 * Depends on:     react, @seasonal/kit/react, @sc/contracts (types), @sc/ui, ./applause.js, ./CaseToken.js, ./CentreStage.js, ./Ceremony.js, ./DirectionBar.js,
 *                 ./Confetti.js, ./OwnerBadge.js, ./motion.js, ./motionMark.js, ./Opening.js, ./ownerRule.js, ./Plaques.js,
 *                 ./flip.js, ./StageNotes.js, ./StageSet.js, ./StudioSet.js, ./travel.js, ./arenaStyle.js,
 *                 ./useStandingPlates.js, ./useAutoSteps.js, ./reveal.js (types), ./recordStage.js
 */
import { useFitScale } from '@seasonal/kit/react';
import type { Ack, Applause, Me, OrganiserView, PublicShowView } from '@sc/contracts';
import { useRef, useState } from 'react';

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
import { useMotionMark } from './motionMark.js';
import { Opening } from './Opening.js';
import { ownerLabel } from './ownerRule.js';
import { Plaques } from './Plaques.js';
import { useRecordedStage } from './recordStage.js';
import type { Reveal } from './reveal.js';
import { TakeOver, useLostDirection } from './TakeOver.js';
import { PhoneShelves, StageSet } from './StageSet.js';
import { ApplauseCount, StateNote } from './StageNotes.js';
import { StudioSet } from './StudioSet.js';
import { useReturn } from './travel.js';
import { arenaStyle } from './arenaStyle.js';
import { useArenaPlates } from './useStandingPlates.js';
import { useAutoSteps, type AutoSteps } from './useAutoSteps.js';

export interface StageProps {
  readonly show: PublicShowView;
  // The reveal signal over this show (./reveal.ts `useReveal`).
  readonly reveal: Reveal;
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

// The spotlight's fade (./stage.css, the kit's slow duration), for its motion mark.
const SPOTLIGHT_FADE_MS = 700;

/** The spotlight on the front case; the lights go down with it, its fade marked for the played match. */
function Spotlight({ on }: { on: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useMotionMark(ref, on ? 'spotlight' : null, SPOTLIGHT_FADE_MS);
  return <div className="spotlight" aria-hidden="true" ref={ref} />;
}

// Selecting another case is possible until the case is open (CONCEPT §3.4).
const SELECTABLE = new Set(['idle', 'selected']);

/** What stands in the middle of the stage: the opening, the front case, or the ceremony. */
function Middle(props: {
  show: PublicShowView;
  returning: number | null;
  step: ApplauseStep;
  call: number | null | undefined;
  begin?: () => Promise<Ack>;
  onShown: (shown: number) => void;
  seen: PublicShowView;
  onRisen: Reveal['onRisen'];
}) {
  const { show, returning, step, call, begin, onShown, seen, onRisen } = props;
  if (show.state === 'ended' && show.result !== null) {
    return (
      <Ceremony
        showId={show.id}
        result={show.result}
        confetti={show.presentation.confetti}
        applause={step}
        call={call}
        onShown={onShown}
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
      <CentreStage show={show} seen={seen} returning={returning} onRisen={onRisen} />
      <OwnerBadge show={seen} />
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

/**
 * The stage's evenly scaled fit (the kit's, with its design size); again once the show font has loaded.
 * It only shrinks (`grow: false`, D145): a player's stage, without the bar, stays no larger than the
 * organiser's.
 */
function useStageFit(caseCount: number, step: string) {
  return useFitScale<HTMLElement>(`${String(caseCount)}:${step}`, true, { grow: false });
}

/** Every case on the half circle of the arena, in its named scroll area; the holder's click selects one. */
function Arena(props: {
  show: PublicShowView;
  me: Me | null;
  returning: number | null;
  motion: ReturnType<typeof motionOf>;
  onSelect: ((caseNumber: number) => void) | undefined;
  // The direction holder's stage (./CaseToken.tsx `holder`): fixed while the show is held, `onSelect` is not.
  holder: boolean;
}) {
  const { show, me, returning, motion, onSelect, holder } = props;
  // While a case is at the front or on its way back, the others stand clear of its box (D119).
  const held = show.live.selected !== null || returning !== null;
  const { scroller, ref, layout, plates } = useArenaPlates(show.id, show.caseCount, held);
  // The glide is the browser's alone: nothing here draws again while the cases move (SC-N40).
  useFlip(scroller, layout?.spots ?? null, held, motion);
  return (
    <div
      className="arena-scroll"
      role="region"
      aria-label="Cases"
      tabIndex={0}
      ref={ref}
      data-plan={layout?.planned}
      data-fits={layout?.fits}
      data-limit={layout?.limit ?? undefined}
    >
      <ol className="arena" style={arenaStyle(layout)}>
        <StageSet shape={layout?.shape ?? null} />
        <PhoneShelves shelves={layout?.shelves ?? null} />
        {show.cases.map((c, i) => (
          <CaseToken
            key={c.number}
            showId={show.id}
            view={c}
            owner={ownerLabel(show, c, me)}
            spot={layout?.spots[i] ?? null}
            plate={plates[i] ?? null}
            ratio={layout?.ratio}
            away={c.number === show.live.selected || c.number === returning}
            back={layout !== null && i < layout.back}
            holder={holder}
            {...(onSelect === undefined ? {} : { onSelect })}
          />
        ))}
      </ol>
    </div>
  );
}

/** The stage set: the screen, the spotlight, the cases and what stands in the middle. */
function Floor(
  props: Parameters<typeof Arena>[0] &
    Omit<Parameters<typeof Middle>[0], 'show' | 'returning'> & { dimmed: boolean },
) {
  const { show, me, returning, motion, onSelect, holder, dimmed, ...middle } = props;
  return (
    <div className="stage" data-sk-fit-fixed>
      <StudioSet />
      <Spotlight on={dimmed} />
      <Arena
        show={show}
        me={me}
        returning={returning}
        motion={motion}
        onSelect={onSelect}
        holder={holder}
      />
      <Middle show={show} returning={returning} {...middle} />
    </div>
  );
}

/** What stands under the stage: the holder's bar, or the take-over line for another organiser. */
function DirectionLine(props: StageProps & { lost: boolean; auto: AutoSteps }) {
  const { show, organiser, me, direct, barInline = true, lost, auto } = props;
  const holder = holderView(show, organiser, me);
  if (holder !== null && me !== null) {
    return show.live.begun && barInline ? (
      <DirectionBar view={holder} me={me} direct={direct} auto={auto} />
    ) : null;
  }
  const taking = takeOverOf(show, organiser, me);
  if (taking === null) return null;
  return <TakeOver showId={show.id} holder={taking.name} lost={lost} direct={direct} />;
}

export function Stage(props: StageProps) {
  useRecordedStage(props);
  const { show, organiser, me, direct, applause = null, sound, reveal } = props;
  const seen = reveal.seen ?? show;
  const cheer = useApplauseStep(applause);
  const { selected, step, begun } = show.live;
  const fitRef = useStageFit(show.caseCount, step);
  // The bar exists only while the show is live: after the end only "See the result" stays.
  const holding = holderView(show, organiser, me) !== null;
  const lost = useLostDirection(holding);
  const auto = useAutoSteps(show, holding, direct);
  const column = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0); // winners the ceremony has shown: the plaques follow (D150)
  const { onSelect, begin } = holderActions(show, holding, direct);
  const motion = motionOf(show.presentation);
  const returning = useReturn(selected, motion.travelMs);
  const opening = show.state === 'live' && !begun;
  const dimmed = selected !== null || opening || show.state === 'ended';
  return (
    <div className="stage-column" ref={column}>
      {show.state === 'live' && sound !== undefined && (
        <FocusBar
          show={seen}
          organiser={organiser}
          me={me}
          direct={direct}
          auto={auto}
          target={column}
          sound={sound}
        />
      )}
      <main
        className="stage-screen"
        data-sk-game="cases"
        data-step={step}
        data-season={show.season ?? undefined}
        data-dimmed={dimmed}
        data-opening={opening}
        ref={fitRef}
        style={motionVars(motion)}
        aria-label="Stage"
      >
        <h1 className="sk-visually-hidden">Seasonal Cases: the stage</h1>
        <Plaques show={seen} shown={shown} />
        <StateNote show={show} />
        <ApplauseCount applause={applause} />
        <Floor
          {...{ show, seen, me, returning, motion, onSelect, dimmed, holder: holding }}
          onRisen={reveal.onRisen}
          step={cheer}
          call={props.call}
          onShown={setShown}
          {...(begin === undefined ? {} : { begin })}
        />
        <Confetti show={seen} step={cheer} />
        <DirectionLine {...props} lost={lost} auto={auto} />
      </main>
    </div>
  );
}
