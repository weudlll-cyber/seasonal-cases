/**
 * @file   packages/domain/src/model.ts
 * @brief  The show's state as a fold over its events.
 *
 * Responsibility: `applyEvent` turns one event into the next state; `foldShow` replays a whole
 *                 event list. No event is checked here: ./commands.ts decides which events may
 *                 happen, so a replayed log always folds to the state it had. A logged reveal
 *                 step the show no longer knows (logs older than concept v1.1) folds as a no-op;
 *                 a show created before its presentation was copied plays with the defaults.
 * Depends on:     @sc/contracts, ./events.js, ./registration.js, ./settings.js
 */
import {
  DIRECTION_STEPS,
  type Artifact,
  type AssignmentEntry,
  type Presentation,
  type PrizeSlot,
  type RevealStep,
  type ShowState,
} from '@sc/contracts';

import type { Actor, ShowEvent } from './events.js';
import { ownersAtClose, type Claim } from './registration.js';
import { DEFAULT_SETTINGS } from './settings.js';

export interface Sealing {
  readonly at: string;
  readonly by: string;
  readonly commitment: string;
  readonly assignment: readonly AssignmentEntry[];
  readonly secret: string;
}

export interface ShowModel {
  readonly id: string;
  readonly createdAt: string;
  readonly createdBy: Actor;
  readonly state: ShowState;
  readonly registrationOpen: boolean;
  readonly caseCount: number;
  readonly prizeSlots: readonly PrizeSlot[];
  readonly prizes: readonly Artifact[];
  readonly blank: Artifact;
  readonly presentation: Presentation;
  // The host lists the open registration on the website (OPEN-ROUNDS.md).
  readonly listed: boolean;
  // The show's own name; empty where it has none (D137).
  readonly name: string;
  // Every claim in the order it was made; a player's latest one counts.
  readonly claims: readonly Claim[];
  // Index i: the owner of case i + 1 from the close of registration on.
  readonly owners: readonly (Claim | null)[] | null;
  readonly sealing: Sealing | null;
  readonly holder: Actor | null;
  // The opening is over: the direction holder said "Begin" (DECISIONS D22).
  readonly begun: boolean;
  readonly selected: number | null;
  readonly step: RevealStep;
  // Opened case numbers in the order they were opened.
  readonly opened: readonly number[];
  readonly endedAt: string | null;
}

type Created = Extract<ShowEvent, { type: 'created' }>;

function created(event: Created): ShowModel {
  return {
    id: event.showId,
    createdAt: event.at,
    createdBy: event.by,
    state: 'setup',
    registrationOpen: false,
    caseCount: event.caseCount,
    prizeSlots: event.prizeSlots,
    prizes: event.prizes,
    blank: event.blank,
    // Older shows lack newer values (the volume since SC-N3): the defaults fill them.
    presentation: { ...DEFAULT_SETTINGS.presentation, ...event.presentation },
    listed: event.listed === true,
    name: event.name ?? '',
    claims: [],
    owners: null,
    sealing: null,
    holder: null,
    begun: false,
    selected: null,
    step: 'idle',
    opened: [],
    endedAt: null,
  };
}

// The reveal steps: how the stage changes with each one (CONCEPT §3.4). An event log written
// before concept v1.1 may hold steps the show no longer has; they fold as no-ops, so every
// logged show still replays.
function stepped(model: ShowModel, step: Extract<ShowEvent, { type: 'stepped' }>['step']) {
  if (!(DIRECTION_STEPS as readonly string[]).includes(step)) return model;
  if (step === 'return') return { ...model, selected: null, step: 'idle' as const };
  if (step === 'open' && model.selected !== null) {
    return { ...model, step, opened: [...model.opened, model.selected] };
  }
  return { ...model, step };
}

/** The live show's events: who directs and which case is where. */
function applyLive(
  model: ShowModel,
  event: Extract<
    ShowEvent,
    { type: 'started' | 'begun' | 'selected' | 'stepped' | 'handedOver' | 'tookOver' }
  >,
): ShowModel {
  switch (event.type) {
    case 'started':
      return { ...model, state: 'live', holder: event.by };
    case 'begun':
      return { ...model, begun: true };
    case 'selected':
      return { ...model, selected: event.caseNumber, step: 'selected' };
    case 'stepped':
      return stepped(model, event.step);
    case 'handedOver':
      return { ...model, holder: event.to };
    case 'tookOver':
      return { ...model, holder: event.by };
  }
}

/** The state after one more event. */
export function applyEvent(model: ShowModel, event: ShowEvent): ShowModel {
  switch (event.type) {
    case 'created':
      return created(event);
    case 'registrationOpened':
      return { ...model, state: 'registration', registrationOpen: true };
    case 'claimed': {
      const claim: Claim = { ...event, seq: model.claims.length };
      return { ...model, claims: [...model.claims, claim] };
    }
    case 'registrationClosed':
      return {
        ...model,
        registrationOpen: false,
        owners: ownersAtClose(model.claims, model.caseCount),
      };
    case 'sealed': {
      const { type: _type, ...sealing } = event;
      return { ...model, state: 'sealed', sealing };
    }
    case 'ended':
      return { ...model, state: 'ended', endedAt: event.at };
    default:
      return applyLive(model, event);
  }
}

/** The state after a whole event list, which must start with 'created'. */
export function foldShow(events: readonly ShowEvent[]): ShowModel {
  const [first, ...rest] = events;
  if (first?.type !== 'created') throw new Error('a show starts with its "created" event');
  return rest.reduce(applyEvent, created(first));
}
