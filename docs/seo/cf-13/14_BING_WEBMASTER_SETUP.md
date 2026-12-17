# 14 — Bing Webmaster Tools Setup

## 1. Pre-Launch Rules

- **Do NOT** submit `https://ttsoftware-cf01-staging.rttthushan2.workers.dev` to Bing Webmaster Tools.
- **Do NOT** submit production sitemaps until CF-14 production launch is completed.

## 2. Post-CF-14 Owner Actions

1. Sign in to **Bing Webmaster Tools** (`bing.com/webmasters`).
2. Import the verified `ttsoftware.tech` property directly from Google Search Console (or verify via DNS CNAME/TXT record).
3. Submit `https://ttsoftware.tech/sitemap.xml` under **Sitemaps**.
4. Verify Microsoft Copilot / Bingbot crawlability (`robots.txt` `Allow: /`) and monitor **URL Inspection** and **SEO Reports**.
