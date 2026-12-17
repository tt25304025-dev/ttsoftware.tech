# 18 — Owner Approval Checklist (GO / NO-GO Checkpoint)

Before authorizing **CF-14B (Controlled Production Deployment & Domain Cutover)**, the owner must complete and approve:

1. **[ ] Authoritative Production Data Export**:
   - Provide `mysqldump --single-transaction` from the live `ttsoftware.tech` MySQL server and an archive of any server-side `/uploads/` files.
   - Confirm whether `EMAIL_NOTIFY_TO` should be `contact@ttsoftware.tech`.
2. **[ ] Provision Production Cloudflare Resources**:
   - Create `ttsoftware-cf01-prod-db` (D1) and `ttsoftware-cf01-prod-media` (R2).
   - Create dedicated production Cloudflare Access application for `https://ttsoftware.tech/admin*` and `/api/admin*`.
   - Confirm Worker name (`ttsoftware-cf01` vs `ttsoftware-cf01-prod` in `wrangler.cicd.jsonc`).
3. **[ ] Configure Credentials & Secrets**:
   - Update `wrangler.cicd.jsonc` (`env.production`) with real `database_id`, `ACCESS_TEAM`, `ACCESS_AUDIENCE`.
   - Configure GitHub `production` environment with required reviewers, `CLOUDFLARE_API_TOKEN_PROD`, `CLOUDFLARE_ACCOUNT_ID`, and `PRODUCTION_URL=https://ttsoftware.tech`.
   - Create separate production Resend API key and set `EMAIL_API_KEY` via `wrangler secret put`.
4. **[ ] Approve Admin Identities & Optional Items**:
   - Provide owner-approved Admin email(s) for production `admin_users`.
   - Confirm whether GA4 (`G-XXXXXXXXXX`) remains disabled at launch (recommended until Consent Mode v2 is approved).
   - Acknowledge free-tier account-sharing risks (`100k` req/day shared with `neverlost-japan` & staging).
