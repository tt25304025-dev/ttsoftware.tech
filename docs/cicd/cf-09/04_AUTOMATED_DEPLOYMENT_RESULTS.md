# 04 — Automated Deployment & Staging Verification Results

## Cloudflare Staging Environment

- **Account ID**: `ab1b767ed8ca3e4a99cfee764a2dc833`
- **Worker Name**: `ttsoftware-cf01-staging`
- **Staging URL**: `https://ttsoftware-cf01-staging.rttthushan2.workers.dev`
- **D1 Database**: `ttsoftware-cf01-staging-db` (`034ab7cc-09ed-4af9-9f22-018f5d2e82de`, 25 tables, 274 kB, APAC)
- **Active Worker Version**: `d897496f-c75b-4e27-b0c9-3e714f3a0e29`

## Live Staging Verification

`node scripts/ci/post-deploy-smoke.mjs https://ttsoftware-cf01-staging.rttthushan2.workers.dev`:
- `/health` -> `200` (`status: ok`)
- `/` -> `200` (with CSP & `X-Request-Id` headers)
- `/solutions.html`, `/process.html`, `/about.html`, `/contact.html` -> `200` (all with `X-Robots-Tag: noindex, nofollow`)
- `/services` -> `301` -> `/solutions.html#services`
- `/projects` -> `301` -> `/solutions.html#work`
- `/api/services`, `/api/projects`, `/api/stats` -> `200`
- `/admin/dashboard` -> `302` (auth gate enforced)

## Staging Rollback & Restore Verification

1. Rolled back staging Worker to previous version `0f5d87d3-ecda-4ccf-97f3-834220047a2e` -> 7/7 smoke checks **PASS**.
2. Restored latest staging Worker version `d897496f-c75b-4e27-b0c9-3e714f3a0e29` -> 7/7 smoke checks **PASS**.

## Automated `deploy-staging.yml` Trigger Status

- `.github/workflows/deploy-staging.yml` is updated and committed on `feature/cf-09-portable-cicd`, ready to run automatically on `main` once the PR is merged and the owner configures the `staging` GitHub environment secrets (`CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN_STAGING`, `STAGING_URL`).
