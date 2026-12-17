# 05 — Cloudflare Cache Architecture

## 1. Route Classification & Cache Policy

| Route Class | Examples | Browser / Edge `Cache-Control` | Isolate Cache | Invalidation |
|---|---|---|---|---|
| 1. Versioned static assets | `/js/cms-frontend.js?v=18`, `/js/tt-process.js?v=...` | Workers Static Assets (`max-age=0, must-revalidate` + `ETag`) | N/A | On deploy |
| 2. Unversioned static assets | `/shared-styles.css`, `/i18n.js`, images | Workers Static Assets (`max-age=0, must-revalidate` + `ETag`) | N/A | On deploy |
| 3. Public HTML | `/`, `/solutions.html`, `/process.html`, etc. | `no-store` when rewritten (`documentMetadata` `noindex` on non-prod or SEO overrides); `ASSETS` pass-through in prod without overrides | `seo:all` `30s` TTL | Instant via `invalidatePublicCache()` |
| 4. Public content APIs | `/api/solutions-catalogue`, `/api/services`, `/api/settings`, etc. | `Cache-Control: no-store` (prevents stale browser/proxy editorial JSON) | `15s` TTL (`WeakMap<D1Database>`) | Instant via `invalidatePublicCache()` on Admin writes |
| 5. Public R2 media | `/new.mp4`, `/new.mov`, `/sl-last.webm`, `/last-samu-alpha.webm`, `/uploads/cms/*` | `public, max-age=86400, stale-while-revalidate=604800` (static videos); `public, max-age=3600` (CMS uploads) + `ETag` / `304` | N/A | `ETag` / `If-None-Match` |
| 6. Admin routes | `/admin/*`, `/api/admin/*` | `Cache-Control: no-store` | **Never cached** | N/A |
| 7. Auth routes | `/admin/login`, `/admin/logout` | `Cache-Control: no-store` | **Never cached** | N/A |
| 8. Contact submissions | `POST /api/contact` | `Cache-Control: no-store` | **Never cached** | N/A |
| 9. Draft / hidden content | `DRAFT`, `active=0`, `public_visible=0` | Excluded before caching | Never exposed | N/A |
| 10. Error responses | `4xx` / `5xx` | Never cached in isolate cache | **Never cached** | N/A |
