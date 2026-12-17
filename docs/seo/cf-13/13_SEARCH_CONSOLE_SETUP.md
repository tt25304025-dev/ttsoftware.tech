# 13 — Google Search Console Setup

## 1. Pre-Launch Rules

- **Do NOT** submit `https://ttsoftware-cf01-staging.rttthushan2.workers.dev` to Google Search Console.
- **Preserve** existing Google domain verification TXT records in production DNS (do not modify DNS during CF-13).
- **Do NOT** submit production sitemaps until CF-14 production launch is approved and completed.

## 2. Post-CF-14 Owner Actions

1. Open Google Search Console -> Domain property `ttsoftware.tech` (verified via existing DNS TXT record).
2. After CF-14 production deployment, verify `https://ttsoftware.tech/robots.txt` returns `Allow: /` and `Sitemap: https://ttsoftware.tech/sitemap.xml`.
3. Submit `https://ttsoftware.tech/sitemap.xml` in **Indexing -> Sitemaps**.
4. Inspect `/` and `/solutions.html` via **URL Inspection** to confirm `200 OK`, canonical `https://ttsoftware.tech/...`, and valid JSON-LD detection.
5. Monitor **Page indexing** and **Core Web Vitals** (CrUX field data) over the first 14–28 days.
