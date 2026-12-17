# 06 — Database QA Report

## 1. Schema & Migrations

- **Migrations**: `0001_business_schema.sql` (22 business tables), `0002_worker_runtime.sql` (indexes + `worker_rate_limits`, `worker_admin_sessions`, `inquiry_replies`), `0003_public_editorial.sql` (bilingual & editorial columns + unique indexes).
- **Idempotency**: Verified via `node scripts/ci/validate-migrations.mjs` (3 migrations applied cleanly and re-applied idempotently; 26 tables verified locally).
- **Staging D1**: `ttsoftware-cf01-staging-db` (`034ab7cc-09ed-4af9-9f22-018f5d2e82de`) in `APAC`, `274 kB`, `25` application tables.

## 2. Integrity, Indexes & Backup

| Control | Status | Verification |
|---|---|---|
| Parameterized queries | **PASS** | All D1 queries use `db.prepare(sql).bind(...values)` via `src/db/repository.ts` |
| Foreign-key integrity | **PASS** | `service_project`, `faq_service`, `projects.client_id`, `inquiry_replies.message_id` (`ON DELETE CASCADE`); deleting referenced parent returns `409` |
| Unique constraints | **PASS** | `uk_admin_users_username`, `uk_admin_users_email`, `uk_global_stats_stat_key`, `uk_projects_slug`, `uk_services_slug`, `uk_site_settings_key`, `uk_social_platform`, `ux_navbar_menu_slot` |
| Query indexes | **PASS** | Composite indexes for public lists (`idx_services_public_order`, `idx_projects_public_order`, `idx_team_public_order`, `idx_faq_public_order`, `idx_hero_public_page`), `idx_inquiry_duplicate`, `idx_inquiry_replies_message` |
| Transactions / Atomicity | **PASS** | `db.batch()` used for `solutionsCatalogue`, `services/related/:id`, `settings/save`, `allowAttempt`, `reply`, and session rotation |
| Backup & recovery | **PASS** | D1 Time Travel (7 days) supported natively on Cloudflare D1; external git/source backup verified at `backups/cf-11-baseline/` |
