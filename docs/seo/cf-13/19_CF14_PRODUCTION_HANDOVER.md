# 19 — CF-14 Production Handover

## 1. Pre-Production Checklist (Verified on `main` `882f424ca8717bbf1fe42c3b50219d9e2908bb1d`)

- [x] Staging remains non-indexable (`robots.txt` `Disallow: /`, `X-Robots-Tag: noindex, nofollow`, `<meta name="robots" content="noindex, nofollow">`).
- [x] Staging GA4 analytics remain disabled (`!isProductionOrigin(APP_ORIGIN)`).
- [x] All `8` public pages emit valid canonicals, OG/Twitter metadata, and valid Schema.org JSON-LD.
- [x] Protected frontend (`298/298` files) verified byte-for-byte identical.
- [x] Staging deployment (`49991198419`) and rollback readiness (`c6366ff` prior `main` commit) verified.
- [x] Production deployment NOT executed during CF-13 / CF-13B.

## 2. Controlled CF-14 Launch Sequence

1. Complete CF-10/CF-11 production Cloudflare provisioning (`ttsoftware-cf01-prod-db`, `ttsoftware-cf01-prod-media`, Access app, GitHub `production` secrets).
2. Deploy approved `main` commit via `.github/workflows/deploy-production.yml` (`APP_ORIGIN=https://ttsoftware.tech`).
3. Verify `https://ttsoftware.tech/robots.txt` (`Allow: /`), `https://ttsoftware.tech/sitemap.xml` (`200 OK`), and `X-Robots-Tag` absence on production HTML.
4. Set `ga4_measurement_id` in production `/admin/settings` and verify `gtag.js` loads only on `https://ttsoftware.tech`.
5. Submit `https://ttsoftware.tech/sitemap.xml` to Google Search Console and Bing Webmaster Tools.
