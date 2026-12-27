/**
 * @file   apps/server/src/addressLimit.test.ts
 * @brief  Tests what a limit counts a request by, and the per-address budget.
 *
 * Responsibility: an address counts by the kit's key; text that is no address counts under one shared key;
 *                 a budget refuses with a 429 once used.
 * Depends on:     vitest, ./addressLimit.js, ./http.js
 */
import { describe, expect, it } from 'vitest';

import { addressLimit, countedBy } from './addressLimit.js';
import { Refusal } from './http.js';

describe('countedBy', () => {
  it('counts an IPv4 address as itself, also when written as IPv6', () => {
    expect(countedBy('203.0.113.9')).toBe('203.0.113.9');
    expect(countedBy('::ffff:203.0.113.9')).toBe('203.0.113.9');
  });

  it('counts an IPv6 address by its /64', () => {
    expect(countedBy('2001:0db8:00aa:00bb:ffff:1:2:3')).toBe(countedBy('2001:db8:aa:bb::1'));
    expect(countedBy('2001:db8:aa:bc::1')).not.toBe(countedBy('2001:db8:aa:bb::1'));
  });

  it('counts text that is no address under one shared key, never as unlimited', () => {
    expect(countedBy('not an address')).toBe(countedBy(''));
  });
});

describe('addressLimit', () => {
  it('refuses with a 429 once the budget of an address is used', () => {
    const take = addressLimit(2);
    take('203.0.113.9');
    take('203.0.113.9');
    expect(() => {
      take('203.0.113.9');
    }).toThrow(Refusal);
    expect(() => {
      take('203.0.113.10');
    }).not.toThrow();
  });
});
