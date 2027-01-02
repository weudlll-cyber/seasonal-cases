/**
 * @file   apps/web/src/board/RegistrationBoard.tsx
 * @brief  The registration board: every case with its current holder, the other claimants, and
 *         for a player the "your rank is higher / lower" hint (CONCEPT §3.2).
 *
 * Responsibility: render the conflict view and the player's standings exactly as the server
 *                 sent them; a player picks or changes a case with one click. After the close the
 *                 board shows no owner but the viewer's own, until a case's Owner step (D103). A holder's
 *                 player figure stands before their name (D128). The screen scales down evenly and keeps the
 *                 dock's height free (DECISIONS D7); the cases are the kit's Ranking, rows with no place, in its
 *                 named scroll box.
 *                 A holder's name stands on one line and, where the card is too narrow, ends with "…" after its
 *                 first ten characters (../lib/PlayerName.tsx, D155, D203).
 * Depends on:     react, @seasonal/kit/react, @sc/contracts (types), @sc/ui, ./ArtifactTable.js,
 *                 ../lib/PlayerFigure.js, ../lib/PlayerName.js, ../stage/ownerRule.js
 */
import { ActionMessage, Ranking, StepBadges, useFitScale, useLeastRows } from '@seasonal/kit/react';
import {
  ownerText,
  type BoardCase,
  type Me,
  type PersonalView,
  type PublicShowView,
  type Standing,
} from '@sc/contracts';
import { formatTime } from '@sc/ui';

import { PlayerFigure } from '../lib/PlayerFigure.js';
import { PlayerName } from '../lib/PlayerName.js';
import { isOwnCase, ownerRevealed } from '../stage/ownerRule.js';
import { ArtifactTable } from './ArtifactTable.js';

const HINTS: Record<Standing, string> = {
  yours: 'You hold this case',
  free: 'Free: you would take it',
  higher: 'Your rank is higher: you would take it',
  equal: 'Equal rank: the earlier pick holds',
  lower: 'Your rank is lower: the holder keeps it',
};

// A board case; `secret` only after the close, where the owner is not yet public.
type Entry = BoardCase & { readonly secret?: boolean };

export interface BoardProps {
  readonly show: PublicShowView;
  // The viewer: after the close their own case alone shows its owner.
  readonly me: Me | null;
  readonly personal: PersonalView | null;
  // Present for a signed-in player while registration is open.
  readonly onClaim?: (caseNumber: number) => void;
  readonly error?: string | null;
}

function PickLine({ personal }: { personal: PersonalView | null }) {
  if (personal === null) return null;
  if (personal.claim === null) return <p className="board-pick">Pick a case: click it below.</p>;
  const state = personal.holds
    ? 'you hold it'
    : 'someone with a higher rank or an earlier pick holds it; pick another case';
  return (
    <p className={`board-pick${personal.holds ? ' is-holding' : ' is-losing'}`} role="status">
      Your pick: case {personal.claim}, {state}.
    </p>
  );
}

// Before the close a case without a holder is free; after it, nobody claimed it (D34).
function Claimants({ entry, closed }: { entry: Entry; closed: boolean }) {
  // A case whose owner is still secret says nothing beside its number.
  if (entry.secret === true) return null;
  if (entry.holder === null) {
    return <span className="board-free">{closed ? ownerText(null) : 'free'}</span>;
  }
  return (
    <>
      <span className="board-holder" title={`Picked ${formatTime(entry.holder.at)}`}>
        <span className="board-holder-line">
          <PlayerFigure code={entry.holder.figure} name={entry.holder.name} />
          <PlayerName name={entry.holder.name} />
          <StepBadges steps={entry.holder.steps} />
        </span>{' '}
        {entry.holder.rank > 0 && <span className="board-rank">rank {entry.holder.rank}</span>}
      </span>
      {entry.others.length > 0 && (
        <span className="board-others">
          also:{' '}
          {entry.others
            // No rank where the player has none (rank 0, D137).
            .map(
              (o) =>
                `${o.name} (${o.rank > 0 ? `rank ${String(o.rank)}, ` : ''}${formatTime(o.at)})`,
            )
            .join(', ')}
        </span>
      )}
    </>
  );
}

