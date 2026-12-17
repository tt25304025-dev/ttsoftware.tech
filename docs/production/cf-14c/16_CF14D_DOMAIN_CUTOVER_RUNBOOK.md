# 16 — CF-14D Domain Cutover Runbook

**Precondition**: CF-14C live candidate verification on `https://ttsoftware-cf01-prod.rttthushan2.workers.dev` is **PASS**.

1. **Update `Tech Titans Production Admin` Access App**:
   - Add `ttsoftware.tech/admin`, `ttsoftware.tech/api/admin`, `www.ttsoftware.tech/admin`, `www.ttsoftware.tech/api/admin` to the Access application.
2. **Update `wrangler.cicd.jsonc` (`env.production`)**:
   - Set `APP_ORIGIN` to `"https://ttsoftware.tech"` (enables `robots.txt` `Allow: /`, removes `noindex`, enables GA4 if configured).
   - Set `workers_dev: false` and attach custom domain routes for `ttsoftware.tech` and `www.ttsoftware.tech`.
3. **Update GitHub `production` Variable**:
   - Set `PRODUCTION_URL` to `https://ttsoftware.tech`.
4. **Deploy & Cutover DNS**:
   - Merge PR to `main`, deploy via `deploy-production.yml` with manual approval.
   - Verify `https://ttsoftware.tech/health`, `/robots.txt`, `/sitemap.xml`, `/admin`, R2 media, and Resend email.
   - Keep legacy server/MySQL standby until post-cutover soak period completes.
