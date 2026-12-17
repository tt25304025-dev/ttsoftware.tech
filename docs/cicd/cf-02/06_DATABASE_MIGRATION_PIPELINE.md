# 06 — Database Migration Pipeline

## Current Migrations

- `migrations/0001_business_schema.sql` (11,342 bytes)
- `migrations/0002_worker_runtime.sql` (1,409 bytes)

## Automated Validation (`scripts/ci/validate-migrations.mjs`)

1. **Ordering & Naming:** Enforces `NNNN_snake_case.sql` sequential numbering (`0001`, `0002`, ...) with no gaps or duplicates.
2. **Destructive SQL Guard:** Blocks `DROP TABLE`, `DROP DATABASE`, `TRUNCATE`, and `ALTER TABLE ... DROP COLUMN` unless explicitly annotated with `-- @allow-destructive: <reason>`.
3. **Local Execution & Idempotency:** Applies all migrations to a clean temporary local D1 state via `wrangler d1 migrations apply DB --local`, re-runs `apply` to verify idempotency, and verifies core tables (`services`, `projects`, `contact_messages`, `admin_users`, `d1_migrations`).

## Deployment & Rollback Safety

- **Staging (`deploy-staging.yml`):** Runs `wrangler d1 migrations apply DB --config wrangler.cicd.jsonc --env staging --remote` before Worker deploy.
- **Production (`deploy-production.yml`):**
  - Requires `d1_backup_confirmed == true` in `workflow_dispatch`.
  - Runs `wrangler d1 time-travel info DB --config wrangler.cicd.jsonc --env production` to record the pre-migration restore bookmark.
  - Worker rollback (`wrangler rollback`) **does not** revert D1 schema/data. Database recovery uses D1 Time Travel (`wrangler d1 time-travel restore DB --timestamp=<bookmark>`).
  - All schema changes should be backward-compatible (expand-and-contract) so an older Worker version remains compatible during rollback.
