/**
 * @file   apps/web/src/App.tsx
 * @brief  The client's root: the app header, the docked chat, and the routes.
 *
 * Responsibility: hold the session, the server's mode and the current show's feed once for the
 *                 whole page, and render the route: the start page (`/`), the stage (`/show`),
 *                 the result (`/results/<id>`), the admin (`/admin`), "My matches" (`/matches`),
 *                 the account (`/account`, download and delete), the privacy page (`/privacy`),
 *                 the chronicle (`/chronicle`), the forgotten password's page (`/reset`), the
 *                 registration's confirmation (`/confirm`) and, in development only, the
 *                 opening's showcase (`/dev/opening`). The app header stays on every
 *                 route, a live show's too (D110); the show's own buttons are a row above the
 *                 stage (./shell/FocusBar.tsx, drawn by the stage), and on a phone the direction
 *                 bar lives in that row's panel. Every screen sits in the kit's `DockedScreen`: in
 *                 website mode, or locally with a chat origin, with the chat, mounted once
 *                 (GAME-INTEGRATION §5); with no chat as `withoutChat`, which still keeps the
 *                 page above the phone's keyboard (D62). In website mode only, the dock's slot
 *                 holds the website's one shared call, shown while it is live (D91), and its id
 *                 goes to the result's way back; standalone frames no call. The
 *                 show's row has no chat button: the dock's own bar shows the unread count (D106).
 *                 The shell is marked with its route (`data-screen`), so the stage screen alone sets
 *                 the dock's strip lower (./shell/shell.css, D134).
 *                 The development server has no chat origin (D105), so it runs as a standalone
 *                 install. The kit's theme hook sets <html data-theme> and follows the system while nothing is stored.
 * Depends on:     react, @seasonal/kit/react, ./account/*, ./lib/*, ./screens/*, ./shell/*,
 *                 ./stage/Stage.js, ./stage/chatRoom.js
 */
import {
  DockedScreen,
  OriginChatFrame,
  useDockView,
  useTheme,
  WebsiteChatFrame,
} from '@seasonal/kit/react';
import { lazy, Suspense, useState, type CSSProperties, type ReactNode } from 'react';

import { AccountPage } from './account/AccountPage.js';
import { ConfirmPage } from './account/ConfirmPage.js';
import { Matches } from './account/Matches.js';
import { ResetPage } from './account/ResetPage.js';
import { devSignInOf } from './lib/devSignIn.js';
import { useCurrentShow, useShowFeed } from './lib/feed.js';
import { useServerMode, type ServerMode } from './lib/mode.js';
import { routeOf, usePath, type Route } from './lib/router.js';
import { useSession } from './lib/session.js';
import { Admin } from './screens/Admin.js';
import { Chronicle } from './screens/Chronicle.js';
import { PrivacyPage } from './screens/PrivacyPage.js';
import { Result } from './screens/Result.js';
import { StartPage } from './screens/StartPage.js';
import { DevBoundary } from './shell/DevBoundary.js';
import { ShellBar } from './shell/ShellBar.js';
import { CHAT_FULL } from './stage/chatRoom.js';
import { useReveal, type Reveal } from './stage/reveal.js';
import { useSound } from './stage/sound.js';
import { Stage } from './stage/Stage.js';

const ROOM = 'cases';
// The stage's strip height, said once (./stage/chatRoom.ts); ./shell/shell.css sets it on the stage screen.
const CHAT_STRIP = { '--sc-chat-full': `${String(CHAT_FULL)}px` } as CSSProperties;

function chatOf(mode: ServerMode): ReactNode {
  if (mode.mode === 'website') return <WebsiteChatFrame room={ROOM} />;
  return mode.chatOrigin === null ? null : <OriginChatFrame origin={mode.chatOrigin} room={ROOM} />;
}

/**
 * Every route sits in the kit's DockedScreen: with the chat where there is one, otherwise
 * `withoutChat` (a standalone install): no dock, and the page still follows the phone's keyboard.
 */
function Screen(props: {
  chat: ReactNode;
  // Where a chat is docked (website mode, or development with a chat origin, D121): hears the live
  // shared call's id; absent, the dock frames no shared call.
  onSharedCall: ((callId: number | null) => void) | undefined;
  children: ReactNode;
}) {
  const { chat, onSharedCall, children } = props;
  if (chat === null) return <DockedScreen withoutChat>{children}</DockedScreen>;
  // The dock's own bar ("line") shows the unread count; the show's row has no chat button (D106).
  return (
    <DockedScreen chat={chat} bar="line" callId={null} onSharedCall={onSharedCall}>
      {children}
    </DockedScreen>
  );
}

