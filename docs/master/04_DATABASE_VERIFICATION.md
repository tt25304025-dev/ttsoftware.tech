# 04 — Database Verification

- **Migrations:**
  - `0001_business_schema.sql`
  - `0002_worker_runtime.sql`
  - `0003_public_editorial.sql`
- **Staging D1 (`ttsoftware-cf01-staging-db`, `034ab7cc-09ed-4af9-9f22-018f5d2e82de`):**
  - Applied `0003_public_editorial.sql` remotely (25 commands in 8.24 ms).
  - Local migrations validated via `scripts/ci/validate-migrations.mjs` and Vitest runtime tests.
  - Real customer data is never uploaded to staging.
