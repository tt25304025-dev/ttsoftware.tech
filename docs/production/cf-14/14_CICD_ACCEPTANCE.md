# 14 — CI/CD Acceptance (Status: **PARTIAL**)

- **Previous Status**: `.github/workflows/ci.yml`, `deploy-staging.yml`, `deploy-production.yml`, and `rollback.yml` implemented; CF-14A passed 15/15 CI/CD validation scenarios.
- **Implemented Changes**:
  - Audited `ci.yml`, `deploy-staging.yml`, and `deploy-production.yml`:
    - `deploy-staging.yml` deploys only `refs/heads/main` commits that passed `Required CI Gate`.
    - `deploy-production.yml` requires `workflow_dispatch`, `environment: production` reviewer approval, `d1_backup_confirmed == true`, `Required CI Gate == success` on `main`, `validate-wrangler-env.mjs --env production --strict-ids --require-credentials`, pre-deploy D1 Time Travel bookmark, D1 remote migrations, Worker deploy, and `post-deploy-smoke.mjs`.
- **Verification Evidence**:
  - GitHub Actions `CI` (`49996233064`) and `Deploy Staging` (`49996412999`) succeeded on `main` (`7e71d3a`).
  - Local `pnpm run check` passed all gates.
- **Remaining Limitations (**BLOCKED** for Production)**:
  - GitHub `production` environment requires secrets `CLOUDFLARE_API_TOKEN_PROD`, `CLOUDFLARE_ACCOUNT_ID`, and variable `PRODUCTION_URL=https://ttsoftware.tech`, plus required reviewer protection.
- **Owner Decisions**: Configure GitHub `production` environment protection and secrets; do not trigger production deploy until resources are provisioned.
- **Rollback Procedure**: Run `.github/workflows/rollback.yml` (`scripts/ci/rollback.mjs`) targeting the previous verified Worker version UUID.
