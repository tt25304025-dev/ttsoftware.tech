import { describe, expect, test } from 'vitest';
import { cachedQuery, invalidatePublicCache } from '../src/services/cache';

describe('Isolate public cache & Admin invalidation', () => {
  test('serves cache hits without re-querying and invalidates immediately on Admin write', async () => {
    const db = {} as D1Database;
    let loads = 0;
    const loader = async () => ({ count: ++loads });

    expect(await cachedQuery(db, 'api:services:', 15_000, loader)).toEqual({ count: 1 });
    expect(await cachedQuery(db, 'api:services:', 15_000, loader)).toEqual({ count: 1 });
    expect(loads).toBe(1);

    invalidatePublicCache(db);
    expect(await cachedQuery(db, 'api:services:', 15_000, loader)).toEqual({ count: 2 });
    expect(loads).toBe(2);
  });

  test('invalidation mid-flight prevents stale write-back', async () => {
    const db = {} as D1Database;
    let release!: () => void;
    const gate = new Promise<void>(r => { release = r; });

    const pending = cachedQuery(db, 'api:test', 15_000, async () => {
      await gate;
      return 'stale-value';
    });
    invalidatePublicCache(db);
    release();
    expect(await pending).toBe('stale-value');

    // Subsequent call must NOT see 'stale-value'
    expect(await cachedQuery(db, 'api:test', 15_000, async () => 'fresh-value')).toBe('fresh-value');
  });
});
