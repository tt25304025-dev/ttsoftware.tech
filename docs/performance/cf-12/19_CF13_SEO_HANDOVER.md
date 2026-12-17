# 19 — CF-13 SEO, AEO, GEO & Analytics Handover

## 1. Current State Entering CF-13

- **Metadata Pipeline**: `documentMetadata()` (`src/services/document-metadata.ts`) now caches `seo:all` (`30s` TTL, invalidated on `/admin/seo/save` & `/admin/settings/save`), keeping HTMLRewriter fast.
- **Non-Prod Guard**: Staging (`!isProductionOrigin(APP_ORIGIN)`) enforces `X-Robots-Tag: noindex, nofollow` and `<meta name="robots" content="noindex, nofollow" />` and `robots.txt` `Disallow: /`.
- **Crawl Endpoints**: `/sitemap.xml` and `/llms.txt` are live and verified (`200`).
- **Recommendations for CF-13**:
  - Implement per-page canonical tags, `hreflang` (`en` / `ja`), JSON-LD structured data (`Organization`, `WebSite`, `Service`, `FAQPage`), and bilingual SEO metadata fields.
  - Ensure any analytics integration respects CSP (`src/index.ts`) and cookie consent policy.
