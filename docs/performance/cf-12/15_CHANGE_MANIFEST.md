# 15 — Change Manifest

| File | Change | Reason | Visual Impact |
|---|---|---|---|
| `migrations/0004_performance_indexes.sql` | Added 8 composite/covering D1 indexes | Eliminate `SCAN ... USE TEMP B-TREE FOR ORDER BY` on 5 public list queries + index `media_files.file_path` | None |
| `src/services/cache.ts` | Added `WeakMap<D1Database>` TTL cache + `invalidatePublicCache()` | Eliminate repeated D1 reads for `seo_*` and read-only public APIs with instant Admin invalidation | None |
| `src/services/document-metadata.ts` | Cached `seo:all` (`30s` TTL) | Eliminate D1 query on every public HTML page load | None |
| `src/routes/public.ts` | Cached read-only public APIs (`15s` TTL) | Reduce D1 reads and Worker CPU on burst traffic | None |
| `src/routes/admin.ts` | Called `invalidatePublicCache(c.env.DB)` on mutations | Guarantee zero stale editorial content after Admin edits | None |
| `src/storage/media.ts` | Raised static R2 video `Cache-Control` to `max-age=86400, stale-while-revalidate=604800` | Improve warm-cache video startup and reduce R2 Class B reads | None |
| `tests/cache-invalidation.test.ts` | Added unit tests for cache hit, invalidation, and mid-flight race safety | Regression protection | None |
