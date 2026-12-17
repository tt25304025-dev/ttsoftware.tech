# 09 — Protected Production Candidate

- **Candidate Origin**: `https://ttsoftware-cf01-prod.rttthushan2.workers.dev` (`workers_dev: true`, `preview_urls: false`).
- **Pre-Launch Protections**:
  - `isProductionOrigin(APP_ORIGIN)` evaluates to `false` for `workers.dev` -> `/robots.txt` serves `Disallow: /`, HTML/sitemap/llms responses include `X-Robots-Tag: noindex, nofollow`, and GA4 script injection is disabled.
  - Custom domain `ttsoftware.tech` and existing DNS/Tunnels are untouched.
- **Deployment Status**: **BLOCKED** — awaiting PR merge to `main`, `CLOUDFLARE_API_TOKEN_PROD`, and manual owner approval of `.github/workflows/deploy-production.yml`.

Status: **BLOCKED**
