/**
 * @file   apps/web/src/stage/OwnerBadge.tsx
 * @brief  The owner's moment at the "Owner" step (CONCEPT §3.4 step 5, D125): a round badge with the
 *         found artifact's season figure flies in from the left with a short soft trail, beside it a
 *         plate "Case N belongs to <name>" with the rank chip.
 *
 * Responsibility: the badge carries the kit's SeasonIcon of the artifact's season, or all four in a 2x2
 *                 where the artifact has no single season ("all" or "none"). It sits bottom left over
 *                 the stage's lower level, never over the front case (./ownerBadge.css). A case nobody
 *                 claimed shows "Unclaimed" in place of a name (D34). The name is the view's: the server
 *                 sends it only from this step on (D103). The rank chip stands in for the Discord badge
 *                 until website mode (BACKLOG 4). Under reduced motion the kit's motion.css stops the
 *                 flight, so the badge is simply there.
 * Depends on:     @seasonal/kit/react, @sc/contracts, ./Confetti.js (`ownerStepCase`), ./ownerBadge.css
 */
import { SeasonIcon, StepBadges } from '@seasonal/kit/react';
import { ownerText, type ArtifactSeason } from '@sc/contracts';
import type { PublicShowView } from '@sc/contracts';

import { ownerStepCase } from './Confetti.js';

const FOUR = ['spring', 'summer', 'autumn', 'winter'] as const;

/** The season figure: the artifact's season, or the four where it has none of its own. */
function Figure({ season }: { season: ArtifactSeason }) {
  if (season === 'all' || season === 'none') {
    return (
      <span className="owner-four">
        {FOUR.map((s) => (
          <SeasonIcon key={s} season={s} size="100%" decorative />
        ))}
      </span>
    );
  }
  return <SeasonIcon season={season} size="100%" decorative />;
}

export function OwnerBadge({ show }: { show: PublicShowView }) {
  const view = ownerStepCase(show);
  if (view === undefined) return null;
  const season = view.artifact?.season ?? 'none';
  return (
    <div className="owner-badge" role="status" data-season={season}>
      <span className="owner-medal" aria-hidden="true">
        <span className="owner-trail" />
        <span className="owner-figure">
          <Figure season={season} />
        </span>
      </span>
      <p className="owner-plate">
        <span className="owner-case">
          Case {view.number}
          {view.ownerName === null ? '' : ' belongs to'}
        </span>
        <span className="owner-name">
          {ownerText(view.ownerName)}
          <StepBadges steps={view.ownerSteps} />
        </span>
        {view.ownerRank !== null && (
          <span className="rank-badge" title={`Seasonal rank ${String(view.ownerRank)}`}>
            Rank {view.ownerRank}
          </span>
        )}
      </p>
    </div>
  );
}
