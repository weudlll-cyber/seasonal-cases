/**
 * @file   apps/web/src/lib/roleText.ts
 * @brief  The role as an account is described in words.
 *
 * Responsibility: one text for the account chip of the header and the account page, so neither
 *                 reaches into the other's module (audit webrest-07).
 * Depends on:     @sc/contracts (types)
 */
import type { Me } from '@sc/contracts';

/** The role as an account is described: "player · rank 2", "player" (no rank yet, D137), "organiser". */
export function roleText(me: Me): string {
  return me.role === 'player' && me.rank > 0 ? `player · rank ${String(me.rank)}` : me.role;
}
