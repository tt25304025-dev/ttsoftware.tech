# 04 — D1 Query Optimization

## 1. Original Bottleneck & Root Cause

`EXPLAIN QUERY PLAN` across all 16 primary D1 queries revealed:
- **5 public list queries** (`home_success_stories`, `budget_ranges`, `technologies`, `process_steps`, `navbar_items`) performed `SCAN <table> | USE TEMP B-TREE FOR ORDER BY` because `0002_worker_runtime.sql` only indexed `services`, `projects`, `team_members`, `faq_items`, and `hero_sections`.
- **Repeated `seo_*` queries**: `documentMetadata()` queried `site_settings` on every HTML page request (`/`, `/*.html`).

## 2. Exact Changes

- Added [0004_performance_indexes.sql](file:///c:/Users/Thushan/Desktop/Thushan/TechTitans%20New/ttsoftware.tech/migrations/0004_performance_indexes.sql):
  - `idx_home_success_stories_public_order (active, display_order, id)`
  - `idx_budget_ranges_public_order (active, display_order, id)`
  - `idx_technologies_public_order (active, display_order, id)`
  - `idx_process_steps_public_order (active, display_order, id)`
  - `idx_navbar_items_public_order (active, parent_id, display_order, id)`
  - `idx_global_stats_public_order (active, display_order, id)`
  - `idx_testimonials_public_order (active, display_order, id)`
  - `idx_media_files_path (file_path)`
- Added isolate-level caching for `seo:all` (`30s` TTL) in `documentMetadata()` and public read-only APIs (`15s` TTL) in `src/services/cache.ts`, with instant invalidation on Admin writes.

## 3. After-Optimization `EXPLAIN QUERY PLAN`

All 5 previously scanning queries now resolve via index:
- `home_success_stories`: `SEARCH home_success_stories USING INDEX idx_home_success_stories_public_order (active=?)`
- `budget_ranges`: `SEARCH budget_ranges USING INDEX idx_budget_ranges_public_order (active=?)`
- `technologies`: `SEARCH technologies USING INDEX idx_technologies_public_order (active=?)`
- `process_steps`: `SEARCH process_steps USING INDEX idx_process_steps_public_order (active=?)`
- `navbar_items`: `SEARCH navbar_items USING INDEX idx_navbar_items_public_order (active=? AND parent_id=?)`

## 4. Rollback Procedure

Remove `0004_performance_indexes.sql` or execute `DROP INDEX IF EXISTS ...` (indexes are non-destructive and forward-compatible).
