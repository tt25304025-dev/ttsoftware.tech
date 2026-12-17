# 01 — CF-12 Final Acceptance Review

## 1. Performance Reports Reviewed (`docs/performance/cf-12/`)

All 20 CF-12 performance reports (`00_MASTER_PERFORMANCE_REPORT.md` through `19_CF13_SEO_HANDOVER.md`) were reviewed against the live codebase (`src/services/cache.ts`, `src/services/document-metadata.ts`, `src/storage/media.ts`, `migrations/0004_performance_indexes.sql`).

### Verified Before/After Metrics (Local `wrangler dev` & Playwright/CDP Lab Proxies)
- **HTML & API Latency (30-req local sequential)**:
  - `/`: p95 `67.60 ms` -> `39.30 ms` (**-41.9%**); p99 `84.95 ms` -> `80.96 ms` (**-4.7%**).
  - `/solutions.html`: p99 `38.06 ms` -> `20.12 ms` (**-47.1%**).
  - `/api/solutions-catalogue`: p95 `18.32 ms` -> `13.81 ms` (**-24.6%**); p99 `19.68 ms` -> `14.60 ms` (**-25.8%**).
- **D1 Query Plans**: 8 composite/covering indexes eliminated all 5 `SCAN ... USE TEMP B-TREE FOR ORDER BY` plans; warm isolate hits execute `0` D1 queries.
- **Core Web Vitals (Lab Proxies, Desktop Unthrottled)**:
  - `/`: FCP `552 ms`, LCP `2964 ms`, CLS `0.0354`, TBT `344 ms` (constrained by protected hero video & large PNGs).
  - `/solutions.html`, `/process.html`, `/about.html`, `/contact.html`: LCP `384–520 ms`, CLS `0–0.0005`, TBT `0–77 ms`.
- **Mobile Network Emulation (`/`)**: Fast 4G LCP `9288 ms` / TBT `2133 ms`; Slow 4G LCP `34348 ms` / TBT `2306 ms` (dominated by `3.4–3.8 MB` initial media transfer).
- **Live Cloudflare Worker CPU (CF-10 7-day staging telemetry)**: `1.15 ms` p50 CPU, `16.72 ms` p99 CPU, `0` errors. *(Distinguished from local `wrangler dev` IPC latency.)*
- **Remaining Bottlenecks**: Uncompressed background PNGs (`88.55 MB`), >5 MiB WebPs (`sl-last-ios-v2.webp`, `sl-last-ios.webp`), `.woff` fonts, and `/` JS/hero video startup TBT — all deferred pending owner approval per Phase 02 frontend protection.

## 2. Isolate-Scoped Cache & Media Policy Audit

| Check | Status | Verified Behavior |
|---|---|---|
| **Cross-isolate cache consistency** | **Verified (Eventually Consistent)** | `src/services/cache.ts` uses an in-memory `WeakMap<D1Database, DbCache>` per Worker isolate. `invalidatePublicCache(db)` clears **only the local isolate**; other edge isolates retain stale entries until TTL expiry. **Do not** describe invalidation as globally instantaneous. |
| **Maximum stale-content duration** | **Verified** | **`15 seconds`** for read-only public APIs (`/api/solutions-catalogue`, `/api/services`, `/api/settings`, etc.); **`30 seconds`** for `seo:all` in `documentMetadata()`. |
| **Concurrent Admin publish/unpublish** | **Verified** | Within an isolate, `versionAtStart === store.version` prevents an in-flight read from writing stale data after an Admin mutation increments `store.version`. |
| **Hidden & draft content protection** | **Verified** | Admin routes (`/admin/*`, `/api/admin/*`) bypass `cachedQuery`. Public queries filter `active = 1`, `publication_status = 'PUBLISHED'`, `public_visible = 1` before caching and return `Cache-Control: no-store`. |
| **24h video caching & SWR** | **Verified** | Static R2 videos (`/new.mp4`, `/new.mov`, `/sl-last.webm`, `/last-samu-alpha.webm`) serve `Cache-Control: public, max-age=86400, stale-while-revalidate=604800` with `ETag` / `Last-Modified`. Replacement under the same key can serve stale bytes up to `24h` (plus 1 SWR revalidation) unless versioned. |
