# Database Development & D1 Migration Guide

## Three-Tier Data Strategy

1. **Local Development Data**: Disposable SQLite/D1 fixtures in `.wrangler/state/v3/d1`, seeded deterministically by `pnpm run seed:dev` (`scripts/seed-dev.mjs`).
2. **Staging Data**: Shared synthetic/approved demonstration content in `ttsoftware-cf01-staging-db`.
3. **Production Data**: Real business and customer records. Never synchronized through GitHub.

## Creating a New D1 Migration

1. Add a sequentially numbered file in `migrations/`, e.g. `migrations/0004_add_example_column.sql`.
2. Naming rule enforced by CI: `NNNN_snake_case.sql` (zero-padded 4-digit index, no gaps).
3. Avoid destructive statements (`DROP TABLE`, `TRUNCATE`, `ALTER TABLE ... DROP COLUMN`). If strictly required, annotate with `-- @allow-destructive: <reason>`.
4. Validate locally before committing:
   ```bash
   node scripts/ci/validate-migrations.mjs
   ```
   This applies all migrations to a clean isolated D1 state, re-applies them to verify idempotency, and checks required tables.

## Resetting Only Your Local Disposable Database

To wipe `.wrangler/state/v3/d1` and re-apply all migrations + synthetic seed data:
```bash
pnpm run db:reset:local
```
This never touches staging or production databases.

## Code vs CMS Content

- **Source code & schema changes**: Committed to Git -> PR -> CI -> Staging deploy.
- **CMS content changes**: Edited in the Admin Dashboard (`/admin`) on staging or production; stored in D1, not Git.
