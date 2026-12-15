/**
 * @file   apps/web/src/stage/CentreStage.tsx
 * @brief  The case at the front, through the steps (CONCEPT §3.4, v1.1), with its travel.
 *
 * Responsibility: show what the current step reveals and nothing more: after the click the
 *                 closed case (./CasePicture.tsx) travels from its place to the front
 *                 (./travel.ts) while the lights go down; at "Open" the latches flip, the lid
 *                 swings open towards the viewer, the artifact rises out of the case in its
 *                 season colour, in the phases of ./motion.ts, and once it has risen its name and
 *                 meaning appear under the case ("Prize 1 · Gold", "Prize 1" without a label, or
 *                 "No prize"): the reveal signal of ./reveal.ts, given here; at "Owner" it
 *                 stays while the lower third names the owner; after "Back to stage" it travels
 *                 home with its lid open (D49). The artifact rises straight up from the case's
 *                 centre (D50). A visually hidden polite live region says the artifact's name and
 *                 meaning at once at "Open", independent of the picture's timing (D52). The
 *                 artifact is drawn only once the view carries it (CONCEPT §8). Everything comes
 *                 from the view.
 * Depends on:     react, @sc/contracts (types), ./ArtifactEmblem.js, ./CasePicture.js,
 *                 ./motion.js, ./motionMark.js, ./reveal.js, ./travel.js, ./variety.js
 */
import { prizeTitle, type CaseView, type PublicShowView } from '@sc/contracts';
import { Fragment, useCallback, useRef, type CSSProperties, type RefObject } from 'react';

import { ArtifactEmblem } from './ArtifactEmblem.js';
import { CasePicture } from './CasePicture.js';
import { motionOf, phaseVars } from './motion.js';
import { useMotionMark } from './motionMark.js';
import { useRisen, type Reveal } from './reveal.js';
import { useArrival, useHomeward, type FlightPlan } from './travel.js';
import { factorOf, flightOf, modelOf, openingOf } from './variety.js';

/** What a screen reader hears at "Open": the case, the artifact's name and its meaning. */
function openedText(show: PublicShowView, view: CaseView): string {
  if (view.artifact === null) return '';
  return `Case ${String(view.number)}: ${view.artifact.name}, ${meaningText(show, view)}`;
}

/** The meaning shown with an opened artifact. */
function meaningText(show: PublicShowView, view: CaseView): string {
  const slot = show.prizeSlots.find((s) => s.slot === view.artifact?.prizeSlot);
  return slot === undefined ? 'No prize' : prizeTitle(slot);
}

interface FrontCaseProps {
  readonly show: PublicShowView;
  readonly view: CaseView;
  // 'front': selected or open now; 'home': on its way back after "Back to stage".
  readonly phase: 'front' | 'home';
  // Whether the audience may read what is inside (./reveal.ts).
  readonly revealed: boolean;
  readonly onRisen: Reveal['onRisen'];
}

/**
 * How this case flies and opens: its flight and its length (the show's `travelMs` times the case's
 * factor, D116), the opening's way and its phases stretched by the case's factor.
 */
function varietyOf(show: PublicShowView, number: number, phase: FrontCaseProps['phase']) {
  const motion = motionOf(show.presentation);
  const leg = phase === 'front' ? 'to' : 'home';
  const plan: FlightPlan = {
    flight: flightOf(show.id, number, leg),
    ms: motion.travelMs * factorOf(show.id, number, `travel-${leg}`),
  };
  const opening = openingOf(show.id, number);
  const openMs = motion.openMs * factorOf(show.id, number, 'open');
  const style = phaseVars(openMs) as CSSProperties;
  return { plan, opening, style, openMs };
}

// The name and the meaning fading in (./front.css, the kit's base duration), for their motion mark.
const MEANING_FADE_MS = 320;

/** The front case's motion for the played match: the opening, then its name and meaning. */
function useOpeningMarks(
  ref: RefObject<HTMLDivElement | null>,
  opening: boolean,
  revealed: boolean,
  openMs: number,
): void {
  const part = revealed ? 'meaning' : 'opening';
  useMotionMark(ref, opening ? part : null, revealed ? MEANING_FADE_MS : openMs);
}

