# 15 — Remaining Owner Actions

To unblock final production candidate deployment and live acceptance verification:

1. **Set Production Resend Secret (`EMAIL_API_KEY`)**:
   - Create a dedicated production-only Resend sending key restricted to `ttsoftware.tech`.
   - Run: `npx wrangler secret put EMAIL_API_KEY --config wrangler.cicd.jsonc --env production`
2. **Set GitHub Production Token (`CLOUDFLARE_API_TOKEN_PROD`)**:
   - Create a least-privilege Cloudflare API token (Workers Scripts Edit, D1 Edit, R2 Edit, Account Settings Read).
   - Run: `gh secret set CLOUDFLARE_API_TOKEN_PROD --env production`
3. **Review & Merge PR to `main`, then Approve Production Deploy**:
   - Merge the `feature/cf-14c-production-infrastructure` PR after `Required CI Gate` passes.
   - Trigger `.github/workflows/deploy-production.yml` (`release_ref=main`, `d1_backup_confirmed=true`) and approve the `production` environment deployment gate.
4. **Complete Live Candidate Verification**:
   - Sign in via Cloudflare Access OTP (`rttthushan2@gmail.com`) at `https://ttsoftware-cf01-prod.rttthushan2.workers.dev/admin`.
   - Verify live email notification/reply and Admin -> D1 -> Public propagation.
