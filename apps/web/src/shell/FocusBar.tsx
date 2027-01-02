/**
 * @file   apps/web/src/shell/FocusBar.tsx
 * @brief  The show's row above the stage during a live show: the kit's game bar without its back
 *         link and lead, and its panels (CONCEPT §7, D110).
 *
 * Responsibility: the one row of the show's buttons directly above the stage, under the app header
 *                 (which stays: the header has the way back to Seasonal Entertainment in website
 *                 mode, the emblem, the menu, the account and the theme). The row holds the facts
 *                 "cases left" and "prizes left" (counted from the received view), full screen
 *                 where the browser offers it (of the stage alone: `target`), and the panel
 *                 buttons: players (their names in alphabetical order, each with its player figure,
 *                 D128, a case number only once that case reached its Owner step, D103), and for the
 *                 direction holder on a phone
 *                 the direction panel, so the buttons are never below the fold. A player who owns
 *                 a case also gets the fact "Your case N" (D104). There is no chat button: the
 *                 dock's own bar keeps the chat and its unread count (D106). The sound is the
 *                 kit's toggle (v0.11.0); "Applaud" for everyone watching (D39, sent as
 *                 `show:applaud`) is the kit's press button (`presses`, v0.13.0). One panel at a
 *                 time (`usePanels`), a sheet under the row, the kit's Panel, its roster the kit's Ranking with the case number as the place; Escape closes the open one from
 *                 anywhere on the page, as Mini Games' focus shell does from its bar (the kit's
 *                 hook leaves the key to the game).
 * Depends on:     react, @seasonal/kit/react, @sc/contracts, ../lib/PlayerFigure.js, ../stage/DirectionBar.js,
 *                 ../stage/facts.js, ../stage/holder.js, ../stage/ownerRule.js, ../stage/useAutoSteps.js (type)
 */
import {
  GameBar,
  Panel,
  Ranking,
  useDockView,
  useFullscreen,
  usePanels,
  type BarAction,
} from '@seasonal/kit/react';
import { counted, type Me, type OrganiserView, type PublicShowView } from '@sc/contracts';
import { useEffect, type RefObject } from 'react';

import { PlayerFigure } from '../lib/PlayerFigure.js';
import { DirectionBar } from '../stage/DirectionBar.js';
import type { AutoSteps } from '../stage/useAutoSteps.js';
import { showFacts } from '../stage/facts.js';
import { ownCaseOf } from '../stage/ownerRule.js';
import { holderView, type Direct } from '../stage/holder.js';

// The panel the row's buttons open (their `aria-controls`, kit v0.20.0).
const PANEL_ID = 'focus-panel';

export type PanelId = 'players' | 'direction';

export interface FocusBarProps {
  readonly show: PublicShowView;
  readonly organiser: OrganiserView | null;
  readonly me: Me | null;
  readonly direct: Direct;
  // The host's "Auto" (../stage/useAutoSteps.ts), for the direction panel.
  readonly auto: AutoSteps;
  // What full screen shows: the stage with this row, never the header.
  readonly target: RefObject<HTMLElement | null>;
  // The stage's sound, on or off for this viewer (../stage/sound.ts).
  readonly sound: { readonly on: boolean; readonly toggle: () => void };
}

/** The owners by name, as the server lists them; a name carries its case number once revealed. */
function Players({ show }: { show: PublicShowView }) {
  // Nobody yet: say so rather than show an empty bar (D136).
  if (show.players.length === 0)
    return <p className="focus-players-empty">No players have joined yet</p>;
  // The roster has no id: a name may repeat, so the place in the (fixed) order is the key. The case number is the
  // row's place cell, and only once its case reached its Owner step (D103).
  const rows = show.players.map((p, i) => ({
    key: `${p.name}:${String(i)}`,
    place: p.caseNumber,
    player: p,
  }));
  return (
    <Ranking
      label="Players"
      className="focus-players"
      scroll={false}
      rows={rows}
      placeText={(r) =>
        r.player.caseNumber === null ? null : (
          <span className="show-font">{r.player.caseNumber}</span>
        )
      }
      renderRow={(r) => (
        <>
          <PlayerFigure code={r.player.figure} name={r.player.name} />
          {r.player.name}
        </>
      )}
    />
  );
}

/** Escape closes the open panel from anywhere on the page (the kit leaves the key to the game). */
function useEscapeCloses({ open, close }: { open: PanelId | null; close: () => void }): void {
  useEffect(() => {
    if (open === null) return undefined;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);
}

/** The bar's panel buttons: the players, and the direction on a phone. */
function actionsOf(direction: boolean): BarAction<PanelId>[] {
  return [
    { id: 'players', icon: 'players', label: 'Players', controls: PANEL_ID },
    ...(direction
      ? [
          {
            id: 'direction' as const,
            icon: 'host' as const,
            label: 'Direction',
            controls: PANEL_ID,
          },
        ]
      : []),
  ];
}

export function FocusBar(props: FocusBarProps) {
  const { show, organiser, me, direct, auto, target, sound } = props;
  const panels = usePanels<PanelId>();
  useEscapeCloses(panels);
  const fullscreen = useFullscreen(target);
  const view = useDockView();
  const holder = holderView(show, organiser, me);
  const { casesLeft, prizesLeft } = showFacts(show);
  const actions = actionsOf(holder !== null && view === 'phone');
  // Only the owner sees which case is theirs (D104); it stays in the bar after its Owner step.
  const own = ownCaseOf(show, me);
  return (
    <>
      <GameBar
        facts={[
          // The show's own name leads the line where it has one (D137); a phone's bar keeps to the counts.
          ...(show.name === '' ? [] : [{ text: show.name, desktopOnly: true }]),
          { text: `${counted(casesLeft, 'case')} left` },
          // Read out on a phone: the plaques above the stage show the prizes there.
          { text: `${counted(prizesLeft, 'prize')} left`, desktopOnly: true },
          ...(own === undefined ? [] : [{ text: `Your case ${String(own.number)}` }]),
        ]}
        time={null}
        actions={actions}
        toggles={[
          { id: 'sound', icon: 'sound', label: 'Sound', on: sound.on, onToggle: sound.toggle },
        ]}
        presses={[
          {
            id: 'applaud',
            icon: 'applaud',
            label: 'Applaud',
            tip: 'Applaud: the stage counts it, and the confetti grows with it',
            onPress: () => {
              void direct('show:applaud', { showId: show.id });
            },
          },
        ]}
        panels={panels}
        fullscreen={fullscreen}
      />
      {panels.open !== null && (
        <Panel className="focus-panel" id={PANEL_ID} label={panels.open} scroll={false}>
          {panels.open === 'players' && <Players show={show} />}
          {panels.open === 'direction' && holder !== null && me !== null && (
            <DirectionBar view={holder} me={me} direct={direct} auto={auto} />
          )}
        </Panel>
      )}
    </>
  );
}
