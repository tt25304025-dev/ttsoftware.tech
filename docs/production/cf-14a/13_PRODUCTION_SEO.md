# 13 — Production SEO, Indexing & Privacy Configuration

## 1. Environment-Gated SEO Behavior

- **Staging (`ttsoftware-cf01-staging.rttthushan2.workers.dev`)**:
  - Remains strictly non-indexable (`robots.txt`: `Disallow: /`, `X-Robots-Tag: noindex, nofollow`, `<meta name="robots" content="noindex, nofollow">`).
  - GA4 analytics disabled (`!isProductionOrigin(APP_ORIGIN)`).
- **Production (`https://ttsoftware.tech`)**:
  - Canonical URLs, `robots.txt`, `sitemap.xml` (`8` URLs), Schema.org JSON-LD, Open Graph, and meta descriptions activate automatically when `APP_ORIGIN === "https://ttsoftware.tech"`.
  - **Analytics (GA4)**: Remains disabled until owner enters an approved `ga4_measurement_id` (`G-XXXXXXXXXX`) in `/admin/settings` and approves Consent Mode v2 / privacy policy updates.

## 2. DNS & Verification Preservation

- Existing `google-site-verification` TXT records (`4wONA10kkja5dhuUZK1ND8sNRRBjBis419eO2A2KL_E` and `7iBkR02opM4jtDTZw9k3m5Pg2XbHdu245TJf19WL4hs`) must be preserved untouched during DNS cutover.
- No sitemaps submitted and no production tracking activated during CF-14A.
