# 07 — Media Deployment Validation

## Current Static Asset & Media Inventory

Measured in `TechTitans-CICD-Workspace` (`src/main/resources/static/`):
- **Total files:** 297 files (161.40 MiB total).
- **Largest files (> 5 MiB, flagged for R2 `static/` offloading):**
  - `sl-last.webm`: 17.42 MiB (18,262,425 bytes)
  - `last-samu-alpha.webm`: 14.99 MiB (15,715,105 bytes)
  - `sl-last-ios-v2.webp`: 6.39 MiB (6,700,904 bytes)
  - `sl-last-ios.webp`: 5.75 MiB (6,033,780 bytes)

## Automated Checks (`scripts/ci/validate-media.mjs` & `check-cloudflare-limits.mjs`)

1. Verifies `wrangler.jsonc` `assets.run_worker_first` includes `/uploads/*`, `/new.mp4`, `/new.mov`, `/last-samu-alpha.webm`, and `/sl-last.webm` so `src/storage/media.ts` can serve R2-backed media with byte-range (`206`) and ETag (`304`) support.
2. Blocks any single static asset exceeding Cloudflare's **25 MiB** limit.
3. Blocks `.env`, `.dev.vars`, `.pem`, `.key`, `.sql`, `.bak`, `.zip`, `.tar`, `.gz` from being placed in `src/main/resources/static/`.
4. Preserves existing R2 user uploads (`/uploads/cms/*`) by never running destructive R2 sync/purge commands during Worker deployment.
5. Uses separate R2 buckets (`ttsoftware-cf01-staging-media` vs `ttsoftware-cf01-prod-media`).
