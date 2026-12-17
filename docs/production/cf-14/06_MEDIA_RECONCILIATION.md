# 06 — Media Reconciliation (Status: **PARTIAL**)

- **Previous Status**: Staging R2 held 4 static videos; production R2 bucket `ttsoftware-cf01-prod-media` not yet created.
- **Implemented Changes**:
  - Verified all `55` media paths referenced by live production `services`, `projects`, `team`, `technologies`, `home_success_stories`, and `site_settings` (`logo_url`, `logo_dark_url`, `favicon_url`) against `src/main/resources/static/`.
  - Generated `TechTitans-Backups/CF-14-2026-12-17-1625/manifests/r2-production-manifest.json` with SHA-256 hashes and MIME types for the 4 main videos (`new.mp4`, `new.mov`, `last-samu-alpha.webm`, `sl-last.webm`).
- **Verification Evidence**:
  - `54 / 55` referenced paths exist locally (`0` broken service/project/team/tech/story paths).
  - **Gap found**: `wp-content/uploads/2026/05/favicon.png` (referenced in `settings.favicon_url`) is absent from `src/main/resources/static/`.
  - `tests/worker.test.ts` verified HTTP `200`, `206 Partial Content`, `304 Not Modified`, `416 Range Not Satisfiable`, `HEAD`, `ETag`, `Cache-Control: public, max-age=86400, stale-while-revalidate=604800`, and `X-Content-Type-Options: nosniff`.
  - `node scripts/ci/validate-media.mjs` -> `PASS` (warns on 4 assets >5 MiB: `last-samu-alpha.webm` 14.99 MiB, `sl-last.webm` 17.42 MiB, `sl-last-ios-v2.webp` 6.39 MiB, `sl-last-ios.webp` 5.75 MiB).
- **Remaining Limitations**: Server `/uploads/` archive pending from owner; `ttsoftware-cf01-prod-media` not yet provisioned.
- **Owner Decisions**: Provide server `/uploads/` archive (confirming `wp-content/uploads/2026/05/favicon.png`), and approve R2 upload to `ttsoftware-cf01-prod-media`.
- **Rollback Procedure**: Static video routes in `src/storage/media.ts` automatically fall back to `c.env.ASSETS.fetch()` if an R2 object is absent; purge Cloudflare CDN cache by URL if replacing a video before 24h TTL.
