# 12 — Workspace and Change Manifest

## Workspace & Git Details

- **Isolated worktree path:** `C:\Users\Thushan\Desktop\Thushan\TechTitans-CICD-Workspace`
- **Git branch:** `feature/cf-02-cicd`
- **Baseline commit:** `a4c81d0d91dde9cb421a619a3be2a004026cbf9e` (`codex/cf-01b-baseline`)
- **External backup:** `C:\Users\Thushan\Desktop\Thushan\TechTitans-Backups\2026-12-16_CF-02-baseline.zip`
- **Main directory (`ttsoftware.tech`):** Untouched.

## Files Created

- `.github/workflows/ci.yml`
- `.github/workflows/deploy-staging.yml`
- `.github/workflows/deploy-production.yml`
- `.github/workflows/rollback.yml`
- `.github/dependabot.yml`
- `.github/CODEOWNERS`
- `wrangler.cicd.jsonc`
- `scripts/ci/check-cloudflare-limits.mjs`
- `scripts/ci/validate-migrations.mjs`
- `scripts/ci/validate-wrangler-env.mjs`
- `scripts/ci/validate-media.mjs`
- `scripts/ci/post-deploy-smoke.mjs`
- `scripts/ci/rollback.mjs`
- `scripts/ci/test-cicd-scenarios.mjs`
- `docs/cicd/cf-02/00_MASTER_CICD_REPORT.md` through `14_CF03_REAL_ENVIRONMENT_HANDOVER.md`

## Files Modified

- **None** in `src/`, `tests/`, `migrations/`, `package.json`, `pnpm-lock.yaml`, `wrangler.jsonc`, or `src/main/resources/static/`.

## Merge & Post-Merge Validation Instructions

1. Wait for Codex to finish Mission CF-01B and commit its work in `ttsoftware.tech`.
2. Merge `feature/cf-02-cicd` into the integration/main branch (zero conflicts expected because no shared files were modified).
3. Coordinate merging `env.staging` and `env.production` from `wrangler.cicd.jsonc` into `wrangler.jsonc` (or keep `wrangler.cicd.jsonc` as the CI/CD config).
4. Run full post-merge validation:
   ```powershell
   pnpm install --frozen-lockfile
   pnpm run typecheck
   pnpm run build
   pnpm test
   pnpm run test:browser
   node scripts/ci/test-cicd-scenarios.mjs
   ```
