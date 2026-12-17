# 20 — Production Launch Runbook (Status: **PASS — Ready for Post-Approval Execution**)

Execute these steps **only after** all items in `19_FINAL_OWNER_CHECKLIST.md` are completed and approved:

1. **Merge Approved PR to `main`**:
   - Merge `feature/cf-14a-production-readiness` and `feature/cf-14-production-engineering` into `main` via GitHub PR; wait for `CI` and `Deploy Staging` to pass.
2. **Provision Production Resources**:
   - Run `npx wrangler d1 create ttsoftware-cf01-prod-db` and `npx wrangler r2 bucket create ttsoftware-cf01-prod-media`.
   - Create **Tech Titans Production Admin** Cloudflare Access application (`ttsoftware.tech/admin*`, `ttsoftware.tech/api/admin*`).
   - Update `wrangler.cicd.jsonc` (`env.production`) with `database_id`, `ACCESS_TEAM`, `ACCESS_AUDIENCE` via PR to `main`.
3. **Configure Secrets**:
   - Run `npx wrangler secret put EMAIL_API_KEY --config wrangler.cicd.jsonc --env production`.
   - Configure GitHub `production` environment (`CLOUDFLARE_API_TOKEN_PROD`, `CLOUDFLARE_ACCOUNT_ID`, `PRODUCTION_URL=https://ttsoftware.tech`, required reviewers).
4. **Apply Schema & Migrate Approved Data**:
   - Apply D1 migrations (`0001`–`0004`) via `wrangler d1 migrations apply DB --config wrangler.cicd.jsonc --env production --remote`.
   - Export final `mysqldump --single-transaction`, run `scripts/migrate-mysql.mjs` / `selective-production-rehearsal.sql` (with owner-approved edits), seed `admin_users`, and verify row counts & FK integrity.
   - Upload `static/new.mp4`, `static/new.mov`, `static/last-samu-alpha.webm`, `static/sl-last.webm` (and any server `/uploads/cms/*`) to `ttsoftware-cf01-prod-media`.
5. **Deploy & Cut Over DNS**:
   - Trigger `.github/workflows/deploy-production.yml` (`release_ref=<main-sha>`, `d1_backup_confirmed=true`) and approve in GitHub `production` environment.
   - Attach Custom Domain `ttsoftware.tech` to `ttsoftware-cf01-prod` and add `www.ttsoftware.tech/*` -> `301 https://ttsoftware.tech/$1` redirect rule.
6. **Post-Cutover Verification**:
   - Verify `https://ttsoftware.tech/`, `/solutions.html`, `/admin` (Access gate), `/robots.txt`, `/sitemap.xml`, video `206` seeking, and contact form submission to owner test address.
   - Check original MySQL `contact_messages` for any in-flight inquiries during DNS propagation and replay into D1 if needed.
   - Keep original Spring Boot server running throughout the post-cutover observation window.
