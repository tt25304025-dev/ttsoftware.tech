# 17 — Disaster Recovery (Status: **PASS**)

- **Previous Status**: Rollback workflow (`.github/workflows/rollback.yml`) and D1 Time Travel steps documented in CF-14A.
- **Recovery Procedures by Component**:
  - **Worker Code**: Trigger `.github/workflows/rollback.yml` (`environment=production`, `version_id=<previous-uuid>`, `reason=...`) via `scripts/ci/rollback.mjs`.
  - **D1 Database**: Restore to pre-deploy Time Travel bookmark (`npx wrangler d1 time-travel restore ttsoftware-cf01-prod-db --timestamp=...`) or re-import from `TechTitans-Backups/CF-14-2026-12-17-1625/database/`.
  - **Post-Cutover Inquiries**: **Before** rolling back D1 or DNS, export any `contact_messages` and `inquiry_replies` with `created_at >= '<cutover_utc>'` and replay them into the active database so zero customer inquiries are lost.
  - **R2 Media**: Re-upload from `TechTitans-Backups/CF-14-2026-12-17-1625/media/` using `manifests/r2-production-manifest.json`; static video routes fall back to `ASSETS` if R2 is unavailable.
  - **Admin Auth & Email**: Verify Access policy & `EMAIL_API_KEY`; rotate key if compromised.
  - **DNS / Origin**: Detach Worker Custom Domain and restore original Spring Boot origin `A`/`CNAME` record (original server remains running and untouched).
- **Verification Evidence**: Isolated database restore & idempotency verified in `prod-rehearsal.sqlite` (`PRAGMA integrity_check = ok`, `0` FK violations).
- **Remaining Limitations**: Production D1 Time Travel bookmark can only be recorded once `ttsoftware-cf01-prod-db` is created.
- **Owner Decisions**: Retain original Spring Boot server until post-cutover observation window completes cleanly.
- **Rollback Procedure**: See component table above.
