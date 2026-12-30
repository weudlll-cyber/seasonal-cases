/**
 * @file   apps/server/src/addressLimit.ts
 * @brief  The budgets per visitor's address: sign-ins 20 a minute, claims 300 a minute, each its
 *         own.
 *
 * Responsibility: DECISIONS D45 (in place of D37's one shared 60). The kit's RateLimiter, keyed
 *                 by the kit's `rateLimitKey` (IPv4 address, IPv6 /64), checked beside each route's own
 *                 limits (20 claims a minute per player; sign-in's brake against guessing in
 *                 front of its cap, D48, ./localRoutes.ts), so many accounts from one network
 *                 cannot add their allowances up. Claims and sign-ins each have their own
 *                 budget, and the one never uses up the other. One of each per server
 *                 (./app.ts); a refusal is 429 with one sentence.
 * Depends on:     @seasonal/kit/server, ./http.js, ./timeUnits.js
 */
import { RateLimiter, rateLimitKey } from '@seasonal/kit/server';

import { Refusal } from './http.js';
import { MINUTE } from './timeUnits.js';

export const SIGN_IN_ADDRESS_LIMIT = 20;
export const CLAIM_ADDRESS_LIMIT = 300;
const ADDRESS_LIMIT_TEXT = 'too many requests from your network, wait a minute';
const NO_ADDRESS = 'no-address';

/**
 * What every limit counts a request by: the kit's key of the address (an IPv4 address, an IPv6 /64). A request whose
 * address is no address counts under one shared key, never unlimited (kit HANDBOOK, "Addresses a game stores or counts").
 */
export const countedBy = (ip: string): string => rateLimitKey(ip) ?? NO_ADDRESS;

/** Throws a 429 once the address has used its budget. */
export type AddressLimit = (ip: string) => void;

/** A budget of `limit` requests a minute per address. */
export function addressLimit(limit: number): AddressLimit {
  const limiter = new RateLimiter({ limit, windowMs: MINUTE });
  return (ip) => {
    if (!limiter.take(countedBy(ip)).allowed) throw new Refusal(429, ADDRESS_LIMIT_TEXT);
  };
}
