/**
 * @file   apps/web/src/stage/ownerRule.ts
 * @brief  When a case's owner may be shown: the one rule every screen reads (D103, D104).
 *
 * Responsibility: an owner is secret until their case has reached its Owner step; from then on the
 *                 name is shown to everyone, and it stays shown. The viewer's own case reads
 *                 "Yours" before that, to the owner alone. The server already withholds the owner
 *                 of another's case from a player's view (`publicView` in `@sc/domain`); this rule is the screens' half, which also covers the direction holder's view, where
 *                 the server keeps every owner (the direction always saw them).
 * Depends on:     @sc/contracts (types and `ownerText`)
 */
import { ownerText, type CaseView, type Me, type PublicShowView, type Step } from '@sc/contracts';

/** What a screen writes beside a case: the words, and the website steps that go with a name. */
export interface OwnerLabel {
  readonly text: string;
  readonly steps: readonly Step[];
}

/** Whether the case has reached its Owner step (or the show has ended): its owner is public. */
export function ownerRevealed(show: PublicShowView, c: CaseView): boolean {
  if (show.state === 'ended') return true;
  if (!c.opened) return false;
  return show.live.selected !== c.number || show.live.step === 'owner';
}

/** Whether the signed-in player owns the case. */
export function isOwnCase(c: CaseView, me: Me | null): boolean {
  return me !== null && me.role === 'player' && c.ownerId === me.id;
}

/** The case the signed-in player owns, if the view tells them (their own case is always whole). */
export function ownCaseOf(show: PublicShowView, me: Me | null): CaseView | undefined {
  return show.cases.find((c) => isOwnCase(c, me));
}

/** The owner as a screen shows it beside the case: the name, "Yours", or nothing (still secret). */
export function ownerLabel(show: PublicShowView, c: CaseView, me: Me | null): OwnerLabel | null {
  if (ownerRevealed(show, c)) return { text: ownerText(c.ownerName), steps: c.ownerSteps };
  return isOwnCase(c, me) ? { text: 'Yours', steps: [] } : null;
}
