/**
 * @file   apps/web/src/shell/FocusBar.tsx
 * @brief  Focus mode during a live show: the kit's game bar in place of the app header, and its
 *         panels (CONCEPT §7).
 *
 * Responsibility: the way back to Seasonal Entertainment in website mode (the kit's `back`, so the
 *                 focus mode does not lose it), the bar's lead (the game's emblem before
 *                 "Seasonal Cases", as the app header has it, in the kit's `lead` part), its facts
 *                 "cases left" and "prizes left"
 *                 (counted from the received view), full screen where the browser offers it, and
 *                 the panel buttons: players (their names in alphabetical order, a case number
 *                 only once that case reached its Owner step, D103), and for the direction holder
 *                 on a phone the direction panel, so the bar's buttons are never below the fold. A
 *                 player who owns a case also gets the fact "Your case N" (D104). There is no chat
 *                 button: the dock's own bar keeps the chat and its unread count (D106). The sound is the kit's
 *                 toggle (v0.11.0); "Applaud" for
 *                 everyone watching (D39, sent as `show:applaud`) is the kit's press button
 *                 (`presses`, v0.13.0). One panel at a time (`usePanels`);
 *                 Escape closes the open one from anywhere on the page, as Mini Games' focus
 *                 shell does from its bar (the kit's hook leaves the key to the game).
 * Depends on:     react, @seasonal/kit/react, @sc/contracts, assets/brand/emblem.webp, ../stage/DirectionBar.js,
 *                 ../stage/facts.js, ../stage/Stage.js
 */
import {
  GameBar,
  useDockView,
  useFocusMode,
  useFullscreen,
  usePanels,
  type BarAction,
} from '@seasonal/kit/react';
import { counted, type Me, type OrganiserView, type PublicShowView } from '@sc/contracts';
import { useEffect, type RefObject } from 'react';

import emblem from '../../../../assets/brand/emblem.webp';

import { DirectionBar } from '../stage/DirectionBar.js';
import { showFacts } from '../stage/facts.js';
import { ownCaseOf } from '../stage/ownerRule.js';
import { holderView, type Direct } from '../stage/Stage.js';

// The panel the bar's buttons open (their `aria-controls`, kit v0.20.0).
const PANEL_ID = 'focus-panel';

export type PanelId = 'players' | 'direction';

export interface FocusBarProps {
  readonly show: PublicShowView;
  readonly organiser: OrganiserView | null;
  readonly me: Me | null;
  readonly direct: Direct;
  readonly target: RefObject<HTMLElement | null>;
  // Website mode: the bar keeps the way back to Seasonal Entertainment (the kit's `back`).
  readonly website: boolean;
  // The stage's sound, on or off for this viewer (../stage/sound.ts).
  readonly sound: { readonly on: boolean; readonly toggle: () => void };
}

/** The owners by name, as the server lists them; a name carries its case number once revealed. */
function Players({ show }: { show: PublicShowView }) {
  return (
    <ul className="focus-players">
      {show.players.map((p, i) => (
        // The roster has no id: a name may repeat, so the place in the (fixed) order is the key.
        <li key={`${p.name}:${String(i)}`}>
          {p.caseNumber !== null && <span className="show-font">{p.caseNumber}</span>} {p.name}
        </li>
      ))}
    </ul>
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

export function FocusBar({ show, organiser, me, direct, target, sound, website }: FocusBarProps) {
  useFocusMode(true);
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
        back={{ websiteMode: website }}
        lead={
          <span className="focus-lead">
            <img src={emblem} alt="" width="31" height="28" />
            Seasonal Cases
          </span>
        }
        facts={[
          { text: `${counted(casesLeft, 'case')} left` },
          // Read out on a phone: the scoreboard above the stage shows the prizes there.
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
        <aside className="focus-panel" id={PANEL_ID} aria-label={panels.open}>
          {panels.open === 'players' && <Players show={show} />}
          {panels.open === 'direction' && holder !== null && me !== null && (
            <DirectionBar view={holder} me={me} direct={direct} />
          )}
        </aside>
      )}
    </>
  );
}
