# 08 — GitHub Production CI/CD

- **Branch Protection (`main`)**: Verified `Required CI Gate` (`strict: true`), `allow_force_pushes: false`, `allow_deletions: false`.
- **GitHub `production` Environment**:
  - Protection rules: `required_reviewers` (`tt25304025-dev`), `branch_policy`.
  - Secret `CLOUDFLARE_ACCOUNT_ID`: **SET** (`ab1b767ed8ca3e4a99cfee764a2dc833`).
  - Variable `PRODUCTION_URL`: **SET** (`https://ttsoftware-cf01-prod.rttthushan2.workers.dev`).
  - Secret `CLOUDFLARE_API_TOKEN_PROD`: **BLOCKED** — requires owner to create a least-privilege Cloudflare API token (Workers Scripts Edit, D1 Edit, R2 Edit, Account Settings Read) and set it via `gh secret set CLOUDFLARE_API_TOKEN_PROD --env production`.
- **CI/CD Scenario Suite**: `node scripts/ci/test-cicd-scenarios.mjs` -> **15/15 PASS**.

Status: **PARTIAL** (`CLOUDFLARE_API_TOKEN_PROD` **BLOCKED**)
