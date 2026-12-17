# 08 — Owner Actions Required

All GitHub CI/CD, branch protection, staging Worker/D1, staging R2 media, and Cloudflare Access setup tasks are complete. The following items remain gated on explicit owner approval or external credentials:

## 1. Resend Email Domain Verification & API Key
- **Action**:
  1. Add `ttsoftware.tech` in Resend Dashboard and obtain the DKIM/SPF DNS records.
  2. Add those records in Cloudflare DNS for `ttsoftware.tech` (preserving existing Google verification TXT and Cloudflare Tunnel CNAME records).
  3. Set `EMAIL_API_KEY` via `wrangler secret put EMAIL_API_KEY --env staging` and configure test recipient `EMAIL_NOTIFY_TO` for staging verification.

## 2. Production Provisioning (Only When Ready to Launch)
- Provision `ttsoftware-cf01-prod-db` (D1), `ttsoftware-cf01-prod-media` (R2), and a production Cloudflare Access application.
- Replace `REPLACE_WITH_*` placeholders in `wrangler.cicd.jsonc` under `env.production`.
- Set `CLOUDFLARE_API_TOKEN_PROD`, `CLOUDFLARE_ACCOUNT_ID`, and `PRODUCTION_URL` in the GitHub `production` environment, then trigger `.github/workflows/deploy-production.yml` manually with `production` reviewer approval.
