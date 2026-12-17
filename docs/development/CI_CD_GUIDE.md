# CI/CD Pipeline Guide

## Workflows

| Workflow | Trigger | Purpose |
|---|---|---|
| `.github/workflows/ci.yml` | PRs to `main`/`master`, pushes to `main`/`master`/`feature/**`, manual | Runs all mandatory quality, security, test, migration, and browser gates |
| `.github/workflows/deploy-staging.yml` | Push to `main`, manual | Validates config & credentials, runs pre-deploy checks, applies staging D1 migrations, deploys staging Worker, runs smoke tests |
| `.github/workflows/deploy-production.yml` | Manual `workflow_dispatch` only | Requires `production` environment approval + D1 backup confirmation |
| `.github/workflows/rollback.yml` | Manual `workflow_dispatch` only | Rolls back Worker version in `staging` or `production` and runs smoke tests |

## Mandatory CI Checks (`ci.yml`)

1. `quality-and-build`: Frozen lockfile install, `tsc --noEmit`, `wrangler deploy --dry-run`, Cloudflare limits check, media/routing validation, Wrangler env isolation, secret/artifact scan (`check-secrets.mjs`), `pnpm audit --audit-level=high`.
2. `worker-tests`: Vitest Worker runtime, Admin lifecycle, and SEO/security regression suites.
3. `migration-validation`: Sequential order, destructive SQL check, clean + idempotent D1 migration apply.
4. `browser-smoke`: Playwright Chromium desktop + mobile tests.
5. `ci-gate`: Required gate verifying all 4 jobs succeeded.

## Viewing CI Results

```bash
gh run list --repo tt25304025-dev/ttsoftware.tech --limit 10
gh run view <run-id> --repo tt25304025-dev/ttsoftware.tech
```
