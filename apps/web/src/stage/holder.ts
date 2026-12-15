/**
 * @file   apps/web/src/stage/holder.ts
 * @brief  Who directs the stage: the holder's view, and who may take the direction over (D111).
 *
 * Responsibility: `holderView` is the organiser view for the direction holder of a live show and
 *                 null for everyone else; `takeOverOf` names, for an organiser or admin who does
 *                 not hold the direction of a live show, the one who does (null for everyone
 *                 else: players, guests, the holder). `Direct` is the socket call the stage's
 *                 buttons make. The server decides every one of these; the client only shows.
 * Depends on:     @sc/contracts
 */
import {
  canDirect,
  type Ack,
  type ClientToServerEvents,
  type Me,
  type OrganiserRef,
  type OrganiserView,
  type PublicShowView,
} from '@sc/contracts';

export type Direct = (event: keyof ClientToServerEvents, payload: object) => Promise<Ack>;

/** The direction holder's view while the show is live; null for everyone else. */
export function holderView(
  show: PublicShowView,
  organiser: OrganiserView | null,
  me: Me | null,
): OrganiserView | null {
  return show.state === 'live' && me !== null && organiser?.holder?.id === me.id ? organiser : null;
}

/** The current holder, for an organiser or admin who may take the direction over; else null. */
export function takeOverOf(
  show: PublicShowView,
  organiser: OrganiserView | null,
  me: Me | null,
): OrganiserRef | null {
  if (show.state !== 'live' || me === null || !canDirect(me.role) || organiser === null)
    return null;
  const holder = organiser.holder;
  return holder !== null && holder.id !== me.id ? holder : null;
}
