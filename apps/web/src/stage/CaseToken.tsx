/**
 * @file   apps/web/src/stage/CaseToken.tsx
 * @brief  One case on the stage: the case's picture with its number, its owner's name (once the
 *         case reached its Owner step; "Yours" for the viewer's own case) and a soft season glow.
 *
 * Responsibility: render a case as the view says: closed, selected (it is on the centre
 *                 stage), or opened (the lid standing open, the artifact's small emblem inside;
 *                 ./CasePicture.tsx), standing on the stage over its shadow (D126), in the model the show and
 *                 the case number fix (./variety.ts); the owner's name is a small plate with a
 *                 colour dot right under it (D127), always the name, cut with an ellipsis to the room (D118). For the direction holder an
 *                 unopened case is a button throughout, one that selects the case while that is possible and is
 *                 disabled otherwise (never a div turning button: React would draw all thirty pictures anew in the
 *                 middle of "Back to stage", SC-N69); for everyone else plain content. A case, and its picture
 *                 within it, are drawn again only when what they show changed (`memo`, SC-N33).
 * Depends on:     react (memo), @seasonal/kit/react, @sc/contracts, ../lib/PlayerName.js, ./ArtifactEmblem.js,
 *                 ./CasePicture.js, ./variety.js, ./spots.js, ./plates.js, ./ownerRule.js (types)
 */
import { StepBadges } from '@seasonal/kit/react';
import type { CaseView } from '@sc/contracts';
import { memo, type CSSProperties, type ReactNode } from 'react';

import { PlayerName } from '../lib/PlayerName.js';
import { ArtifactEmblem } from './ArtifactEmblem.js';
import { CasePicture } from './CasePicture.js';
import { modelOf } from './variety.js';
import type { Spot } from './spots.js';
import type { PlateSlot } from './plates.js';
import type { OwnerLabel } from './ownerRule.js';

export interface CaseTokenProps {
  // The show's id: with the case's number it fixes the case's model (./variety.ts).
  readonly showId: string;
  readonly view: CaseView;
  // What stands under the case: the owner's name once the case reached its Owner step, "Yours" for
  // the viewer's own case before that, else nothing but the number (./ownerRule.ts).
  readonly owner: OwnerLabel | null;
  // Where it stands, in px (./rowsPlan.ts, ./phonePlan.ts); null before the arena is measured: the middle.
  readonly spot: Spot | null;
  // How wide its owner plate may be and how far down it stands (./plates.ts); null before the plan.
  readonly plate: PlateSlot | null;
  // The picture's height-to-width ratio (`--ratio`, ./case.css).
  readonly ratio?: number | undefined;
  // At the front now, or on its way back: its place stays, the case itself is away.
  readonly away: boolean;
  // In the PC's back row: drawn over the front row, so its plate stays over an open front-row lid (D127).
  readonly back?: boolean | undefined;
  // Present only for the direction holder while a case may be selected.
  readonly onSelect?: (caseNumber: number) => void;
  // The direction holder's stage: an unopened case is a button throughout, disabled while it may not be selected, so
  // the element does not change when the step does (a div turning button remounts all thirty pictures, SC-N69).
  readonly holder?: boolean | undefined;
}

/** The case's stand: its picture standing on the stage over a soft shadow (./studio.css, D126). */
function StandView(props: {
  showId: string;
  view: CaseTokenProps['view'];
  ratio: number | undefined;
}) {
  const { showId, view, ratio } = props;
  return (
    <span className="case-stand">
      <span className="case-shadow" aria-hidden="true" />
      <CasePicture
        state={view.opened ? 'open' : 'closed'}
        model={modelOf(showId, view.number)}
        number={view.number}
        {...(ratio === undefined ? {} : { ratio })}
        // An opened case in a row shows what was inside as a small symbol beside its number (D136).
        mark={
          view.opened && view.artifact !== null ? (
            <ArtifactEmblem artifact={view.artifact} imageOnly />
          ) : undefined
        }
      >
        {view.artifact !== null ? (
          <ArtifactEmblem artifact={view.artifact} nameHidden />
        ) : undefined}
      </CasePicture>
    </span>
  );
}

// Whether two values of a case's artifact or steps are the same content (a view arrives as fresh objects).
const sameJson = (a: unknown, b: unknown): boolean =>
  a === b || JSON.stringify(a) === JSON.stringify(b);

