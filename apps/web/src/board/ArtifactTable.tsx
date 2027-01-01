/**
 * @file   apps/web/src/board/ArtifactTable.tsx
 * @brief  The artifact table: which artifact means which prize, and which means none.
 *
 * Responsibility: shown to everyone from registration on (CONCEPT §3.1, §6), from the view's
 *                 `artifactTable` and `prizeSlots`; the commitment once the show is sealed.
 *                 It is the kit's Panel (no scroll, a fixed part of the board's fit; the commitment is its foot,
 *                 only once sealed).
 * Depends on:     @sc/contracts, @sc/ui, @seasonal/kit/react, ../stage/ArtifactEmblem.js
 */
import { prizeTitle, type PublicShowView } from '@sc/contracts';
import { Panel } from '@seasonal/kit/react';
import { formatTime, shortCommitment } from '@sc/ui';

import { ArtifactEmblem } from '../stage/ArtifactEmblem.js';

export function ArtifactTable({ show }: { show: PublicShowView }) {
  const { commitment, sealedAt } = show;
  const foot =
    commitment !== null && sealedAt !== null ? (
      <p className="artifact-commitment" title={`Commitment ${commitment}`}>
        Sealed at <span data-sk-volatile>{formatTime(sealedAt)}</span> · commitment{' '}
        <span className="commitment" data-commitment={commitment}>
          {shortCommitment(commitment)}
        </span>
      </p>
    ) : undefined;
  return (
    <Panel
      label="Artifact table"
      className="artifact-table"
      scroll={false}
      data-sk-fit-fixed
      foot={foot}
    >
      <ul>
        {show.artifactTable.map((a) => {
          const slot = show.prizeSlots.find((s) => s.slot === a.prizeSlot);
          return (
            <li key={a.id}>
              <ArtifactEmblem artifact={a} />
              <span className="artifact-meaning">
                {slot === undefined ? 'no prize' : prizeTitle(slot)}
              </span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
