# 19 — CF-12 Performance Optimization Handover

## 1. Top Optimization Opportunities

1. **Deduplicate & Offload Large Media (>5 MiB) from Workers Static Assets**:
   - Remove `sl-last.webm` (`17.42 MiB`) and `last-samu-alpha.webm` (`14.99 MiB`) from `src/main/resources/static/` once confirmed served exclusively from R2 `static/`.
   - Migrate `sl-last-ios-v2.webp` (`6.39 MiB`) and `sl-last-ios.webp` (`5.75 MiB`) to R2 `static/` and add them to `src/storage/media.ts` + `wrangler.jsonc` `run_worker_first` (or re-encode with owner approval).
   - **Impact**: Reduces Workers Static Assets size by `44.55 MiB` (~28% reduction) and speeds up Wrangler deployments.
2. **Optimize `documentMetadata` (`src/services/document-metadata.ts`)**:
   - Currently runs a D1 query on `site_settings` on **every** HTML page request (`/` and `/*.html`) before deciding whether to pass through to `ASSETS`.
   - **Recommendation**: Add short-TTL Edge Cache (`caches.default`) or KV/in-memory isolate cache for `seo_*` settings (invalidated or 60s TTL) to reduce D1 read queries and Worker CPU time on static HTML hits.
3. **Cache Public Read-Only APIs at Edge (Short TTL)**:
   - `/api/solutions-catalogue`, `/api/services`, `/api/projects`, `/api/team`, `/api/process-steps`, `/api/settings` currently return `Cache-Control: no-store` and hit D1 on every page load.
   - **Recommendation**: Evaluate short `stale-while-revalidate` or Cache API with Admin-write purge if traffic grows toward free-tier limits.
4. **Vitest `isolate: false` Optimization**:
   - Vitest reported ~300ms per-worker startup across 6 files; enabling `isolate: false` or shared worker pool can trim CI test runtime.
