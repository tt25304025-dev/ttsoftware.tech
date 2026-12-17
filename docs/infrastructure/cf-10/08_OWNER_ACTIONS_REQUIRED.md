# 08 — Owner Actions Required

All GitHub CI/CD, branch protection, staging Worker/D1, and Cloudflare Access setup tasks are complete. The following items remain gated on explicit owner approval or external credentials:

## 1. Complete Cloudflare Access OTP Verification (Optional Interactive Check)
- An open Chrome tab is on the Cloudflare Access OTP screen (`royal-night-4983.cloudflareaccess.com`) for `rttthushan2@gmail.com`. Enter the 6-digit code sent to `rttthushan2@gmail.com` to complete your interactive staging Admin session.

## 2. Cloudflare R2 Activation (Error `10042`)
- **Action**: In Cloudflare Dashboard -> **R2 Object Storage**, add/confirm a payment method and click **Activate R2** (Free tier: `10 GB`, `1M` Class A, `10M` Class B, `$0` egress).
- **After Activation**: Create `ttsoftware-cf01-staging-media`, add `r2_buckets` to `env.staging` in `wrangler.cicd.jsonc`, upload the 4 `>5 MiB` static media files to `static/`, and run upload/byte-range `206` seeking tests.

## 3. Resend Email Domain Verification & API Key
- **Action**:
  1. Add `ttsoftware.tech` in Resend Dashboard and obtain the DKIM/SPF DNS records.
  2. Add those records in Cloudflare DNS for `ttsoftware.tech` (preserving existing Google verification TXT and Cloudflare Tunnel CNAME records).
  3. Set `EMAIL_API_KEY` via `wrangler secret put EMAIL_API_KEY --env staging` and configure test recipient `EMAIL_NOTIFY_TO` for staging verification.

## 4. Production Provisioning (Only When Ready to Launch)
- Provision `ttsoftware-cf01-prod-db` (D1), `ttsoftware-cf01-prod-media` (R2), and a production Cloudflare Access application.
- Replace `REPLACE_WITH_*` placeholders in `wrangler.cicd.jsonc` under `env.production`.
- Set `CLOUDFLARE_API_TOKEN_PROD`, `CLOUDFLARE_ACCOUNT_ID`, and `PRODUCTION_URL` in the GitHub `production` environment, then trigger `.github/workflows/deploy-production.yml` manually with `production` reviewer approval.
