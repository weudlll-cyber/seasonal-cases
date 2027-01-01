/**
 * @file   apps/web/src/screens/WinnerPlaques.tsx
 * @brief  The prizes of a show and who won them: the result page's placings and each entry of the chronicle.
 *
 * Responsibility: the kit's `Podium` prize plaques, one per prize: the slot's name, the artifact, the owner with their
 *                 player figure (D128) and the case, laid out as the same two lines for every prize and every name (D148,
 *                 ./winnerPlaques.css). The words and figures are the page's; the plaques' markup is the kit's.
 * Depends on:     @seasonal/kit/react, @sc/contracts, ../lib/PlayerFigure.js, ../stage/ArtifactEmblem.js (./winnerPlaques.css
 *                 is loaded by ../main.tsx)
 */
import { prizeName, winnerText, type FoundPrize } from '@sc/contracts';
import { Podium } from '@seasonal/kit/react';

import { PlayerFigure } from '../lib/PlayerFigure.js';
import { ArtifactEmblem } from '../stage/ArtifactEmblem.js';

export function WinnerPlaques({ winners }: Readonly<{ winners: readonly FoundPrize[] }>) {
  return (
    <Podium
      label="The winners"
      className="winner-plaques"
      prizes={{
        label: 'Prizes and their winners',
        items: winners.map((w) => ({
          key: String(w.slot),
          figure: <ArtifactEmblem artifact={w.artifact} />,
          label: <span className="winner-slot">{prizeName(w.slot, w.label)}</span>,
          holder: (
            <span className="winner-owner">
              <PlayerFigure code={w.ownerFigure} name={winnerText(w.ownerName)} />
              {winnerText(w.ownerName)}
            </span>
          ),
          state: `case ${String(w.caseNumber)}`,
        })),
      }}
    />
  );
}
