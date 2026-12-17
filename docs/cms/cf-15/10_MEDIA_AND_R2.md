# 10. Media Library and R2 (CF-15)

## Lifecycle
`Admin /admin/media upload` -> `R2 (MEDIA bucket)` -> `D1 media_files` -> `/uploads/cms/*` -> `Public DOM`

## Verified Capabilities
- **Upload & Validation:** MIME type and size checks enforced; invalid uploads rejected (`tests/worker.test.ts`, `tests/qa-comprehensive.test.ts`).
- **Serving & Range Requests:** `/uploads/cms/*` and R2-backed static hero videos (`new.mov`, `last-samu-alpha.webm`, `sl-last.webm`, etc.) support HTTP `206 Partial Content`, `ETag`, `Accept-Ranges`, and conditional requests.
- **Reference Protection:** Deleting media referenced by active CMS records returns `409` (`FOREIGN KEY` / reference guard).
- **R2 Outage Resilience:** Verified in `tests/fault-injection.test.ts` (`/uploads/cms/*` returns `404` cleanly; static videos fall back to `ASSETS`).
