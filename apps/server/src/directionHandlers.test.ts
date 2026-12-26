/**
 * @file   apps/server/src/directionHandlers.test.ts
 * @brief  A direction command that throws is answered and logged, never left as a rejection.
 *
 * Responsibility: the guard every direction message passes (D209): the broken event log, any
 *                 other error and the normal case each end in one ack.
 * Depends on:     vitest, ./directionHandlers.js, ./db/eventStore.js
 */
import type { ShowService } from '@sc/application';
import type { Ack, Me } from '@sc/contracts';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { EventLogBroken } from './db/eventStore.js';
import { directionHandlers, type Seat } from './directionHandlers.js';

type Handler = (request: unknown, ack: (a: Ack) => void) => void;

const organiser = { id: 'o1', name: 'Olga', role: 'organiser' } as unknown as Me;

// Sends one `direction:select` through the guard and waits for its ack.
async function select(act: () => never | { ok: true }): Promise<{ ack: Ack; logged: unknown[] }> {
  const handlers = new Map<string, Handler>();
  const socket = { on: (event: string, h: Handler) => handlers.set(event, h), disconnect: vi.fn() };
  const logged: unknown[] = [];
  const seat: Seat = {
    current: () => Promise.resolve({ me: organiser, ended: false }),
    log: (error) => logged.push(error),
  };
  const shows = { select: act } as unknown as ShowService;
  directionHandlers(
    socket as never,
    seat,
    () => shows,
    () => [],
  );
  const ack = await new Promise<Ack>((resolve) => {
    handlers.get('direction:select')?.({ showId: 's1', caseNumber: 1 }, resolve);
  });
  return { ack, logged };
}

describe('the direction guard when a command throws (D209)', () => {
  const rejections: unknown[] = [];
  const onRejection = (reason: unknown): void => {
    rejections.push(reason);
  };
  process.on('unhandledRejection', onRejection);
  afterEach(() => {
    rejections.length = 0;
  });

  const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 20));

  it('answers the broken event log with its message and logs it once', async () => {
    const broken = new EventLogBroken();
    const { ack, logged } = await select(() => {
      throw broken;
    });
    await settle();
    expect(ack).toEqual({ ok: false, error: broken.message });
    expect(logged).toEqual([broken]);
    expect(rejections).toEqual([]);
  });

  it('answers any other error generally and logs it once', async () => {
    const other = new Error('secret detail');
    const { ack, logged } = await select(() => {
      throw other;
    });
    await settle();
    expect(ack).toEqual({ ok: false, error: 'the server could not do that, try again' });
    expect(logged).toEqual([other]);
    expect(rejections).toEqual([]);
  });

  it('answers a normal command as before and logs nothing', async () => {
    const { ack, logged } = await select(() => ({ ok: true }));
    await settle();
    expect(ack).toEqual({ ok: true });
    expect(logged).toEqual([]);
    expect(rejections).toEqual([]);
  });
});
