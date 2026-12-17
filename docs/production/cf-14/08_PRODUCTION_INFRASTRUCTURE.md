# 08 — Production Infrastructure (Status: **BLOCKED**)

- **Previous Status**: `wrangler.cicd.jsonc` `env.production` defined `ttsoftware-cf01-prod`, `ttsoftware-cf01-prod-db`, `ttsoftware-cf01-prod-media` with `REPLACE_WITH_*` placeholders.
- **Implemented Changes**:
  - Verified `wrangler.cicd.jsonc` matches CF-14 consistent naming (`ttsoftware-cf01-prod`, `ttsoftware-cf01-prod-db`, `ttsoftware-cf01-prod-media`, `workers_dev: false`, `preview_urls: false`).
  - Created `scripts/ci/provision-production.mjs` (safe dry-run by default) with exact provisioning commands.
- **Verification Evidence**:
  - `node scripts/ci/validate-wrangler-env.mjs --config wrangler.cicd.jsonc` -> **PASS** (enforces strict staging/production isolation).
- **Remaining Limitations (**BLOCKED**)**:
  - `ttsoftware-cf01-prod-db` (D1), `ttsoftware-cf01-prod-media` (R2), and Production Cloudflare Access application have not been provisioned yet (awaiting owner authorization).
  - `database_id`, `ACCESS_TEAM`, `ACCESS_AUDIENCE` in `wrangler.cicd.jsonc` are still `REPLACE_WITH_*` placeholders.
- **Owner Decisions**: Authorize provisioning of `ttsoftware-cf01-prod-db`, `ttsoftware-cf01-prod-media`, and `Tech Titans Production Admin` Access app; no paid subscriptions activated.
- **Rollback Procedure**: Delete newly created unattached production D1/R2 resources if provisioning needs to be restarted; staging resources are untouched.
