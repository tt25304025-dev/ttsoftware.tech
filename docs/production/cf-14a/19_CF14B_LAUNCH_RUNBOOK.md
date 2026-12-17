# 19 — CF-14B Controlled Launch Runbook (Execute Only After Owner GO)

1. **Freeze & Final Export**: Place original Spring Boot contact form in brief maintenance mode (or note cutover timestamp), run final `mysqldump --single-transaction`, convert with `scripts/migrate-mysql.mjs`, and verify row counts + SHA-256 checksums.
2. **Provision & Seed Prod D1 / R2**:
   - Apply all 4 D1 migrations to `ttsoftware-cf01-prod-db`.
   - Import reconciled business data (excluding legacy BCrypt passwords and SMTP secrets) and seed owner-approved `admin_users`.
   - Upload `new.mp4`, `new.mov`, `sl-last.webm`, `last-samu-alpha.webm` (and any `/uploads/cms/*`) to `ttsoftware-cf01-prod-media`.
3. **Verify Cloudflare Access**: Confirm Access application protects `ttsoftware.tech/admin*` and `ttsoftware.tech/api/admin*` before routing traffic.
4. **Deploy Production Worker**:
   - Merge `feature/cf-14a-production-readiness` PR to `main` after `Required CI Gate` passes.
   - Trigger `.github/workflows/deploy-production.yml` with exact `main` SHA and `d1_backup_confirmed=true`, and approve in GitHub `production` environment.
5. **Cut Over DNS & Redirects**:
   - Attach `ttsoftware.tech` Custom Domain to production Worker and enable `www.ttsoftware.tech` -> `301 https://ttsoftware.tech/$1`.
   - Preserve all Resend DKIM/SPF, DMARC, and Google verification DNS records.
6. **Post-Cutover Verification & Observation**:
   - Run `post-deploy-smoke.mjs https://ttsoftware.tech`, verify hero videos (`206` range), EN/JA toggle, Access login, and 1 owner-approved test inquiry.
   - Re-check original MySQL `contact_messages` for any in-flight inquiries during cutover.
   - Keep original Spring Boot server running throughout the observation window.