export function App() {
  useTheme();
  const route = routeOf(usePath());
  const session = useSession();
  const mode = useServerMode();
  const current = useCurrentShow(route.name === 'stage');
  const feed = useShowFeed(current.id, session.me);
  const reveal = useReveal(feed.show);
  // Here, not in the show's row: the ceremony's applause plays after the row has gone. It hears what
  // the audience reads, so a prize's cue sounds when its artifact has risen.
  const sound = useSound(reveal.seen);
  const me = session.me ?? null;
  const view = useDockView();
  const chat = chatOf(mode);
  // The live shared call's id, or null (website mode only).
  const [call, setCall] = useState<number | null>(null);
  const content = (
    <Routes
      route={route}
      me={me}
      mode={mode}
      feed={feed}
      current={current}
      session={session}
      phone={view !== 'desktop'}
      call={call}
      sound={sound}
      reveal={reveal}
    />
  );
  return (
    <div className="shell sk-docked-page" data-screen={route.name} style={CHAT_STRIP}>
      <ShellBar
        route={route.name}
        me={me}
        website={mode.mode === 'website'}
        dev={mode.dev}
        onSignOut={session.signOut}
        onDevSignIn={devSignInOf(session.enter)}
      />
      <Screen chat={chat} onSharedCall={chat === null ? undefined : setCall}>
        {content}
      </Screen>
    </div>
  );
}

interface RoutesProps {
  readonly route: Route;
  readonly me: ReturnType<typeof useSession>['me'];
  readonly mode: ServerMode;
  readonly feed: ReturnType<typeof useShowFeed>;
  readonly current: ReturnType<typeof useCurrentShow>;
  readonly session: ReturnType<typeof useSession>;
  readonly phone: boolean;
  readonly call: number | null;
  readonly sound: ReturnType<typeof useSound>;
  readonly reveal: Reveal;
}

// The opening's showcase loads on demand in a development build only (D63): a production bundle has
// neither the page, its words nor its path.
const Showcase = import.meta.env.DEV
  ? lazy(() => import('./screens/OpeningShowcase.js').then((m) => ({ default: m.OpeningShowcase })))
  : null;

function OpeningPage({ dev }: { dev: boolean }) {
  if (Showcase === null) return <main className="page">This page does not exist.</main>;
  return (
    <DevBoundary>
      <Suspense fallback={null}>
        <Showcase dev={dev} />
      </Suspense>
    </DevBoundary>
  );
}

/** The pages that need no feed: the result, the account area, the chronicle, the mail links. */
function plainPage(
  route: Route,
  mode: ServerMode,
  session: ReturnType<typeof useSession>,
  call: number | null,
): ReactNode {
  const me = session.me ?? null;
  const website = mode.mode === 'website';
  if (route.name === 'results') return <Result showId={route.showId} call={call} />;
  if (route.name === 'matches') return <Matches me={me} />;
  if (route.name === 'account') {
    return <AccountPage me={me} website={website} onGone={session.signOut} />;
  }
  if (route.name === 'privacy')
    return <PrivacyPage website={website} contact={mode.privacyContact} />;
  if (route.name === 'chronicle') return <Chronicle />;
  if (route.name === 'reset') return <ResetPage />;
  if (route.name === 'confirm') return <ConfirmPage />;
  if (route.name === 'opening') return <OpeningPage dev={mode.dev} />;
  return null;
}

function Routes(props: RoutesProps) {
  const { route, me, mode, feed, current, session, phone, call, sound, reveal } = props;
  const signedIn = me ?? null;
  const show = feed.show;
  if (route.name === 'stage') {
    // "No show" only where the server answered that there is none; while it is asked, or the
    // show's view is on its way, the page says it is loading (D164).
    if (show === null) {
      if (current.id !== null) {
        return (
          <main className="page page-loading" aria-busy="true">
            Loading…
          </main>
        );
      }
      return <main className="page">No show on the stage yet.</main>;
    }
    return (
      <Stage
        show={show}
        reveal={reveal}
        organiser={feed.organiser}
        me={signedIn}
        direct={feed.direct}
        barInline={!phone}
        applause={feed.applause}
        call={call}
        sound={sound}
      />
    );
  }
  const plain = plainPage(route, mode, session, call);
  if (plain !== null) return plain;
  if (route.name === 'admin') {
    return <Admin me={signedIn} onShowChanged={current.refresh} dev={mode.dev} />;
  }
  return (
    <StartPage
      me={signedIn}
      mode={mode}
      feed={feed}
      showId={current.id}
      onSignIn={devSignInOf(session.enter)}
      onEnter={session.enter}
    />
  );
}
