# Release and Rollback Guide

## Production Release Protection

Production deployment (`.github/workflows/deploy-production.yml`) is **manual-only** (`workflow_dispatch`) and enforces:
1. `d1_backup_confirmed == true` input gate.
2. `production` GitHub environment approval.
3. `validate-wrangler-env.mjs --env production --strict-ids --require-credentials` (blocks placeholder IDs).
4. Full `typecheck`, `pnpm test`, `validate-migrations.mjs`, `build`, and `check-cloudflare-limits.mjs`.
5. D1 Time Travel bookmark check before applying migrations.
6. Post-deployment smoke tests against `PRODUCTION_URL`.

## Worker Rollback Procedure

Code rollback reverts the Cloudflare Worker version; it does **not** automatically revert D1 database data or schema changes. Always verify D1 schema compatibility before rolling back code.

### 1. Identify Target Worker Version

```bash
pnpm exec wrangler deployments list --name ttsoftware-cf01-staging --config wrangler.cicd.jsonc --env staging
```

### 2. Roll Back via GitHub Actions (Recommended)

Run `.github/workflows/rollback.yml` (`workflow_dispatch`) with:
- `environment`: `staging` or `production`
- `version_id`: target Worker version UUID
- `reason`: brief incident/rollback reason

### 3. Roll Back via Wrangler CLI (Authorized Local Session)

```bash
node scripts/ci/rollback.mjs --config wrangler.cicd.jsonc --env staging --version-id <VERSION_UUID> --reason "Incident reason"
node scripts/ci/post-deploy-smoke.mjs https://ttsoftware-cf01-staging.rttthushan2.workers.dev
```
