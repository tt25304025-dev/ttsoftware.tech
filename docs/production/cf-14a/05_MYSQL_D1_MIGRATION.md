# 05 — MySQL to D1 Migration Rehearsal

## 1. Existing Tooling & Schema Verification

- **Tooling**: `scripts/migrate-mysql.mjs` connects to a loopback MySQL restore (`127.0.0.1:$CF01_MYSQL_PORT`, `utf8mb4`) inside a `REPEATABLE READ` + `WITH CONSISTENT SNAPSHOT, READ ONLY` transaction.
- **Safety Checks**: Rejects unexpected tables, column drift against `migrations/0001_business_schema.sql`, `LONGLONG` values exceeding JS safe integers, and SQL statements >100 KB. Preserves IDs, `sqlite_sequence`, foreign keys, `utf8mb4`/Japanese text, and timestamps.
- **D1 Migrations Tested**: `node scripts/ci/validate-migrations.mjs` applied all 4 migrations (`0001_business_schema.sql`, `0002_worker_runtime.sql`, `0003_public_editorial.sql`, `0004_performance_indexes.sql`) to an isolated local D1 database and verified idempotency and all **26 tables** (`PASS`).

## 2. Rehearsal Status & Credential Handling

- **Local Backup Restore Test**: `staging-d1-export.sql` restored cleanly into an isolated SQLite DB (`25` tables, `PRAGMA integrity_check = ok`, `0` FK violations).
- **Live Production MySQL Export**: **BLOCKED** — Awaiting owner-provided `mysqldump --single-transaction` from the live `ttsoftware.tech` MySQL server.
- **Credential Redaction**: Legacy `admin_users` BCrypt password hashes and `email_settings` encrypted SMTP material must **not** be reused; production uses Cloudflare Access + Resend. Real customer `contact_messages` must never be uploaded to staging.

## 3. Zero-Loss Cutover Strategy

1. Enable a brief **read-only / maintenance freeze** on the original Spring Boot contact form (or capture delta `contact_messages` after cutover).
2. Take final `mysqldump --single-transaction` and convert via `scripts/migrate-mysql.mjs`.
3. Import into `ttsoftware-cf01-prod-db` and run `verify` reconciliation (row counts, SHA-256 checksums, `sqlite_sequence`, `PRAGMA foreign_key_check`).
4. Cut over DNS; then re-check origin MySQL `contact_messages` for any in-flight inquiries received during DNS propagation and replay them into D1 if needed.
