/**
 * @file   apps/web/src/stage/Plaques.tsx
 * @brief  The prize plaques above the stage: one plaque per prize, in slot order, with the artifact's
 *         image, its name, "Prize n" and where it stands, and "x of y found" at the row's end.
 *
 * Responsibility: replaces the scoreboard (DECISIONS D20) with plaques for any number of prizes. A
 *                 plaque's state comes only from the received public view: "in play" (its artifact
 *                 is still in a closed case), "case 12 · owner next" (its case has been opened, its
 *                 owner is not public yet) and "case 9 · Ana" (its owner is public: the name is
 *                 written only where ./ownerRule.ts says so, D103; "not won" for a case nobody
 *                 claimed, D34). The plaque of the case open at the front glows. The row scrolls
 *                 sideways where it does not fit, a Tab stop while it does (the kit's
 *                 `useScrollTabStop`); the commitment stays at its end. Visible from sealing on, to
 *                 everyone. No plaque for the artifact without a prize: it has no prize to find.
 * Depends on:     @sc/contracts, @sc/ui, @seasonal/kit/react, ./ArtifactEmblem.js, ./ownerRule.js
 */
import { prizeTitle, winnerText, type Artifact, type PublicShowView } from '@sc/contracts';
import { shortCommitment } from '@sc/ui';
import { useScrollTabStop } from '@seasonal/kit/react';

import { ArtifactEmblem } from './ArtifactEmblem.js';
import { ownerRevealed } from './ownerRule.js';

export type PlaqueState = 'play' | 'found' | 'lit';

export interface Plaque {
  readonly artifact: Artifact;
  // "Prize 1" or "Prize 1 · Gold".
  readonly title: string;
  readonly state: PlaqueState;
  // "in play", "case 12 · owner next" or "case 9 · Ana".
  readonly status: string;
}

const OPEN_AT_FRONT = new Set(['open', 'owner']);

/** The plaques, computed from the view alone: the prize artifacts in slot order. */
export function plaques(show: PublicShowView): Plaque[] {
  const front = show.cases.find((c) => c.number === show.live.selected);
  const frontOpen = front !== undefined && OPEN_AT_FRONT.has(show.live.step);
  return show.artifactTable
    .filter((artifact) => artifact.prizeSlot !== null)
    .map((artifact): Plaque => {
      const slot = show.prizeSlots.find((s) => s.slot === artifact.prizeSlot);
      const title = slot === undefined ? artifact.name : prizeTitle(slot);
      const holder = show.cases.find((c) => c.artifact?.id === artifact.id);
      if (holder === undefined) return { artifact, title, state: 'play', status: 'in play' };
      const where = `case ${String(holder.number)}`;
      const status = ownerRevealed(show, holder)
        ? `${where} · ${winnerText(holder.ownerName)}`
        : `${where} · owner next`;
      const lit = frontOpen && holder.number === front.number;
      return { artifact, title, state: lit ? 'lit' : 'found', status };
    });
}

export function Plaques({ show }: { show: PublicShowView }) {
  // A row that does not fit scrolls sideways and is a Tab stop while it does (WCAG 2.1.1, axe
  // `scrollable-region-focusable`); it names itself then.
  const row = useScrollTabStop(undefined, 'Prizes');
  if (show.commitment === null) return null;
  const list = plaques(show);
  const found = list.filter((p) => p.state !== 'play').length;
  return (
    <header className="plaques" data-sk-fit-fixed>
      {/* The scrolling box is its own element: the kit's hook gives it role "region" while it
          scrolls, which a list must not carry (axe `listitem`). */}
      <div className="plaque-row" ref={row}>
        <ol className="plaque-list" aria-label="Prizes">
          {list.map((p) => (
            <li
              key={p.artifact.id}
              className={`plaque is-${p.state}`}
              data-state={p.state}
              title={`${p.title}: ${p.artifact.name}, ${p.status}`}
            >
              <ArtifactEmblem artifact={p.artifact} size="plaque" imageOnly />
              <span className="plaque-text">
                <span className="plaque-name show-font">{p.artifact.name}</span>
                <span className="plaque-title">{p.title}</span>
                <span className="plaque-status">{p.status}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <span className="plaque-count">
        {found} of {list.length} found
      </span>
      <span className="stage-commitment" title={`Commitment ${show.commitment}`}>
        commitment {shortCommitment(show.commitment)}
      </span>
    </header>
  );
}
