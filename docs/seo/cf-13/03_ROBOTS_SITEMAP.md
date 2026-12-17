# 03 — Robots & Sitemap Engineering

## 1. `robots.txt` Configuration (`src/index.ts`)

- **Staging / Non-Production (`!isProductionOrigin(c.env.APP_ORIGIN)`)**:
  ```text
  User-agent: *
  Disallow: /
  ```
  - Verified live on `https://ttsoftware-cf01-staging.rttthushan2.workers.dev/robots.txt` (`200 OK`, `Cache-Control: public, max-age=300`).
  - Staging HTML, `/sitemap.xml`, and `/llms.txt` also return `X-Robots-Tag: noindex, nofollow` and `<meta name="robots" content="noindex, nofollow" />`.
- **Future Production (`APP_ORIGIN === 'https://ttsoftware.tech'`)**:
  ```text
  User-agent: *
  Allow: /
  Disallow: /admin
  Disallow: /admin/
  Disallow: /api/
  Sitemap: https://ttsoftware.tech/sitemap.xml
  ```
  - Excludes Admin pages, authentication routes (`/admin/login`, `/admin/logout`), and private/public APIs (`/api/*`).

## 2. `sitemap.xml` Configuration (`src/index.ts`)

- **Included Canonical URLs (8 total)**:
  - `https://ttsoftware.tech/`
  - `https://ttsoftware.tech/solutions.html`
  - `https://ttsoftware.tech/process.html`
  - `https://ttsoftware.tech/about.html`
  - `https://ttsoftware.tech/contact.html`
  - `https://ttsoftware.tech/privacy-policy.html`
  - `https://ttsoftware.tech/cookie-policy.html`
  - `https://ttsoftware.tech/terms-and-conditions.html`
- **Excluded**: `/admin/*`, `/api/*`, `/services.html` (301), `/projects.html` (301), draft/hidden CMS records, and `/health`.
- **`<lastmod>` Policy**: Omitted rather than fabricated because D1 editorial tables (`services`, `projects`, `faq_items`, `site_settings`) do not currently store `updated_at` timestamps. Per Google Search Central guidelines, `<lastmod>` should only be emitted when backed by accurate modification timestamps.

## 3. Staging-to-Production Safety

- `isProductionOrigin(c.env.APP_ORIGIN)` strictly checks `appOrigin === 'https://ttsoftware.tech'`. Staging (`ttsoftware-cf01-staging.rttthushan2.workers.dev`) and local dev cannot leak into production indexing, and staging `robots.txt` restrictions cannot carry over to production.
