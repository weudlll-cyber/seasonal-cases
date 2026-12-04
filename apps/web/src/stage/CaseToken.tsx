/**
 * @file   apps/web/src/stage/CaseToken.tsx
 * @brief  One case on the stage: the case's picture with its number, its owner's name (once the
 *         case reached its Owner step; "Yours" for the viewer's own case) and a soft season glow.
 *
 * Responsibility: render a case as the view says: closed, selected (it is on the centre
 *                 stage), or opened (the lid standing open, the artifact's small emblem inside;
 *                 ./CasePicture.tsx). For the direction holder it is a
 *                 button that selects the case; for everyone else plain content.
 * Depends on:     react, @seasonal/kit/react, @sc/contracts, ./ArtifactEmblem.js,
 *                 ./CasePicture.js, ./arc.js, ./ownerRule.js (type)
 */
import { StepBadges } from '@seasonal/kit/react';
import type { CaseView } from '@sc/contracts';
import type { CSSProperties } from 'react';

import { ArtifactEmblem } from './ArtifactEmblem.js';
import { CasePicture } from './CasePicture.js';
import type { Spot } from './arc.js';
import type { OwnerLabel } from './ownerRule.js';

export interface CaseTokenProps {
  readonly view: CaseView;
  // What stands under the case: the owner's name once the case reached its Owner step, "Yours" for
  // the viewer's own case before that, else nothing but the number (./ownerRule.ts).
  readonly owner: OwnerLabel | null;
  // Where it stands, in px (./arc.ts); null before the arena is measured: the middle.
  readonly spot: Spot | null;
  // At the front now, or on its way back: its place stays, the case itself is away.
  readonly away: boolean;
  // Present only for the direction holder while a case may be selected.
  readonly onSelect?: (caseNumber: number) => void;
}

export function CaseToken({ view, owner, spot, away, onSelect }: CaseTokenProps) {
  const label = `Case ${String(view.number)}${owner === null ? '' : `, ${owner.text}`}${view.opened ? ', opened' : ''}`;
  // --roll-index staggers the cases rolling in during the opening (./moments.css).
  const style = {
    '--x': spot === null ? '50%' : `${String(spot.x)}px`,
    '--y': spot === null ? '50%' : `${String(spot.y)}px`,
    '--roll-index': view.number,
  } as CSSProperties;
  const body = (
    <>
      <CasePicture state={view.opened ? 'open' : 'closed'} number={view.number}>
        {view.artifact !== null ? (
          <ArtifactEmblem artifact={view.artifact} nameHidden />
        ) : undefined}
      </CasePicture>
      {/* A space between the number and the owner: the visible text reads "3 Ana", which the button's
          name "Select Case 3, Ana" then contains (WCAG 2.5.3, axe `label-content-name-mismatch`). */}{' '}
      {owner !== null && (
        <span className="case-owner" title={owner.text}>
          {owner.text}
          <StepBadges steps={owner.steps} />
        </span>
      )}
    </>
  );
  const className = `case-token${away ? ' is-away' : ''}${view.opened ? ' is-opened' : ''}`;
  return (
    <li className={className} style={style} data-case={view.number}>
      {onSelect !== undefined && !view.opened ? (
        <button
          type="button"
          className="case-body"
          title={`Select case ${String(view.number)}`}
          aria-label={`Select ${label}`}
          onClick={() => {
            onSelect(view.number);
          }}
        >
          {body}
        </button>
      ) : (
        <div className="case-body" aria-label={label}>
          {body}
        </div>
      )}
    </li>
  );
}
