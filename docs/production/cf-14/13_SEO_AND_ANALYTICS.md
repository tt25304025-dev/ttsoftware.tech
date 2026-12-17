# 13 — SEO & Analytics Acceptance (Status: **PASS**)

- **Previous Status**: CF-13 and CF-13B implemented `documentMetadata` (`HTMLRewriter`), Schema.org JSON-LD, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, and prod-gated GA4.
- **Implemented Changes**:
  - Verified `src/index.ts` and `src/services/document-metadata.ts` behavior:
    - Staging (`!isProductionOrigin(APP_ORIGIN)`): `robots.txt` returns `Disallow: /`, `sitemap.xml` and `llms.txt` emit `X-Robots-Tag: noindex, nofollow`, GA4 remains disabled.
    - Production (`APP_ORIGIN === 'https://ttsoftware.tech'`): canonical URLs, JSON-LD, Open Graph, Twitter Cards, `robots.txt` `Allow: /`, `sitemap.xml` (8 public pages).
- **Verification Evidence**:
  - `tests/seo-security.test.ts` (`4/4` PASS): Admin SEO validation blocks XSS/invalid GA4, propagates updates, keeps GA4 disabled on non-prod.
- **Remaining Limitations**: Pre-existing protected `index.html` retains duplicate `og:title`, 2 `<img>` tags missing `alt`, and legacy `?s={search_term_string}` `SearchAction` (locked under Frontend Design Lock; deferred for owner approval).
- **Owner Decisions**: Confirm GA4 (`G-XXXXXXXXXX`) remains disabled at launch until Consent Mode v2 is approved; submit `sitemap.xml` to Google Search Console and Bing Webmaster Tools **only after** DNS cutover.
- **Rollback Procedure**: Revert Worker version via `.github/workflows/rollback.yml`.
