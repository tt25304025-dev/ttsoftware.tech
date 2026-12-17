# 16. Performance and Cost (CF-15)

## Bundle & Cloudflare Limits
- **Worker Bundle:** `979.25 KiB` uncompressed / `176.09 KiB` gzip (well within Cloudflare Workers limits).
- **Static Assets:** `298` files (`161.40 MiB` total); 4 large hero media files (>5 MiB) served via R2 with `ASSETS` fallback.
- **D1 & Cache Efficiency:**
  - `documentMetadata()` batches settings + Home FAQ queries via `Promise.all` only on HTML document requests.
  - `solutionsCatalogue()` uses a single `db.batch()` of 4 queries.
  - `editorialRequests` deduplicates concurrent in-flight API calls without retaining stale resolved promises.
  - Tab-return `visibilitychange` refresh is debounced to at most once every 30 seconds (no background polling loops), keeping D1 reads and Worker invocations well within the existing Cloudflare plan.