// The picture is drawn again only when its own content changed: a case that only moves (the plan flips, the
// glide, SC-N33) keeps its drawn picture, which is most of the page's elements.
type Drawn = Pick<CaseTokenProps, 'showId' | 'view' | 'ratio'>;
const sameDrawn = (a: Drawn, b: Drawn): boolean =>
  a.showId === b.showId &&
  a.ratio === b.ratio &&
  a.view.number === b.view.number &&
  a.view.opened === b.view.opened &&
  sameJson(a.view.artifact, b.view.artifact);

const Stand = memo(StandView, sameDrawn);

/** The case's place in CSS: its centre, how wide its plate may be and how far down it stands. */
function placeStyle(spot: Spot | null, plate: PlateSlot | null, roll: number): CSSProperties {
  return {
    '--x': spot === null ? '50%' : `${String(spot.x)}px`,
    '--y': spot === null ? '50%' : `${String(spot.y)}px`,
    '--roll-index': roll,
    ...(plate === null
      ? {}
      : { '--plate-w': `${String(plate.width)}px`, '--plate-dy': `${String(plate.dy)}px` }),
  } as CSSProperties;
}

/** A plate's mark: `is-low` where it stands lower in a staggered row, its level for `data-level` (D128, D133). */
const markOf = (
  plate: PlateSlot | null | undefined,
): { low: string; level: number | undefined } => ({
  low: plate?.low === true ? ' is-low' : '',
  level: plate?.level,
});

function CaseTokenView({
  showId,
  view,
  owner,
  spot,
  plate,
  away,
  back = false,
  onSelect,
  holder = false,
  ratio,
}: CaseTokenProps) {
  const label = `Case ${String(view.number)}${owner === null ? '' : `, ${owner.text}`}${view.opened ? ', opened' : ''}`;
  // --roll-index staggers the cases rolling in during the opening (./moments.css).
  const style = placeStyle(spot, plate, view.number);
  const body = (
    <>
      <Stand showId={showId} view={view} ratio={ratio} />
      {/* A space between the number and the owner: the visible text reads "3 Ana", which the button's
          name "Select Case 3, Ana" then contains (WCAG 2.5.3, axe `label-content-name-mismatch`). */}{' '}
      {owner !== null && (
        <span className="case-owner" title={owner.text}>
          <span className="owner-dot" aria-hidden="true" />
          <PlayerName className="owner-name" name={owner.text} />
          <span className="owner-badges">
            <StepBadges steps={owner.steps} />
          </span>
        </span>
      )}
    </>
  );
  const { low, level } = markOf(plate);
  const className = `case-token${away ? ' is-away' : ''}${view.opened ? ' is-opened' : ''}${back ? ' is-back' : ''}${low}`;
  return (
    <li className={className} style={style} data-case={view.number} data-level={level}>
      {holder && !view.opened ? (
        <SelectButton label={label} number={view.number} onSelect={onSelect}>
          {body}
        </SelectButton>
      ) : (
        <div className="case-body" aria-label={label}>
          {body}
        </div>
      )}
    </li>
  );
}

/** The holder's unopened case: a button throughout, disabled while no case can be selected (never div and button by turns). */
function SelectButton({
  label,
  number,
  onSelect,
  children,
}: {
  readonly label: string;
  readonly number: number;
  readonly onSelect: ((n: number) => void) | undefined;
  readonly children: ReactNode;
}) {
  return (
    <button
      type="button"
      className="case-body"
      disabled={onSelect === undefined}
      {...(onSelect === undefined ? {} : { title: `Select case ${String(number)}` })}
      aria-label={onSelect === undefined ? label : `Select ${label}`}
      onClick={() => {
        onSelect?.(number);
      }}
    >
      {children}
    </button>
  );
}

/**
 * Whether a case needs drawing again: only when what it shows changed. Every show update brings fresh view
 * objects and owner labels for all thirty cases, and drawing thirty nested pictures took 200 to 400 ms in the
 * development build, in the middle of a glide (SC-N33); `onSelect` counts
 * by its presence (it only closes over the show's id and the direction call, which do not change within a
 * show).
 */
function sameCase(a: CaseTokenProps, b: CaseTokenProps): boolean {
  return (
    sameDrawn(a, b) &&
    a.away === b.away &&
    a.back === b.back &&
    (a.onSelect === undefined) === (b.onSelect === undefined) &&
    a.holder === b.holder &&
    sameJson(a.owner, b.owner) &&
    sameJson(a.spot, b.spot) &&
    sameJson(a.plate, b.plate)
  );
}

export const CaseToken = memo(CaseTokenView, sameCase);
