type CacheEntry = { value: unknown; expires: number; version: number };
type DbCache = { version: number; entries: Map<string, CacheEntry> };

const stores = new WeakMap<D1Database, DbCache>();

function storeFor(db: D1Database): DbCache {
  let cache = stores.get(db);
  if (!cache) {
    cache = { version: 0, entries: new Map() };
    stores.set(db, cache);
  }
  return cache;
}

export async function cachedQuery<T>(
  db: D1Database,
  key: string,
  ttlMs: number,
  loader: () => Promise<T>,
): Promise<T> {
  const store = storeFor(db);
  const now = Date.now();
  const hit = store.entries.get(key);
  if (hit && hit.version === store.version && hit.expires > now) {
    return hit.value as T;
  }
  const versionAtStart = store.version;
  const value = await loader();
  if (store.version === versionAtStart) {
    if (store.entries.size >= 200) store.entries.clear();
    store.entries.set(key, { value, expires: Date.now() + ttlMs, version: versionAtStart });
  }
  return value;
}

export function invalidatePublicCache(db: D1Database) {
  const store = storeFor(db);
  store.version++;
  store.entries.clear();
}
