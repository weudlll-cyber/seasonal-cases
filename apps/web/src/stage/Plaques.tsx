/**
 * @file   apps/web/src/stage/Plaques.tsx
 * @brief  The slim prize row above the stage (D126): one plaque per prize, in slot order, with a dot in
 *         the artifact's season colour, the prize's number, the artifact's name and where it stands.
 *
 * Responsibility: replaces the scoreboard (DECISIONS D20) with plaques for any number of prizes. A
 *                 plaque's state comes only from the received public view: "in play" (its artifact
 *                 is still in a closed case), "case 12 · owner next" (its case has been opened, its
 *                 owner is not public yet) and "case 9 · Ana" (its owner is public: the name is
 *                 written only where ./ownerRule.ts says so, D103, with the winner's player figure,
 *                 D128; "not won" for a case nobody claimed, D34). After the end each plaque takes its
 *                 winner from the result only once the ceremony (./Ceremony.tsx) has shown that prize
 *                 (D150). The plaque of the case open at the front glows. Where a plaque is
 *                 narrower than its full text (./usePlaqueFit.ts) it shows the dot, the number and the
 *                 short state ("in play", "owner next" or the winner), with the full name and state as
 *                 its text and title; on a phone every plaque is short and the row swipes sideways
 *                 (./plaques.css). A plaque is never narrower than a winner's first ten characters (../lib/PlayerName.tsx,
 *                 D155). A tap shows the full name. Visible from sealing on, to everyone. No
 *                 plaque for the artifact without a prize: it has no prize to find. The commitment
 *                 stays at the row's end.
 * Depends on:     react, @sc/contracts, @sc/ui, @seasonal/kit/react, ../lib/PlayerFigure.js, ../lib/PlayerName.js,
 *                 ./Ceremony.js (its order), ./ownerRule.js, ./usePlaqueFit.js
 */
import { prizeTitle, winnerText, type Artifact, type PublicShowView } from '@sc/contracts';
import { shortCommitment } from '@sc/ui';
import { usePinFit, useScrollTabStop } from '@seasonal/kit/react';
import { useState } from 'react';

import { PlayerFigure } from '../lib/PlayerFigure.js';
import { PlayerName } from '../lib/PlayerName.js';
import { ceremonyOrder } from './Ceremony.js';
import { ownerRevealed } from './ownerRule.js';
import { usePlaqueFit } from './usePlaqueFit.js';

type PlaqueState = 'play' | 'found' | 'lit';

export interface Plaque {
  readonly artifact: Artifact;
  // The prize's number (its slot) and "Prize 1" or "Prize 1 · Gold".
  readonly number: number;
  readonly title: string;
  readonly state: PlaqueState;
  // "in play", "case 12 · owner next" or "case 9 · Ana", and its short form: "in play", "owner next"
  // or "Ana".
  readonly status: string;
  readonly short: string;
  // The winner's player figure, once the owner is public (D128); else null.
  readonly figure: string | null;
  // The winner's name, once public: it ends `status` and is `short`; else null.
  readonly winner: string | null;
}

const OPEN_AT_FRONT = new Set(['open', 'owner']);

/** Where a prize is, as far as the plaque may say it. */
interface Found {
  readonly caseNumber: number;
  readonly ownerName: string | null;
  readonly ownerFigure: string | null;
  // Whether the owner is public here.
  readonly named: boolean;
}

/**
 * A prize's case: as the ceremony has shown it, else as play found it. The ended view still hides an
 * unopened case's content, so that prize stays in play until its turn; and a case the show ended on
 * before its Owner step keeps its owner for the ceremony too.
 */
function foundAt(show: PublicShowView, artifact: Artifact, shown: number): Found | null {
  const { result } = show;
  if (result !== null) {
    const won = ceremonyOrder(result)
      .slice(0, shown)
      .find((w) => w.artifact.id === artifact.id);
    if (won !== undefined) return { ...won, named: true };
  }
  const holder = show.cases.find((c) => c.artifact?.id === artifact.id);
  if (holder === undefined) return null;
  const inPlay = show.state === 'ended' ? { ...show, state: 'live' as const } : show;
  const named = ownerRevealed(inPlay, holder);
  return { ...holder, caseNumber: holder.number, named };
}

