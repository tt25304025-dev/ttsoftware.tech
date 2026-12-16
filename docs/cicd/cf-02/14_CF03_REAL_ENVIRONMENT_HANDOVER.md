# 14 — CF-03 Real Environment Testing Handover

Once CF-01B and CF-02 are merged and owner-approved for Staging provisioning:

## 1. Pre-CF-03 Owner Setup

1. Create/link the GitHub repository (`tt25304025-dev/ttsoftware.tech`) and push `main`.
2. Provision Cloudflare Staging & Production resources (separate D1 databases, separate R2 buckets, Cloudflare Access applications).
3. Update `wrangler.cicd.jsonc` with real `database_id`, `ACCESS_TEAM`, and `ACCESS_AUDIENCE` values.
4. Configure GitHub Secrets (`CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN_STAGING`, `CLOUDFLARE_API_TOKEN_PROD`) and Environment Variables (`STAGING_URL`, `PRODUCTION_URL`).
5. Set Worker runtime secrets via `wrangler secret put EMAIL_API_KEY --config wrangler.cicd.jsonc --env staging` (and `production`).

## 2. CF-03 Real Environment Verification Checklist

- [ ] Trigger `.github/workflows/ci.yml` on GitHub-hosted `ubuntu-latest` runner and verify `ci-gate` passes.
- [ ] Trigger `.github/workflows/deploy-staging.yml` and verify D1 migrations + Worker deploy succeed.
- [ ] Run `node scripts/ci/post-deploy-smoke.mjs <STAGING_URL>` and verify `/health`, `/`, `/solutions.html`, `/api/services`, redirects, and `/admin/dashboard` auth gate.
- [ ] Measure real Cloudflare Worker CPU time (`<= 10 ms` Free tier) in Cloudflare Dashboard Analytics under load.
- [ ] Verify Cloudflare Access blocks unauthenticated `/admin/*` access on Staging.
- [ ] Verify Resend email delivery (`EMAIL_MODE=resend`) in Staging.
- [ ] Verify R2 byte-range streaming (`206 Partial Content`) for hero videos on Staging.
- [ ] Test Staging Worker rollback using `scripts/ci/rollback.mjs --env staging --version-id <prev-id>`.
