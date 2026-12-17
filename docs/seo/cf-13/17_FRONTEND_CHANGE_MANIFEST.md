# 17 — Frontend Change Manifest & Integrity Verification

## 1. Protected Frontend SHA-256 Verification

- Baseline generated at CF-13 start: `../backups/cf-13-baseline/frontend-sha256-baseline.json` (`298` files in `src/main/resources/static/`).
- Post-implementation verification: **`298 / 298` files byte-for-byte identical (`Changed: 0`)**.
- Zero unauthorized changes to layouts, colors, typography, navigation, header/footer, background images, Samurai/Sri Lankan characters, hero videos, GSAP animations, mobile doors, or visible copy.

## 2. Backend Files Modified in CF-13

| File | Purpose | Visual Impact |
|---|---|---|
| `src/services/document-metadata.ts` | Canonical fallback injection, missing OG/Twitter card tags, Schema.org JSON-LD (`AboutPage`, `ContactPage`, `WebPage`, `Organization`, `BreadcrumbList`), and prod-gated GA4 injection | None |
| `src/services/public-content.ts` | Added `seo_*_ja` bilingual metadata keys and `ga4_measurement_id` to `publicSettings` | None |
| `src/routes/admin.ts` | Added `<`/`>` injection guard on `seo_*` text values and `^G-[A-Z0-9]{6,16}$` validation on `ga4_measurement_id` | None |
| `tests/seo-security.test.ts` | Added regression tests for canonicals, OG/Twitter, JSON-LD parsing, Admin SEO validation, and staging GA4 isolation | None |
