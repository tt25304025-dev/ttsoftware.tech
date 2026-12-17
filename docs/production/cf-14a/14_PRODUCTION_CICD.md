# 14 — Production CI/CD Preparation

## 1. Audit of `.github/workflows/deploy-production.yml` (`PASS` with 1 Config Alignment Note)

- **Trigger**: `workflow_dispatch` only (no automatic push-to-prod).
- **Approval & Concurrency**: Uses `environment: production` (configure required reviewers in GitHub), `concurrency: group: deploy-production, cancel-in-progress: false`.
- **Backup Gate**: Requires `d1_backup_confirmed == true`.
- **Commit & CI Gate**: Verifies `release_ref` is an ancestor of `origin/main` and passed `Required CI Gate`.
- **Credential & ID Validation**: Runs `validate-wrangler-env.mjs --config wrangler.cicd.jsonc --env production --strict-ids --require-credentials` (fails safely if any `REPLACE_WITH_*` placeholder or secret is missing).
- **Pre-Release Checks**: `typecheck`, `pnpm test`, `validate-migrations.mjs`, `pnpm run build`, `check-cloudflare-limits.mjs`.
- **Time Travel & Deploy**: Records `wrangler d1 time-travel info`, applies remote D1 migrations, deploys Worker, and runs `post-deploy-smoke.mjs "$PRODUCTION_URL"`.

## 2. Required GitHub `production` Environment Secrets & Variables

- **Secrets**: `CLOUDFLARE_API_TOKEN_PROD` (least-privilege Workers/D1/R2 edit for `ttsoftware-cf01`), `CLOUDFLARE_ACCOUNT_ID` (`ab1b767ed8ca3e4a99cfee764a2dc833`).
- **Variables**: `PRODUCTION_URL` = `https://ttsoftware.tech`.
- **Config Alignment Note**: `wrangler.cicd.jsonc` `env.production.name` is currently `ttsoftware-cf01-prod`; align to `ttsoftware-cf01` (or confirm `ttsoftware-cf01-prod` with owner) before CF-14B.
