/**
 * @file   apps/server/src/directionHandlers.ts
 * @brief  The direction's socket messages: select, steps, hand-over, take-over, begin, end.
 *
 * Responsibility: each message is checked against the session as it stands now (only a signed-in
 *                 organiser or admin gets past, CONCEPT §8), answered with an ack, and decided in the
 *                 domain: against the direction holder, except the take-over, which an organiser
 *                 or admin makes for themselves whether or not the holder is connected (D111).
 *                 A take-over names the caller only: the server puts in the id and name of the
 *                 session, never what the client says.
 *                 A command that throws is caught in the one guard every message passes: the host
 *                 gets an ack (the broken event log says so, any other error stays general), the
 *                 error is logged once, nothing is rethrown (D209).
 * Depends on:     socket.io (types), @sc/application (types), @sc/contracts, ./db/eventStore.js
 */
import type { Outcome, ShowService } from '@sc/application';
import {
  canDirect,
  HandOverRequestSchema,
  SelectRequestSchema,
  ShowRequestSchema,
  StepRequestSchema,
  type Ack,
  type ClientToServerEvents,
  type Me,
  type OrganiserRef,
  type ServerToClientEvents,
} from '@sc/contracts';
import type { Socket } from 'socket.io';

import { EventLogBroken } from './db/eventStore.js';

type IoSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

// The session as it stands now, and whether the one the socket connected with has ended.
export interface Current {
  readonly me: Me | null;
  readonly ended: boolean;
}

export const refused = (error: string): Ack => ({ ok: false, error });
const ackOf = (outcome: Outcome): Ack => (outcome.ok ? { ok: true } : refused(outcome.error));

type Guard = (ack: (a: Ack) => void, act: (me: Me) => Ack) => void;

// The socket's way to the session as it stands now, and where an error of a command is logged.
export interface Seat {
  readonly current: () => Promise<Current>;
  readonly log: (error: unknown) => void;
}

// What the host learns when a command throws; nothing of the error itself leaves the server.
const COULD_NOT = 'the server could not do that, try again';

/** The answer to a command that threw: the broken log says so, anything else stays general. */
function failed(error: unknown, log: Seat['log']): Ack {
  log(error);
  return refused(error instanceof EventLogBroken ? error.message : COULD_NOT);
}

/** Runs `act` for a signed-in organiser or admin only, as the session stands now. */
function guardOf(socket: IoSocket, { current, log }: Seat): Guard {
  // Only a signed-in organiser or admin, as the session stands now, gets past this; the holder
  // check is the domain's. Every error of `act` ends in an ack: this runs in a promise callback,
  // where a throw would be an unhandled rejection and stop the server (D209).
  const answer = (me: Me | null, act: (me: Me) => Ack): Ack => {
    if (me === null || !canDirect(me.role)) return refused('only an organiser can direct');
    try {
      return act(me);
    } catch (error) {
      return failed(error, log);
    }
  };
  return (ack, act) => {
    current().then(
      ({ me, ended }) => {
        ack(answer(me, act));
        // After the answer, so the client still learns why.
        if (ended) socket.disconnect(true);
      },
      () => {
        ack(refused('the session could not be checked, try again'));
      },
    );
  };
}

type Parsed<T> = { success: true; data: T } | { success: false };
type Checked<T> = { safeParse: (value: unknown) => Parsed<T> };
type DirectionEvent =
  | 'direction:select'
  | 'direction:step'
  | 'direction:begin'
  | 'direction:end'
  | 'direction:handOver'
  | 'direction:takeOver';

/** One message: guard, then parse the request (or refuse with `unclear`), then act and ack. */
function onOf(socket: IoSocket, guard: Guard) {
  return <T>(
    event: DirectionEvent,
    schema: Checked<T>,
    unclear: string,
    act: (request: T, me: Me) => Ack,
  ): void => {
    socket.on(event, (request: unknown, ack: (a: Ack) => void) => {
      guard(ack, (me) => {
        const p = schema.safeParse(request);
        return p.success ? act(p.data, me) : refused(unclear);
      });
    });
  };
}

/** The holder's messages: the case, the steps, the opening's Begin and the end. */
function revealHandlers(socket: IoSocket, guard: Guard, shows: () => ShowService): void {
  const on = onOf(socket, guard);
  on('direction:select', SelectRequestSchema, 'which case?', (r, m) =>
    ackOf(shows().select(r.showId, m.id, r.caseNumber)),
  );
  on('direction:step', StepRequestSchema, 'which step?', (r, m) =>
    ackOf(shows().step(r.showId, m.id, r.step)),
  );
  on('direction:begin', ShowRequestSchema, 'which show?', (r, m) =>
    ackOf(shows().begin(r.showId, m.id)),
  );
  on('direction:end', ShowRequestSchema, 'which show?', (r, m) =>
    ackOf(shows().endShow(r.showId, m.id)),
  );
}

/** Where the direction goes: the holder hands over, an organiser takes over (D111). */
function moveHandlers(
  socket: IoSocket,
  guard: Guard,
  shows: () => ShowService,
  organisersOf: (showId: string) => OrganiserRef[],
): void {
  const on = onOf(socket, guard);
  on('direction:handOver', HandOverRequestSchema, 'to whom?', (r, m) => {
    const to = organisersOf(r.showId).find((o) => o.id === r.toOrganiserId);
    if (to === undefined) return refused('that organiser is not watching this show');
    return ackOf(shows().handOver(r.showId, m.id, to));
  });
  on('direction:takeOver', ShowRequestSchema, 'which show?', (r, m) =>
    ackOf(shows().takeOver(r.showId, { id: m.id, name: m.name })),
  );
}

/** The direction's messages; each is answered with an ack before anything else. */
export function directionHandlers(
  socket: IoSocket,
  seat: Seat,
  shows: () => ShowService,
  organisersOf: (showId: string) => OrganiserRef[],
): void {
  const guard = guardOf(socket, seat);
  revealHandlers(socket, guard, shows);
  moveHandlers(socket, guard, shows, organisersOf);
}
