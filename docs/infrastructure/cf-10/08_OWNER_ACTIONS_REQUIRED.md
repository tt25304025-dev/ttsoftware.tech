# 08 — Owner Actions Required

All GitHub CI/CD, branch protection, staging Worker/D1, staging R2 media, and Cloudflare Access setup tasks are complete. The following items remain gated on explicit owner approval or external credentials:

## 1. Complete Resend Domain Verification & Rotate Staging Key
- **Action**:
  1. Add the two missing DNS Only `CNAME` records for `ttsoftware.tech` in Cloudflare DNS (preserving existing Google verification TXT and Cloudflare Tunnel CNAME records):
     - `rsend` -> `rsend-apne1.forge.rmta.net`
     - `send` -> `send.forge.rmta.net`
  2. Confirm `ttsoftware.tech` transitions from `Pending` to `Verified` in Resend Dashboard (`resend._domainkey` is already `Verified`).
  3. Rotate the `TechTitans-Staging` Resend API key and update `EMAIL_API_KEY` via `wrangler secret put EMAIL_API_KEY --env staging`.

## 2. Production Provisioning (Only When Ready to Launch)
- Provision `ttsoftware-cf01-prod-db` (D1), `ttsoftware-cf01-prod-media` (R2), and a production Cloudflare Access application.
- Replace `REPLACE_WITH_*` placeholders in `wrangler.cicd.jsonc` under `env.production`.
- Set `CLOUDFLARE_API_TOKEN_PROD`, `CLOUDFLARE_ACCOUNT_ID`, and `PRODUCTION_URL` in the GitHub `production` environment, then trigger `.github/workflows/deploy-production.yml` manually with `production` reviewer approval.
