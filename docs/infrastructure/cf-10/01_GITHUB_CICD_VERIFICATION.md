# 01 — GitHub & CI/CD Verification

## Branch Protection (`main`)

Configured via GitHub REST API (`PUT /repos/tt25304025-dev/ttsoftware.tech/branches/main/protection`):
- **Required Status Checks**: `strict: true`, context `Required CI Gate`
- **Pull Request Reviews**: `dismiss_stale_reviews: true`, `required_approving_review_count: 0` (PR required before merge; solo owner supported)
- **Force Pushes**: `false` (blocked)
- **Branch Deletions**: `false` (blocked)

## GitHub Environments & Secrets

| Environment | Protection Rules | Secrets Configured | Variables Configured |
|---|---|---|---|
| `staging` | `protected_branches: true` | `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN_STAGING` | `STAGING_URL` = `https://ttsoftware-cf01-staging.rttthushan2.workers.dev` |
| `production` | `protected_branches: true`, Required Reviewer: `tt25304025-dev` | None (production disabled) | None |

`CLOUDFLARE_API_TOKEN_STAGING` (`ttsoftware-staging-cicd`) is scoped exclusively to `Rttthushan2@gmail.com's Account` (`ab1b767ed8ca3e4a99cfee764a2dc833`) with:
- `Account > Workers Scripts: Edit`
- `Account > D1: Edit`
- `Account > Account Settings: Read`

## CI-to-CD Dependency & Production Gates

1. **Staging (`.github/workflows/deploy-staging.yml`)**:
   - Triggers via `workflow_run` on `CI` (`completed`, `branches: [main]`) or `workflow_dispatch`.
   - Checks out the exact `workflow_run.head_sha` (or `github.sha`).
   - Verifies `TARGET_REF == refs/heads/main`, `git merge-base --is-ancestor "$TARGET_SHA" origin/main`, and GitHub Check Runs API `Required CI Gate` == `success` for `$TARGET_SHA`.
   - Uses `concurrency: group: deploy-staging, cancel-in-progress: false`.
2. **Production (`.github/workflows/deploy-production.yml`)**:
   - Manual `workflow_dispatch` only with `d1_backup_confirmed == true` gate and `production` environment reviewer approval.
   - Verifies `inputs.release_ref` is an ancestor of `origin/main` and passed `Required CI Gate`.
   - Production remains disabled (`REPLACE_WITH_*` IDs in `wrangler.cicd.jsonc`, no `CLOUDFLARE_API_TOKEN_PROD`).

## Live Workflow Runs

- **PR #1 CI**: `https://github.com/tt25304025-dev/ttsoftware.tech/actions/runs/49952230557` (5/5 jobs PASS)
- **PR #6 CI**: `https://github.com/tt25304025-dev/ttsoftware.tech/actions/runs/49958636162` (5/5 jobs PASS)
- **`main` CI**: `https://github.com/tt25304025-dev/ttsoftware.tech/actions/runs/49959418654` (PASS)
- **`main` Deploy Staging**: `https://github.com/tt25304025-dev/ttsoftware.tech/actions/runs/49959578817` (PASS, 42s, deployed `5dc45ad9-badd-469f-b7e2-8041c14282eb`)
