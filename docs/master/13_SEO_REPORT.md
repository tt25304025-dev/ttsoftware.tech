# 13 — Technical SEO Report

- **Staging Indexing Protection:** Non-production origins (`APP_ORIGIN !== 'https://ttsoftware.tech'`) automatically receive `X-Robots-Tag: noindex, nofollow`, `meta[name="robots"]` rewritten to `noindex, nofollow`, and `/robots.txt` `Disallow: /`.
- **Production Configuration:** Production (`https://ttsoftware.tech`) serves `Allow: /`, `Disallow: /admin`, `Disallow: /api/`, and `Sitemap: https://ttsoftware.tech/sitemap.xml`.
- **Sitemap:** Dynamic `/sitemap.xml` lists all 8 approved public pages.
- **Metadata:** `HTMLRewriter` applies Admin SEO overrides (`title`, `description`, `keywords`, `og_image`) server-side.
