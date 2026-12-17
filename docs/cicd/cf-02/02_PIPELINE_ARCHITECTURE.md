# 02 — Pipeline Architecture

## Release Lifecycle

```text
Developer / AI Agent (feature/*)
        │
        ▼
Pull Request ──► CI Workflow (ci.yml)
                   ├── quality-and-build (typecheck, wrangler dry-run, limits, media, env check)
                   ├── worker-tests (Vitest + local Wrangler D1/R2)
                   ├── migration-validation (D1 ordering, safety scan, idempotency)
                   └── browser-smoke (Playwright desktop + mobile)
                        │
                        ▼
                 ci-gate (Required Status Check)
                        │
                        ▼
             Review & Approval (CODEOWNERS)
                        │
                        ▼
                   Merge to main
                        │
                        ▼
        Staging Deployment (deploy-staging.yml)
          ├── Validate staging config & credentials
          ├── Apply remote D1 migrations (staging)
          ├── Deploy Worker (ttsoftware-cf01-staging)
          └── Post-deploy smoke verification
                        │
                        ▼
        CF-03 Real Environment Verification
                        │
                        ▼
     Manual Production Approval (workflow_dispatch + GitHub Environment)
                        │
                        ▼
       Production Deployment (deploy-production.yml)
          ├── Confirm D1 backup / Time Travel bookmark
          ├── Re-run typecheck, tests, build, limits
          ├── Apply remote D1 migrations (production)
          ├── Deploy Worker (ttsoftware-cf01-prod)
          └── Post-deploy smoke verification
                        │
                        ▼
          Monitoring / Manual Rollback (rollback.yml)
```

## Design Principles

1. **Zero automatic production deploys:** Production only runs on `workflow_dispatch` with explicit `environment: production` reviewer approval and `d1_backup_confirmed == true`.
2. **Fail-closed gates:** No `continue-on-error` on required checks. Missing credentials, placeholder D1 IDs, oversized assets, or test failures abort the pipeline.
3. **Parallelism with aggregation:** Independent CI jobs run concurrently and feed `ci-gate` for a single branch-protection check.
