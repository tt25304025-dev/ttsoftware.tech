# 16 — Backup & Rollback Recovery Plan

## 1. Rollback Principles

- **Worker Code Rollback Does NOT Reverse D1 or R2 Changes**: Rolling back a Worker version via `.github/workflows/rollback.yml` (`scripts/ci/rollback.mjs`) only reverts Worker code/assets.
- **Keep Original Spring Boot Server Running**: Do not stop or delete the original `ttsoftware.tech` server until the post-cutover observation window completes cleanly.

## 2. Component Recovery Procedures

| Component | Recovery Procedure |
| --- | --- |
| **Worker Code** | Run `.github/workflows/rollback.yml` (`environment=production`, `version_id=<previous-uuid>`, `reason=...`). |
| **D1 Database** | Restore to recorded pre-deploy Time Travel bookmark (`wrangler d1 time-travel restore ttsoftware-cf01-prod-db --timestamp=...`) or re-import `backups/cf-14a-*/prod-d1-export.sql`. |
| **Post-Cutover Inquiries** | **Before** rolling back D1 or DNS, export any `contact_messages` & `inquiry_replies` created after cutover (`WHERE created_at >= '<cutover_utc>'`) and replay into the target DB so zero customer inquiries are lost. |
| **R2 Media** | R2 objects are additive/versioned by key; restore from `backups/` if overwritten. |
| **DNS / Origin** | Detach Worker Custom Domain and restore original Spring Boot origin A/CNAME record in Cloudflare DNS. |
| **Access / Email** | Verify Access policy & `EMAIL_API_KEY`; temporarily pause `/admin` route or switch `EMAIL_MODE` only if incident requires. |

## 3. Mandatory Rollback Triggers

- Critical security vulnerability or exposed Admin endpoint without Access JWT gate.
- Data loss or broken foreign-key integrity in D1.
- Broken Admin authentication or failed contact form submissions (`5xx`).
- Broken public routes (`/`, `/solutions.html`, `/about.html`, `/process.html`, `/contact.html`) or broken hero video playback.
- Sustained `5xx` error rate > 1% or Cloudflare free-tier quota exhaustion (`429`/`1015`).
