/**
 * @file   packages/domain/src/projection.ts
 * @brief  The views of a show: public, organiser, personal, and the result.
 *
 * Responsibility: the only way a show's state leaves the server. The public view holds a
 *                 case's artifact only once that case is open, a case's owner only once that case
 *                 has reached its Owner step (the viewer's own case always, D103, D104), and never the
 *                 assignment or the secret before the show has ended (CONCEPT §8). The organiser
 *                 view adds the direction and the organisers to hand over to, never the contents
 *                 (CONCEPT §3.3); it keeps every owner, as the direction holder always saw them.
 *                 Names, steps and player figures (D128; a figure exactly where its name is shown)
 *                 come from the `people` lookup where it knows the player (the server's accounts: a
 *                 renamed or deleted account shows its current name), else from the name recorded
 *                 with the claim, and then no figure.
 * Depends on:     @sc/contracts (types), ./model.js, ./registration.js, ./sealing.js, ./setup.js
 */
import {
  SEASONS,
  type Artifact,
  type BoardCase,
  type CaseView,
  type Claimant,
  type FoundPrize,
  type OrganiserRef,
  type OrganiserView,
  type PersonalView,
  type PublicShowView,
  type Rank,
  type RosterEntry,
  type ShowResult,
  type Step,
} from '@sc/contracts';

import type { ShowModel } from './model.js';
import { board, currentClaims, standings, type Claim } from './registration.js';
import { verify } from './sealing.js';
import { BLANK_ID } from './setup.js';

/** The artifact sealed into a case; only for opened cases or the ended show. */
function sealedArtifact(model: ShowModel, caseNumber: number): Artifact {
  const id = model.sealing?.assignment.find((e) => e.caseNumber === caseNumber)?.artifactId;
  if (id === undefined) throw new Error(`case ${String(caseNumber)} has no sealed content`);
  if (id.startsWith(`${BLANK_ID}-`)) return { ...model.blank, id };
  const prize = model.prizes.find((p) => p.id === id);
  if (prize === undefined) throw new Error(`unknown artifact ${id}`);
  return prize;
}

const ownerOf = (model: ShowModel, caseNumber: number): Claim | null =>
  model.owners?.[caseNumber - 1] ?? null;

/** A player as the screens name them: the current name, the website steps and the player figure's code
 * (none once deleted, D128). */
export interface Person {
  readonly name: string;
  readonly steps: readonly Step[];
  readonly figure: string | null;
}
export type People = (playerId: string) => Person | undefined;
const nobody: People = () => undefined;

const nameOf = (people: People, claim: Claim | null): string | null =>
  claim === null ? null : (people(claim.player.id)?.name ?? claim.player.name);
// The figure follows the name: shown exactly where the name is; none for a player the lookup lacks.
const figureOf = (people: People, claim: Claim | null): string | null =>
  claim === null ? null : (people(claim.player.id)?.figure ?? null);
const stepsOf = (people: People, id: string | undefined): Step[] =>
  id === undefined ? [] : [...(people(id)?.steps ?? [])];

/** Who looks at a view: the viewer's own case is whole to them, and the direction sees every owner. */
export interface Viewer {
  readonly id: string | null;
  readonly direction: boolean;
}
const ANYONE: Viewer = { id: null, direction: false };

/**
 * Whether a case's owner is public: the case has reached its Owner step (it is open, and the stage
 * is no longer between "Open" and "Owner" on it), or the show has ended (D103).
 */
function ownerRevealed(model: ShowModel, caseNumber: number): boolean {
  if (model.state === 'ended') return true;
  if (!model.opened.includes(caseNumber)) return false;
  return model.selected !== caseNumber || model.step === 'owner';
}

function caseView(model: ShowModel, caseNumber: number, people: People, viewer: Viewer): CaseView {
  const owned = ownerOf(model, caseNumber);
  const opened = model.opened.includes(caseNumber);
  // The redaction of the owner: another's case tells nothing about its owner before its Owner step.
  const shown =
    viewer.direction ||
    ownerRevealed(model, caseNumber) ||
    (owned !== null && owned.player.id === viewer.id);
  const owner = shown ? owned : null;
  return {
    number: caseNumber,
    ownerId: owner?.player.id ?? null,
    ownerName: nameOf(people, owner),
    ownerFigure: figureOf(people, owner),
    ownerSteps: stepsOf(people, owner?.player.id),
    ownerRank: owner?.rank ?? null,
    opened,
    // The redaction: an unopened case's content never leaves the server.
    artifact: opened ? sealedArtifact(model, caseNumber) : null,
  };
}

/** The owners by name, alphabetical; a case number only where that case's owner is public (D103). */
function roster(model: ShowModel, people: People): RosterEntry[] {
  const entries: RosterEntry[] = [];
  for (let n = 1; n <= model.caseCount; n += 1) {
    const owner = ownerOf(model, n);
    const name = nameOf(people, owner);
    if (name !== null) {
      const caseNumber = ownerRevealed(model, n) ? n : null;
      entries.push({ name, figure: figureOf(people, owner), caseNumber });
    }
  }
  return entries.sort((a, b) => a.name.localeCompare(b.name, 'en'));
}