function CaseBody({
  entry,
  standing,
  onClaim,
  closed,
}: {
  entry: Entry;
  standing: Standing | undefined;
  onClaim: ((caseNumber: number) => void) | undefined;
  closed: boolean;
}) {
  const body = (
    <>
      <span className="board-number show-font">{entry.number}</span>
      <Claimants entry={entry} closed={closed} />
      {standing !== undefined && (
        <span className={`board-hint hint-${standing}`}>{HINTS[standing]}</span>
      )}
    </>
  );
  if (onClaim === undefined) return <div className="board-case-body">{body}</div>;
  return (
    <button
      type="button"
      className="board-case-body"
      title={`Pick case ${String(entry.number)}`}
      onClick={() => {
        onClaim(entry.number);
      }}
    >
      {body}
    </button>
  );
}

/**
 * After the close: the viewer's own case with its owner, a case already at its Owner step with its
 * owner, and every other case with the number alone (D103). `secret` marks those, so a case
 * nobody claimed does not read "Unclaimed" before its Owner step either.
 */
function owners(show: PublicShowView, me: Me | null): Entry[] {
  return show.cases.map((c) => {
    const shown = ownerRevealed(show, c) || isOwnCase(c, me);
    const holder =
      !shown || c.ownerId === null || c.ownerName === null
        ? null
        : {
            playerId: c.ownerId,
            name: c.ownerName,
            figure: c.ownerFigure,
            steps: c.ownerSteps,
            rank: c.ownerRank ?? 0,
            at: show.createdAt,
          };
    return { number: c.number, holder, others: [], secret: !shown };
  });
}

export function RegistrationBoard({ show, me, personal, onClaim, error }: BoardProps) {
  const fitRef = useFitScale<HTMLElement>(`${show.id}:${String(show.caseCount)}`, true);
  // The kit's rule for a list (D211): the first three lines of cases stay whole, the rest scrolls in the ranking's box.
  // The floor is read on the whole screen, so the head and the legend around the box count in the least height.
  const floor = useLeastRows(3);
  const standings = new Map(personal?.standings.map((s) => [s.number, s.standing]) ?? []);
  const entries: Entry[] = show.board ?? owners(show, me);
  // A claim row is a kit ranking row with no place: its number is its own mark (C1).
  const rows = entries.map((entry) => ({
    key: String(entry.number),
    place: null,
    entry,
    attrs: {
      'data-case': entry.number,
      className: `board-case${standings.get(entry.number) === 'yours' ? ' is-mine' : ''}`,
    },
  }));
  return (
    <section
      className="board-screen"
      data-sk-game="cases"
      ref={(el) => {
        fitRef.current = el;
        return floor(el);
      }}
      aria-label="Registration board"
    >
      <header className="board-head" data-sk-fit-fixed>
        <h2>{show.registrationOpen ? 'Pick a case' : 'The cases and their owners'}</h2>
        <PickLine personal={show.registrationOpen ? personal : null} />
        {error !== null && error !== undefined && (
          <ActionMessage tone="error">{error}</ActionMessage>
        )}
      </header>
      {/* Not a fixed part of the fit: the cases scroll in the ranking's own box, which takes what the head and the
          table leave, and what it holds beyond its box is no overflow of the screen. The first three cases stay whole
          (D211): the floor is the screen's (`useLeastRows`, above), so the ranking's own floor is none. */}
      <Ranking
        label="Cases"
        className="board-cases"
        leastRows={0}
        rows={rows}
        renderRow={(r) => (
          <CaseBody
            entry={r.entry}
            standing={standings.get(r.entry.number)}
            onClaim={onClaim}
            closed={show.board === null}
          />
        )}
      />
      <ArtifactTable show={show} />
    </section>
  );
}
