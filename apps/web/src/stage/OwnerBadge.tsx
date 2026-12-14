/**
 * @file   apps/web/src/stage/OwnerBadge.tsx
 * @brief  The owner's moment at the "Owner" step (CONCEPT §3.4 step 5, D125, D128): a round badge with the
 *         owner's player figure flies in from the left with a short soft trail, beside it a plate "Case N
 *         belongs to <name>" with the rank chip.
 *
 * Responsibility: the badge carries the owner's player figure, whole (kit K153, D128); where no owner is
 *                 shown (nobody claimed the case, a deleted player) the kit's SeasonIcon of the artifact's
 *                 season, or all four in a 2x2 where the artifact has no single season ("all" or
 *                 "none"). On a PC the plan places it on the floor beside the front case, its medal a share
 *                 of the arena's height (D131, ./ownerTag.ts, ./ownerBadge.css); its name is in the kit's
 *                 fit lead size on one line, a long one cut with an ellipsis (the whole name in its title),
 *                 the step badges and rank chip (none where the player has no rank, D136) under it where the line is short. A case nobody
 *                 claimed shows "Unclaimed" in place of a name (D34). The name is the view's: the server
 *                 sends it only from this step on (D103). The rank chip stands in for the Discord badge
 *                 until website mode (BACKLOG 4). Under reduced motion the kit's motion.css stops the
 *                 flight, so the badge is simply there.
 * Depends on:     @seasonal/kit/react, @sc/contracts, ../lib/PlayerFigure.js, ../lib/PlayerName.js, ./Confetti.js
 *                 (`ownerStepCase`), ./ownerBadge.css
 */
import { SeasonIcon, StepBadges } from '@seasonal/kit/react';
import { ownerText, type ArtifactSeason } from '@sc/contracts';
import type { PublicShowView } from '@sc/contracts';

import { PlayerFigure } from '../lib/PlayerFigure.js';
import { PlayerName } from '../lib/PlayerName.js';
import { ownerStepCase } from './Confetti.js';

const FOUR = ['spring', 'summer', 'autumn', 'winter'] as const;

/** The season figure: the artifact's season, or the four where it has none of its own. */
function SeasonFigure({ season }: { season: ArtifactSeason }) {
  if (season === 'all' || season === 'none') {
    return (
      <span className="badge-four">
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
      <span className="badge-medal" aria-hidden="true">
        <span className="badge-trail" />
        <span className="badge-figure">
          {/* The owner's player figure in place of the season figure (D128); the season figure where
              the case has no owner to show (nobody claimed it, or a deleted player). */}
          {view.ownerFigure === null ? (
            <SeasonFigure season={season} />
          ) : (
            <PlayerFigure
              code={view.ownerFigure}
              name={ownerText(view.ownerName)}
              view="full"
              size="100%"
            />
          )}
        </span>
      </span>
      <p className="badge-plate">
        <span className="badge-case">
          Case {view.number}
          {view.ownerName === null ? '' : ' belongs to'}
        </span>
        {/* One line: the name (cut with an ellipsis where the tag is too narrow, D131), its step badges and
            the rank chip, which keep their room. */}
        <span className="badge-who">
          <PlayerName className="badge-name" name={ownerText(view.ownerName)} />
          <StepBadges steps={view.ownerSteps} />
          {view.ownerRank !== null && view.ownerRank > 0 && (
            <span className="rank-badge" title={`Seasonal rank ${String(view.ownerRank)}`}>
              Rank {view.ownerRank}
            </span>
          )}
        </span>
      </p>
    </div>
  );
}