/**
 * The plaques, computed from the view and `shown`, the number of winners the ceremony has shown so
 * far: the prize artifacts in slot order.
 */
export function plaques(show: PublicShowView, shown = 0): Plaque[] {
  const front = show.cases.find((c) => c.number === show.live.selected);
  const frontOpen = show.state !== 'ended' && OPEN_AT_FRONT.has(show.live.step);
  return show.artifactTable.flatMap((artifact): Plaque[] => {
    if (artifact.prizeSlot === null) return [];
    const number = artifact.prizeSlot;
    const slot = show.prizeSlots.find((s) => s.slot === number);
    const title = slot === undefined ? artifact.name : prizeTitle(slot);
    const found = foundAt(show, artifact, shown);
    if (found === null) {
      const play = 'in play';
      const none = { figure: null, winner: null };
      return [{ artifact, number, title, state: 'play', status: play, short: play, ...none }];
    }
    const where = `case ${String(found.caseNumber)}`;
    const short = found.named ? winnerText(found.ownerName) : 'owner next';
    const lit = frontOpen && found.caseNumber === front?.number;
    return [
      {
        artifact,
        number,
        title,
        state: lit ? 'lit' : 'found',
        status: `${where} · ${short}`,
        short,
        figure: found.named ? found.ownerFigure : null,
        winner: found.named ? found.ownerName : null,
      },
    ];
  });
}

/** A plaque's line: what stands before the winner, and the winner by the shared name rule (D155). */
function Line({ text, winner }: { text: string; winner: string | null }) {
  if (winner === null) return text;
  const where = text.slice(0, -winner.length);
  return (
    <>
      {where !== '' && <span className="plaque-where">{where}</span>}
      <PlayerName name={winner} />
    </>
  );
}

/** One plaque: a button that shows the full name while pressed open (a short plaque, a phone). */
function PlaqueItem({ p }: { p: Plaque }) {
  const [open, setOpen] = useState(false);
  return (
    <li
      className={`plaque is-${p.state}`}
      data-state={p.state}
      data-season={p.artifact.season}
      data-open={open}
      title={`${p.title}: ${p.artifact.name}, ${p.status}`}
    >
      <button
        type="button"
        className="plaque-body"
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => !o);
        }}
      >
        <span className="plaque-dot" aria-hidden="true" />
        <PlayerFigure code={p.figure} name={p.short} />
        <span className="plaque-text">
          <span className="plaque-head">
            <span className="plaque-number">{p.number}</span>
            <span className="plaque-name show-font">{p.artifact.name}</span>
          </span>
          <span className="plaque-status">
            <Line text={p.status} winner={p.winner} />
          </span>
          <span className="plaque-short" aria-hidden="true">
            <Line text={p.short} winner={p.winner} />
          </span>
        </span>
      </button>
    </li>
  );
}

export function Plaques({ show, shown = 0 }: { show: PublicShowView; shown?: number }) {
  // A phone's row swipes sideways and is a Tab stop while it scrolls (WCAG 2.1.1, axe
  // `scrollable-region-focusable`); it names itself then.
  const row = useScrollTabStop(undefined, 'Prizes');
  const list = show.commitment === null ? [] : plaques(show, shown);
  // Whether the row may stay pinned above the cases is the kit's answer (K200); the row carries its mark.
  const { ref: pinned, pin } = usePinFit<HTMLElement>();
  const fit = usePlaqueFit(
    list.map((p) => `${p.artifact.name}|${p.status}|${p.figure ?? ''}`).join('/'),
    pin,
  );
  if (show.commitment === null) return null;
  return (
    <header className="plaques" data-sk-fit-fixed ref={pinned}>
      {/* The scrolling box is its own element: the kit's hook gives it role "region" while it
          scrolls, which a list must not carry (axe `listitem`). */}
      <div className="plaque-row" ref={row}>
        <ol className="plaque-list" aria-label="Prizes" ref={fit}>
          {list.map((p) => (
            <PlaqueItem key={p.artifact.id} p={p} />
          ))}
        </ol>
      </div>
      <span className="stage-commitment" title={`Commitment ${show.commitment}`}>
        commitment {shortCommitment(show.commitment)}
      </span>
    </header>
  );
}
