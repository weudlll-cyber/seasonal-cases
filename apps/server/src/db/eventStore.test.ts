/**
 * @file   apps/server/src/db/eventStore.test.ts
 * @brief  Tests the event log's behaviour when a write fails (D209), without a database.
 *
 * Responsibility: after one failed INSERT the store is broken: the rows queued behind it are
 *                 not written (no hole), a later append is refused and changes nothing, `flush`
 *                 rejects and `healthy()` is false; the rows written before stay as they were.
 * Depends on:     vitest, ./eventStore.js, ./pool.js (type), @sc/domain (type)
 */
import type { ShowEvent } from '@sc/domain';
import { describe, expect, it } from 'vitest';

import { EventLogBroken, pgEventStore } from './eventStore.js';
import type { DbPool } from './pool.js';

const KEY = Buffer.alloc(32, 7);
const event = (by: string): ShowEvent => ({
  type: 'registrationOpened',
  at: '2026-12-26T10:00:00.000Z',
  by,
});

// A pool that holds no rows at start and refuses the INSERT of the given sequence number.
function fakePool(refuseSeq: number): { pool: DbPool; written: number[] } {
  const written: number[] = [];
  const query = (sql: string, params?: unknown[]): Promise<{ rows: unknown[] }> => {
    if (!sql.startsWith('INSERT')) return Promise.resolve({ rows: [] });
    const seq = Number((params ?? [])[1]);
    if (seq === refuseSeq) return Promise.reject(new Error('the database refused the write'));
    written.push(seq);
    return Promise.resolve({ rows: [] });
  };
  return { pool: { query } as unknown as DbPool, written };
}

describe('the event log after a failed write (D209)', () => {
  it('refuses later appends, drops the queued rows, rejects flush and is not healthy', async () => {
    const { pool, written } = fakePool(1);
    const errors: unknown[] = [];
    const store = await pgEventStore(pool, KEY, (e) => errors.push(e));
    expect(store.healthy()).toBe(true);

    store.append('show-1', [event('a')]); // seq 0: written
    store.append('show-1', [event('b')]); // seq 1: the INSERT fails
    store.append('show-1', [event('c')]); // seq 2: queued behind it, must not be written
    await expect(store.flush()).rejects.toBeInstanceOf(EventLogBroken);

    expect(errors).toHaveLength(1);
    expect(store.healthy()).toBe(false);
    expect(written).toEqual([0]);

    expect(() => {
      store.append('show-1', [event('d')]);
    }).toThrow(EventLogBroken);
    await expect(store.flush()).rejects.toBeInstanceOf(EventLogBroken);
    // The refused append changed nothing: the memory still holds the three accepted ones.
    expect(store.loadAll().get('show-1')).toHaveLength(3);
    expect(written).toEqual([0]);
    expect(errors).toHaveLength(1);
  });

  it('stays healthy and writes in order while every write succeeds', async () => {
    const { pool, written } = fakePool(-1);
    const store = await pgEventStore(pool, KEY, () => undefined);
    store.append('show-1', [event('a'), event('b')]);
    store.append('show-2', [event('c')]);
    await store.flush();
    expect(store.healthy()).toBe(true);
    expect(written).toEqual([0, 1, 0]);
  });
});
