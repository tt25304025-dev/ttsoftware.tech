# 08 — Owner Actions Required (CF-11 Production Readiness)

All staging infrastructure tasks for Mission CF-10 (GitHub CI/CD, branch protection, Workers, D1, R2, Cloudflare Access, and Resend email delivery) are **complete and verified**. No staging blockers remain.

## Remaining Actions for CF-11 (Production Launch — Only When Authorized)

1. **Provision Production Cloudflare Resources**:
   - Create `ttsoftware-cf01-prod-db` (D1) and `ttsoftware-cf01-prod-media` (R2).
   - Create a production Cloudflare Access application protecting `https://ttsoftware.tech/admin` and `/api/admin`, and seed production `admin_users`.
   - Upload the 4 `>5 MiB` static media files to `ttsoftware-cf01-prod-media` under `static/`.
2. **Update `wrangler.cicd.jsonc` (`env.production`)**:
   - Replace `REPLACE_WITH_PROD_D1_ID`, `REPLACE_WITH_ACCESS_TEAM`, and `REPLACE_WITH_PROD_ACCESS_AUDIENCE`.
3. **Configure GitHub `production` Environment & Secrets**:
   - Set `CLOUDFLARE_ACCOUNT_ID`, least-privilege `CLOUDFLARE_API_TOKEN_PROD`, and `PRODUCTION_URL` (`https://ttsoftware.tech`).
   - Set `EMAIL_API_KEY` on the production Worker via `wrangler secret put EMAIL_API_KEY --env production`.
4. **Execute Controlled Production Release**:
   - Trigger `.github/workflows/deploy-production.yml` manually with an approved `main` commit/tag, `d1_backup_confirmed=true`, and `production` reviewer approval.
