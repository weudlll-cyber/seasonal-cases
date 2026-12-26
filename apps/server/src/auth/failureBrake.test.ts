/**
 * @file   apps/server/src/auth/failureBrake.test.ts
 * @brief  Tests sign-in's brake over the kit's `FailureBrake`: the owner's numbers (D55) and its
 *         three keys. The counting itself (window, idle keys, a full map) is the kit's own tests'.
 */
import { describe, expect, it } from 'vitest';

import { SIGN_IN_BRAKE, SignInBrake } from './failureBrake.js';

const WINDOW = 15 * 60_000;

describe('sign-in’s brake (D55)', () => {
  it('holds the owner’s numbers: 20 per pair, 100 per account, 20 per address, 15 minutes', () => {
    expect(SIGN_IN_BRAKE).toEqual({ pair: 20, account: 100, address: 20, windowMs: WINDOW });
  });

  it('brakes the pair at 20, the account everywhere at 100, the address at 20', () => {
    const brake = new SignInBrake(() => 0);
    const wrong = (account: string, address: string) => brake.reserve(account, address)?.failed();
    // Whether a try may start, without keeping its places.
    const free = (account: string, address: string): boolean => {
      const attempt = brake.reserve(account, address);
      attempt?.passed();
      return attempt !== null;
    };
    for (let i = 0; i < 20; i += 1) wrong('x', 'a');
    expect(free('x', 'a')).toBe(false);
    expect(free('x', 'b')).toBe(true);
    expect(brake.addressBraked('a')).toBe(true);
    expect(brake.addressBraked('b')).toBe(false);
    for (let i = 0; i < 80; i += 1) wrong('x', `c${String(i % 10)}`);
    expect(free('x', 'b')).toBe(false);
    expect(free('y', 'b')).toBe(true);
  });
});
