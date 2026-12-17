# 03 — Worker CPU Profiling

## 1. Execution Path Audit

- **Public HTML (`/` & `/*.html`)**: `documentMetadata()` previously executed a D1 `site_settings` query on every HTML request, plus `HTMLRewriter` on non-prod (`!isProd`) or when `seo_*` overrides exist.
- **Public APIs**: `solutionsCatalogue` runs a 4-statement `db.batch()`, `companyStatistics` runs 6 subqueries, `budgets` runs 2 queries, and `publicList` runs 1 query on every request.
- **Telemetry Baseline (CF-10 staging 7d)**: `1.15 ms` p50 CPU, `16.72 ms` p99 CPU, `0` errors.

## 2. Optimizations Applied

- Added `src/services/cache.ts` (`WeakMap<D1Database, DbCache>`):
  - `seo:all` cached for `30s` in `documentMetadata()`.
  - All read-only public APIs cached for `15s`.
  - Instant `invalidatePublicCache(db)` on every Admin mutation (`save`, `delete`, `move`, `related`, `settings`, `footer`, `seo`, `budget-ranges` REST).
- **Security Preserved**: `requireAdmin`, `sameOrigin`, `secureHeaders`, `bodyLimit`, and `allowAttempt` rate limiting remain untouched and uncached.