/**
 * The label and the meaning under the case (D125), seen at the front only: home, the case flies alone. They
 * keep their room on the way home and until the reveal (hidden and empty, ./front.css), so the case stands
 * where the plan puts its foot and does not drop into their room (SC-N42: at "selected" its number reached
 * the stage's clipped bottom). The two keys make the lines new nodes at the reveal, so their fade
 * (./front.css) starts then: a reused held line had played it hidden.
 */
function CaseLines({
  show,
  view,
  shown,
}: {
  show: PublicShowView;
  view: CaseView;
  shown: boolean;
}) {
  const { artifact } = view;
  if (artifact === null || !shown) {
    return (
      <Fragment key="held">
        <p className="rise-label is-held" aria-hidden="true">
          {'\u00a0'}
        </p>
        <p className="centre-meaning is-held" aria-hidden="true">
          {'\u00a0'}
        </p>
      </Fragment>
    );
  }
  return (
    <Fragment key="revealed">
      <p className="rise-label" aria-hidden="true">
        {artifact.name}
      </p>
      <p className={`centre-meaning${artifact.prizeSlot === null ? ' is-blank' : ''}`}>
        {meaningText(show, view)}
      </p>
    </Fragment>
  );
}

function FrontCase({ show, view, phase, revealed, onRisen }: FrontCaseProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { plan, opening, style, openMs } = varietyOf(show, view.number, phase);
  useArrival(ref, view.number, phase === 'front', plan);
  useHomeward(ref, view.number, phase === 'home', plan);
  const { artifact } = view;
  // At the front the opening plays once the view carries the artifact; home, it stays open.
  const state = artifact === null ? 'closed' : phase === 'front' ? 'opening' : 'open';
  // The lid and the artifact's rise, on a mark of their own: the flight marks the case (./travel.ts).
  const whole = useRef<HTMLDivElement>(null);
  useOpeningMarks(whole, state === 'opening', revealed, openMs);
  const risen = useCallback(() => {
    onRisen(show.id, view.number);
  }, [onRisen, show.id, view.number]);
  useRisen(whole, state === 'opening', risen);
  return (
    <div className={`centre open-${opening}`} data-phase={phase} style={style} ref={whole}>
      {/* Heard at once at "Open", whatever the picture's timing (D52). Mounted with the case
          at "selected", empty until the view carries the artifact, so the change is announced;
          a live region without the role "status", which stays the lower third's. */}
      <p className="sk-visually-hidden" aria-live="polite">
        {phase === 'front' ? openedText(show, view) : ''}
      </p>
      <div
        ref={ref}
        className={`centre-case${artifact !== null ? ' is-open' : ''}`}
        data-case={view.number}
      >
        <CasePicture state={state} model={modelOf(show.id, view.number)} number={view.number} risen>
          {artifact !== null ? (
            <span className="rise">
              <ArtifactEmblem artifact={artifact} size="large" nameHidden />
            </span>
          ) : undefined}
        </CasePicture>
      </div>
      <CaseLines show={show} view={view} shown={revealed} />
    </div>
  );
}

export function CentreStage({
  show,
  seen,
  returning,
  onRisen,
}: {
  show: PublicShowView;
  seen: PublicShowView;
  returning: number | null;
  onRisen: Reveal['onRisen'];
}) {
  const revealed = (number: number) => seen.cases.some((c) => c.number === number && c.opened);
  const front = show.cases.find((c) => c.number === show.live.selected);
  if (front !== undefined)
    return (
      <FrontCase
        key={front.number}
        show={show}
        view={front}
        phase="front"
        revealed={revealed(front.number)}
        onRisen={onRisen}
      />
    );
  const home = show.cases.find((c) => c.number === returning);
  if (home !== undefined)
    return (
      <FrontCase
        key={home.number}
        show={show}
        view={home}
        phase="home"
        revealed={revealed(home.number)}
        onRisen={onRisen}
      />
    );
  return null;
}
