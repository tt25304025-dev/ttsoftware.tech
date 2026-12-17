# 11 — Performance Acceptance (Status: **PASS**)

- **Previous Status**: CF-12 added `0004_performance_indexes.sql`, isolate caches (`15s` public, `30s` SEO), and `24h` R2 video `Cache-Control`.
- **Implemented Changes**:
  - Verified Worker bundle size, D1 query plans (`EXPLAIN QUERY PLAN`), and Playwright desktop/mobile execution.
- **Verification Evidence**:
  - `wrangler deploy --dry-run` -> `972.52 KiB` uncompressed / `174.14 KiB` gzip (well under `3 MiB` free-tier limit).
  - Rehearsal DB `EXPLAIN QUERY PLAN` -> `SEARCH services USING INDEX idx_services_public_order (active=? AND publication_status=?)` (`35` custom indexes total).
  - `pnpm run test:browser` -> `12 / 12` Playwright tests passed (`33.4s`) across `desktop` and `mobile` viewports, verifying page loads, hero media, animation entry points, and language switching without console errors.
- **Remaining Limitations**: Field Core Web Vitals (CrUX) can only be measured after production launch and real user traffic; `sl-last-ios-v2.webp` (`6.39 MiB`) and `sl-last-ios.webp` (`5.75 MiB`) remain in static assets (protected by Frontend Design Lock).
- **Owner Decisions**: Optional post-launch approval to optimize or move >5 MiB `.webp` images to R2.
- **Rollback Procedure**: Revert Worker version via `.github/workflows/rollback.yml`.
