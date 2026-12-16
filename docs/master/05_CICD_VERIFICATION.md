# 05 — CI/CD Verification

- **Workflows:** `.github/workflows/ci.yml`, `deploy-staging.yml`, `deploy-production.yml`, `rollback.yml`.
- **Local CI/CD Validation:** `15/15` scenarios passed via `node scripts/ci/test-cicd-scenarios.mjs` (updated scenario #9 to validate `--env production --strict-ids` after staging D1 ID was populated).
- **Previous GitHub Actions Run:** https://github.com/tt25304025-dev/ttsoftware.tech/actions/runs/49842097031 (5/5 jobs passed on `0060dbd`).
- **Blocker:** GitHub PAT returns `HTTP 403` on PR creation, branch protection, secrets, and environments APIs.
