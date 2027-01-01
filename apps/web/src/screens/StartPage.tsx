/**
 * @file   apps/web/src/screens/StartPage.tsx
 * @brief  The start page (`/`): the logo and name, the current or next show on the kit's start
 *         card, its registration board, the sign-in for a guest and the lobby (DECISIONS D22,
 *         D24).
 *
 * Responsibility: in the shape of Mini Games' start screen: the card in the show's season colour
 *                 with its state, cases, prizes and how many are taken (picked while
 *                 registration is open, owned after); the registration board below it while
 *                 registration is open, the owners after the close; a way to the stage once the
 *                 show is sealed, to the result once it has ended. A player's pick goes to the
 *                 server's claim. The card has no countdown: shows have no start time yet, so no
 *                 `opensIn` is passed. Everything shown comes from the feed; the lobby waits
 *                 for the current show. The top block is the kit's ScrollBox: on a PC with a board a
 *                 guest's column is the sign-in box and the lobby, the box whole (D165, ../shell/shell.css); the card
 *                 and the development form are not rendered there (D168).
 *                 The page offers the current show and the lobby's list to the screen recorder (`start`,
 *                 ../lib/gameRead.ts); the bench serves the list back.
 * Depends on:     @seasonal/kit/react, @sc/contracts, ../account/AccountEntry.js, ../lib/*,
 *                 ../board/*, ./BrandLogo.js, ./Lobby.js, ./SignIn.js
 */
import {
  ScrollBox,
  StartCard,
  useDockView,
  useScrollTabStop,
  LoadState,
} from '@seasonal/kit/react';
import { counted, type Me, type PublicShowView } from '@sc/contracts';
import { lazy, Suspense } from 'react';

import { AccountEntry } from '../account/AccountEntry.js';
import { RegistrationBoard } from '../board/RegistrationBoard.js';
import type { DevSignInFn } from '../lib/devSignIn.js';
import { post } from '../lib/base.js';
import type { ShowFeed } from '../lib/feed.js';
import { namesOf, useRecordedScreen } from '../lib/gameRead.js';
import { useAnswers } from '../lib/recordedApi.js';
import type { ServerMode } from '../lib/mode.js';
import { Link } from '../lib/router.js';
import { useAction } from '@seasonal/kit/react';
import { BrandLogo } from './BrandLogo.js';
import { Lobby } from './Lobby.js';
import { seasonShow, stateText } from './showName.js';
import { DevBoundary } from '../shell/DevBoundary.js';

// The development form loads on demand, in a development build only: a production build replaces
// import.meta.env.DEV with false, so neither the form nor its text is in the bundle (D63).
const DevForm = import.meta.env.DEV
  ? lazy(() => import('./SignIn.js').then((m) => ({ default: m.SignIn })))
  : null;

function DevSignInForm({ onSignIn }: { onSignIn: DevSignInFn }) {
  if (DevForm === null) return null;
  return (
    <DevBoundary>
      <Suspense fallback={null}>
        <DevForm onSignIn={onSignIn} />
      </Suspense>
    </DevBoundary>
  );
}

export interface StartPageProps {
  readonly me: Me | null;
  readonly mode: ServerMode;
  readonly feed: ShowFeed;
  readonly showId: string | null | undefined;
  // The development sign-in: absent in a production build (../lib/devSignIn.ts).
  readonly onSignIn?: DevSignInFn | undefined;
  readonly onEnter: (me: Me) => void;
}

/** How many cases are taken: picked ones on the open board, owned ones after the close. */
export function takenText(show: PublicShowView): string {
  if (show.board !== null) {
    return `${String(show.board.filter((c) => c.holder !== null).length)} picked`;
  }
  // The roster lists every owner by name; the cases tell only the revealed ones (D103).
  return counted(show.players.length, 'owner');
}

/** The card's title (D136, D137): the show's own name where it has one; else the next show while it is being
 * prepared, open or sealed; the show itself, named by its season, while it is live (the badge says "Live now");
 * the last show once it ended. */
export function titleText(show: PublicShowView): string {
  if (show.name !== '') return show.name;
  if (show.state === 'ended') return 'The last show';
  if (show.state !== 'live') return 'The next show';
  return show.season === null ? 'Live show' : seasonShow(show.season);
}

/** The card's facts in one line: the cases, the prizes and how many are taken. */
export function factsLine(show: PublicShowView): string {
  return [
    counted(show.caseCount, 'case'),
    counted(show.winnerCount, 'prize'),
    takenText(show),
  ].join(' · ');
}

