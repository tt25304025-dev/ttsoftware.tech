# 09 — Admin SEO Management

## 1. Audited `seo_*` & Settings Architecture

- **Propagation Pipeline**: `Admin (/admin/seo, /admin/settings)` -> `D1 (site_settings)` -> `invalidatePublicCache(db)` -> `documentMetadata() (30s isolate TTL)` -> `HTMLRewriter` -> `Public HTML Response (Cache-Control: no-store)`.
- **Implemented in CF-13 (`src/services/public-content.ts`, `src/routes/admin.ts`)**:
  - Added bilingual Japanese metadata keys: `seo_title_ja`, `seo_description_ja`, and `seo_<page>_title_ja`, `seo_<page>_description_ja` for all 10 page keys.
  - Added `ga4_measurement_id` to `publicSettings` (editable in `/admin/settings`).
  - Added strict server-side validation on `/admin/*/save`:
    - `seo_*` text fields reject `<` and `>` to prevent HTML/script injection.
    - `seo_*_og_image` validated via `safeUrl(value, { relative: true })`.
    - `ga4_measurement_id` validated against `/^G-[A-Z0-9]{6,16}$/`.
  - `invalidatePublicCache(c.env.DB)` is invoked on every Admin settings/SEO save.
- **Cross-Isolate Note**: Local isolate invalidation is immediate; distributed edge isolates expire `seo:all` within **`30 seconds`** maximum.
