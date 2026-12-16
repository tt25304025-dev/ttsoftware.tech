# 10 — Test Results

All tests were executed in `C:\Users\Thushan\Desktop\Thushan\TechTitans-CICD-Workspace` (branch `feature/cf-02-cicd`, baseline `a4c81d0`).

## Automated CI/CD Scenario Suite (`node scripts/ci/test-cicd-scenarios.mjs`)

| # | Scenario | Result | Evidence |
|---|---|---|---|
| 1 | Successful clean installation | **PASS** | `pnpm install --frozen-lockfile` (`exit=0`) |
| 2 | Successful TypeScript compilation | **PASS** | `pnpm run typecheck` (`exit=0`) |
| 3 | Successful Worker build | **PASS** | `pnpm run build` (`944.11 KiB` / `166.62 KiB` gzip, `exit=0`) |
| 4 | Successful Wrangler dry run | **PASS** | `--dry-run: exiting now.` (`exit=0`) |
| 5 | Existing automated tests | **PASS** | Vitest `6/6` passed (`tests/worker.test.ts`); Playwright `8/8` passed (`tests/browser/site.spec.ts`, desktop + mobile) |
| 6 | D1 migration validation | **PASS** | `2` migrations applied cleanly & idempotently; `26` tables verified |
| 7 | Failed compilation blocks release | **PASS** | Isolated broken `.ts` fixture blocked (`exit=1`) |
| 8 | Failed automated tests block release | **PASS** | Isolated failing Vitest fixture blocked (`exit=1`) |
| 9 | Missing required config blocks deployment | **PASS** | `validate-wrangler-env.mjs --strict-ids` blocked placeholder IDs (`exit=1`) |
| 10 | Missing deployment credentials fail safely | **PASS** | `validate-wrangler-env.mjs --require-credentials` blocked (`exit=1`), no secrets leaked |
| 11 | Production approval cannot be bypassed | **PASS** | `deploy-production.yml` uses `workflow_dispatch` only + `environment: production` |
| 12 | Secrets do not appear in logs or artifacts | **PASS** | `check-cloudflare-limits.mjs` passed (`exit=0`); artifact scan clean |
| 13 | Staging and production bindings isolated | **PASS** | `validate-wrangler-env.mjs` verified distinct Worker/D1/R2/`APP_ORIGIN` |
| 14 | Oversized static assets detected | **PASS** | Isolated `26 MiB` fixture blocked against `25 MiB` limit (`exit=1`) |
| 15 | Deployment workflows blocked on unauthorized branches | **PASS** | `feature/unauthorized` blocked (`exit=1`); `deploy-staging.yml` restricted to `main` |

## Additional Local Validations

- `scripts/ci/rollback.mjs --env staging --version-id 00000000-0000-0000-0000-000000000000 --dry-run`: **PASS**
- `scripts/ci/validate-media.mjs`: **PASS** (4 large media warnings >5 MiB documented)
