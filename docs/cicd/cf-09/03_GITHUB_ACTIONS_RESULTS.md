# 03 — GitHub Actions Results

## Live CI Run on `feature/cf-09-portable-cicd`

- **Commit SHA**: `c3f2e8d`
- **Workflow Run ID**: `49932119307`
- **Workflow Run URL**: `https://github.com/tt25304025-dev/ttsoftware.tech/actions/runs/49932119307`
- **Trigger**: `push` to `feature/cf-09-portable-cicd`

## Job Results

| Job | Result | Duration |
|---|---|---|
| Typecheck, Build & Cloudflare Limits | **PASS** | 25s |
| Worker Unit & Integration Tests | **PASS** | 29s |
| D1 Migration Validation | **PASS** | 35s |
| Playwright Browser Smoke Tests | **PASS** | 1m27s |
| Required CI Gate | **PASS** | 4s |

## 15 CI/CD Failure & Recovery Scenarios (`scripts/ci/test-cicd-scenarios.mjs`)

All **15/15** isolated scenarios passed locally:
- Clean install, TypeScript check, Worker build, Wrangler dry-run, Vitest + Playwright, D1 migration validation.
- Broken TypeScript blocks release, failed tests block release, missing prod config blocks deploy, missing credentials fail safely, production approval cannot be bypassed, zero secret leaks in logs/artifacts, staging/prod binding isolation, oversized (>25 MiB) static asset detection, and unauthorized branch deployment blocking.