function ShowCard({ show }: { show: PublicShowView }) {
  const onStage = show.state === 'sealed' || show.state === 'live';
  return (
    <StartCard
      season={show.season}
      title={titleText(show)}
      icon={<BrandLogo emblemOnly />}
      badge={<span className="start-badge">{stateText(show)}</span>}
      special={
        <p className="start-links">
          {onStage && (
            <Link to="/show" className="tap">
              Go to the stage
            </Link>
          )}
          {show.state === 'ended' && (
            <Link to={`/results/${show.id}`} className="tap">
              See the result
            </Link>
          )}
        </p>
      }
      // One line, so the card needs no inner scroll on a low window (SC-N51): "12 cases · 3 prizes · 6 owners".
      facts={[factsLine(show)]}
      // The card fits again when what it says changes (the picks come in while it is open).
      signature={`${show.id}:${show.state}:${takenText(show)}:${titleText(show)}`}
    />
  );
}

/**
 * The current show's card, the line that there is none, or "Loading…" while the server is still asked which show is
 * current (`showId` undefined); `hidden`: not rendered (D168).
 */
function CurrentShow(props: {
  show: PublicShowView | null;
  showId: string | null | undefined;
  hidden: boolean;
}) {
  const { show, showId, hidden } = props;
  return (
    <>
      {showId === undefined && !hidden && (
        <div className="sk-panel">
          <LoadState status="loading" />
        </div>
      )}
      {showId === null && (
        <div className="sk-panel">
          <LoadState status="empty">There is no show yet.</LoadState>
        </div>
      )}
      {show !== null && !hidden && <ShowCard show={show} />}
    </>
  );
}

/** A signed-in player's pick while registration is open; the server checks both again. */
function useClaim(me: Me | null, show: PublicShowView | null) {
  const action = useAction();
  const claimable = me?.role === 'player' && show?.registrationOpen === true ? show.id : null;
  const onClaim =
    claimable === null
      ? undefined
      : (caseNumber: number) => {
          void action.run(() => post(`/shows/${claimable}/claim`, { caseNumber }));
        };
  return { onClaim, error: action.error };
}

/**
 * The sign-ins and the current show's card; on a PC with a board the left column (../shell/shell.css). Website mode
 * signs in through the website (the header's link); local mode has its own accounts, and the development sign-in too
 * in development (DECISIONS D24).
 */
function TopBlock(
  props: Pick<StartPageProps, 'me' | 'mode' | 'showId' | 'onSignIn' | 'onEnter'> & {
    readonly show: PublicShowView | null;
  },
) {
  const { me, mode, show, showId, onSignIn, onEnter } = props;
  const localGuest = me === null && mode.mode === 'local';
  // A guest's column beside the board holds the sign-in box and the lobby only (D168): the lobby's first row names
  // the same show and the header has the development sign-in, so neither is drawn there. The same condition as the
  // grid in ../shell/shell.css (a PC, the board shown while registration is open).
  const besideBoard = useDockView() === 'desktop' && show?.state === 'registration';
  const alone = localGuest && besideBoard;
  const box = useScrollTabStop(undefined, 'Sign in and the show');
  return (
    <ScrollBox className={localGuest ? 'start-top has-forms' : 'start-top'} boxRef={box}>
      {localGuest && (
        <>
          <AccountEntry onEnter={onEnter} />
          {!alone && mode.dev && onSignIn !== undefined && <DevSignInForm onSignIn={onSignIn} />}
        </>
      )}
      <CurrentShow show={show} showId={showId} hidden={alone} />
    </ScrollBox>
  );
}

/** The recorder's view of the page (../lib/gameRead.ts), once the current show is known; the bench serves the lobby's list back. */
function useRecordedStart(me: Me | null, feed: ShowFeed, showId: string | null | undefined): void {
  const { show } = feed;
  useRecordedScreen(
    showId === undefined ? null : 'start',
    { show, personal: feed.personal, showId, answers: useAnswers(['/shows']) },
    {},
    namesOf(
      me?.name,
      ...(show?.players.map((p) => p.name) ?? []),
      ...(show?.board?.map((c) => c.holder?.name) ?? []),
    ),
  );
}

export function StartPage({ me, mode, feed, showId, onSignIn, onEnter }: StartPageProps) {
  const { show } = feed;
  const { onClaim, error } = useClaim(me, show);
  useRecordedStart(me, feed, showId);
  return (
    <main className="page start-page" data-sk-game="cases">
      <header className="start-brand">
        <BrandLogo className="start-logo" />
        <h1>Seasonal Cases</h1>
      </header>
      <TopBlock {...{ me, mode, show, showId, onEnter, onSignIn }} />
      {show?.state === 'registration' && (
        <RegistrationBoard
          show={show}
          me={me}
          personal={feed.personal}
          error={error}
          {...(onClaim === undefined ? {} : { onClaim })}
        />
      )}
      {/* Only once the current show is known: the list alone first would stand where the card comes. */}
      {(showId === null || show !== null) && <Lobby current={show} />}
    </main>
  );
}
