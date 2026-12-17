# 08 — Security Controls

## GitHub Actions & Repository Security

- **Least-privilege `GITHUB_TOKEN`:** `ci.yml` uses `permissions: { contents: read }`. Deploy/rollback workflows add only `deployments: write`.
- **Untrusted PR isolation:** `ci.yml` runs on `pull_request` (not `pull_request_target`) with no access to staging/production secrets.
- **Action pinning:** All actions in `.github/workflows/*.yml` are pinned to verified full commit SHAs.
- **Concurrency & timeouts:** All jobs specify `timeout-minutes` (10–25m). `ci.yml` cancels superseded runs; deploy/rollback workflows serialize (`cancel-in-progress: false`).
- **GitHub Plan Note (`tt25304025-dev`):**
  - Available on GitHub Free for public repos (and private repos for Dependabot alerts): Dependabot version updates (`.github/dependabot.yml`), branch protection, and GitHub Environments.
  - GitHub Environment required reviewers on private repos require GitHub Pro/Team/Enterprise (or a public repo on Free). Secret scanning push protection on private repos requires GitHub Advanced Security (paid — not enabled).

## Application & Artifact Security

- `scripts/ci/check-cloudflare-limits.mjs` checks for Node.js-only modules and secret patterns in `.wrangler/build/index.js`.
- `scripts/ci/post-deploy-smoke.mjs` verifies `Content-Security-Policy`, `X-Request-Id`, and that `/admin/dashboard` returns `401` or `302` (never `200`) unauthenticated.
