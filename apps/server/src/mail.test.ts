/**
 * @file   apps/server/src/mail.test.ts
 * @brief  Tests which relays the SMTP transport takes without TLS (D209).
 *
 * Responsibility: a loopback relay keeps the plain connection of today; any other host requires TLS.
 * Depends on:     vitest, ./mail.js
 */
import { describe, expect, it } from 'vitest';

import { transportOptions } from './mail.js';

const options = (host: string) => transportOptions({ host, port: 25, from: 'game@example.org' });

describe('the SMTP transport (D209)', () => {
  it.each(['127.0.0.1', '127.1.2.3', 'localhost', 'LOCALHOST', '::1', '[::1]'])(
    'keeps the plain connection for the loopback relay %s',
    (host) => {
      expect(options(host)).toEqual({ host, port: 25, secure: false, requireTLS: false });
    },
  );

  it.each(['mail.example.org', '10.0.0.5', '192.168.1.2', '128.0.0.1', 'localhost.example.org'])(
    'requires TLS for the relay %s',
    (host) => {
      expect(options(host).requireTLS).toBe(true);
    },
  );
});
