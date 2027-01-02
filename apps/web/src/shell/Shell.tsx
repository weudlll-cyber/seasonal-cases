/**
 * @file   apps/web/src/shell/Shell.tsx
 * @brief  The page's frame: the app header and the kit's docked screen with the chat, around one route's screen.
 *
 * Responsibility: the shell `div` marked with its route (`data-screen`, so the stage screen alone sets the dock's strip
 *                 lower, ./shell.css, D134), the header (./ShellBar.tsx) and the screen in the kit's `DockedScreen`: in website
 *                 mode, or locally with a chat origin, with the chat, mounted once (GAME-INTEGRATION §5); with no chat as
 *                 `withoutChat`, which still keeps the page above the phone's keyboard (D62). The same frame holds a live
 *                 route (../App.tsx) and a screen the bench draws from a recording (../screens/BenchPage.tsx), so a picture
 *                 of one is a picture of the other. The recorder reads the frame's state with each screen (K319).
 * Depends on:     react, @seasonal/kit/react, @sc/contracts (types), ../lib/gameRead.js, ../lib/mode.js,
 *                 ../lib/router.js (types), ../stage/chatRoom.js, ./ShellBar.js
 */
import { DockedScreen, OriginChatFrame, WebsiteChatFrame } from '@seasonal/kit/react';
import type { Me } from '@sc/contracts';
import type { CSSProperties, ReactNode } from 'react';

import { FRAME, namesOf, useRecordedScreen } from '../lib/gameRead.js';
import type { ServerMode } from '../lib/mode.js';
import type { Route } from '../lib/router.js';
import { CHAT_FULL } from '../stage/chatRoom.js';
import { ShellBar, type ShellBarProps } from './ShellBar.js';

const ROOM = 'cases';
// The stage's strip height, said once (../stage/chatRoom.ts); ./shell.css sets it on the stage screen.
const CHAT_STRIP = { '--sc-chat-full': `${String(CHAT_FULL)}px` } as CSSProperties;

/**
 * Every route sits in the kit's DockedScreen; every route but the stage is an `otherPage` (a normal scrolling page, only the chat strip held at the window's foot). The screen marks the shell as its page (`markPage`, K325): with the chat where there is one (website mode, or development with a
 * chat origin, D121), otherwise `withoutChat` (a standalone install): no dock, and the page still follows the phone's
 * keyboard. The dock's own bar ("line") shows the unread count; the show's row has no chat button (D106). Only where a
 * chat is docked does the dock hear the live shared call's id (`onSharedCall`); otherwise it frames no shared call.
 */
function Screen(props: {
  readonly mode: ServerMode;
  readonly onSharedCall: ((callId: number | null) => void) | undefined;
  readonly otherPage: boolean;
  readonly children: ReactNode;
}) {
  const { mode, onSharedCall, otherPage, children } = props;
  const docked = (chat: ReactNode) => (
    <DockedScreen
      chat={chat}
      bar="line"
      callId={null}
      onSharedCall={onSharedCall}
      markPage=".shell"
      otherPage={otherPage}
    >
      {children}
    </DockedScreen>
  );
  if (mode.mode === 'website') return docked(<WebsiteChatFrame room={ROOM} />);
  if (mode.chatOrigin === null) {
    return (
      <DockedScreen withoutChat markPage=".shell" otherPage={otherPage}>
        {children}
      </DockedScreen>
    );
  }
  return docked(<OriginChatFrame origin={mode.chatOrigin} room={ROOM} />);
}

export interface ShellProps {
  readonly route: Route['name'];
  readonly me: Me | null;
  readonly mode: ServerMode;
  readonly onSignOut: ShellBarProps['onSignOut'];
  readonly onDevSignIn?: ShellBarProps['onDevSignIn'];
  // The live shared call's id goes up from the dock (website mode only); absent: not heard.
  readonly onSharedCall?: (callId: number | null) => void;
  readonly children: ReactNode;
}

export function Shell(props: ShellProps) {
  const { route, me, mode, onSignOut, onDevSignIn, onSharedCall, children } = props;
  // What the frame is, for a screen's recording: the privacy contact is no part of it (a line of the privacy page).
  const framing = { mode: mode.mode, dev: mode.dev, chatOrigin: mode.chatOrigin };
  useRecordedScreen(FRAME, {}, { route, me, mode: framing }, namesOf(me?.name));
  return (
    <div className="shell" data-screen={route} style={CHAT_STRIP}>
      <ShellBar
        route={route}
        me={me}
        website={mode.mode === 'website'}
        dev={mode.dev}
        onSignOut={onSignOut}
        onDevSignIn={onDevSignIn}
      />
      <Screen mode={mode} onSharedCall={onSharedCall} otherPage={route !== 'stage'}>
        {children}
      </Screen>
    </div>
  );
}