function foundPrize(
  model: ShowModel,
  caseNumber: number,
  artifact: Artifact,
  people: People,
): FoundPrize | null {
  const slot = model.prizeSlots.find((s) => s.slot === artifact.prizeSlot);
  if (slot === undefined) return null;
  const owner = ownerOf(model, caseNumber);
  return {
    slot: slot.slot,
    label: slot.label.trim(),
    artifact,
    caseNumber,
    ownerName: nameOf(people, owner),
    ownerFigure: figureOf(people, owner),
  };
}

/** Whether every prize's case is open: each counts from its "Open" step (CONCEPT §3.4). */
function allPrizesFound(model: ShowModel): boolean {
  const open = model.opened.filter((n) => sealedArtifact(model, n).prizeSlot !== null);
  return open.length === model.prizes.length;
}

/** The whole show after it has ended, with the secret revealed and checked. */
export function showResult(model: ShowModel, people: People = nobody): ShowResult | null {
  const { sealing, endedAt } = model;
  if (model.state !== 'ended' || sealing === null || endedAt === null) return null;
  const cases = Array.from({ length: model.caseCount }, (_, i) => {
    const owner = ownerOf(model, i + 1);
    return {
      number: i + 1,
      ownerName: nameOf(people, owner),
      ownerFigure: figureOf(people, owner),
      artifact: sealedArtifact(model, i + 1),
    };
  });
  const winners = cases
    .map((c) => foundPrize(model, c.number, c.artifact, people))
    .filter((f): f is FoundPrize => f !== null)
    .sort((a, b) => a.slot - b.slot);
  return {
    name: model.name,
    winners,
    cases,
    sealedAt: sealing.at,
    endedAt,
    commitment: sealing.commitment,
    secret: sealing.secret,
    assignment: [...sealing.assignment],
    verified: verify(sealing.assignment, sealing.secret, sealing.commitment),
  };
}

/** The conflict view with the current names and steps. */
function namedBoard(model: ShowModel, people: People): BoardCase[] {
  const named = (c: Claimant): Claimant => ({
    ...c,
    name: people(c.playerId)?.name ?? c.name,
    figure: people(c.playerId)?.figure ?? null,
    steps: stepsOf(people, c.playerId),
  });
  return board(model.claims, model.caseCount).map((b) => ({
    ...b,
    holder: b.holder === null ? null : named(b.holder),
    others: b.others.map(named),
  }));
}

/** What everybody may see. */
export function publicView(
  model: ShowModel,
  people: People = nobody,
  viewer: Viewer = ANYONE,
): PublicShowView {
  return {
    id: model.id,
    name: model.name,
    state: model.state,
    registrationOpen: model.registrationOpen,
    createdAt: model.createdAt,
    caseCount: model.caseCount,
    winnerCount: model.prizes.length,
    prizeSlots: [...model.prizeSlots],
    artifactTable: [...model.prizes, model.blank],
    cases: Array.from({ length: model.caseCount }, (_, i) =>
      caseView(model, i + 1, people, viewer),
    ),
    players: roster(model, people),
    board: model.registrationOpen ? namedBoard(model, people) : null,
    commitment: model.sealing?.commitment ?? null,
    sealedAt: model.sealing?.at ?? null,
    live: { begun: model.begun, selected: model.selected, step: model.step },
    season: SEASONS.find((s) => s === model.blank.season) ?? null,
    allPrizesFound: allPrizesFound(model),
    presentation: model.presentation,
    result: showResult(model, people),
  };
}

/** The public view plus the direction: who holds it and whom it can go to. */
export function organiserView(
  model: ShowModel,
  organisers: readonly OrganiserRef[],
  people: People = nobody,
): OrganiserView {
  const holder =
    model.holder === null
      ? null
      : { id: model.holder.id, name: people(model.holder.id)?.name ?? model.holder.name };
  return {
    show: publicView(model, people, { id: null, direction: true }),
    holder,
    organisers: [...organisers],
  };
}

/** Where one player stands: their claim, whether it holds, and their standing per case. */
export function personalView(
  model: ShowModel,
  player: { readonly id: string; readonly rank: Rank },
): PersonalView {
  const mine = currentClaims(model.claims).find((c) => c.player.id === player.id);
  const all = standings(model.claims, model.caseCount, player);
  const holds = model.registrationOpen
    ? all.some((s) => s.standing === 'yours')
    : model.owners?.some((o) => o?.player.id === player.id) === true;
  return {
    showId: model.id,
    claim: mine?.caseNumber ?? null,
    holds,
    standings: model.registrationOpen ? all : [],
  };
}
