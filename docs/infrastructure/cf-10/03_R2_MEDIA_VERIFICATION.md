# 03 — Cloudflare R2 Media Verification

## Status: BLOCKED (Owner Billing / Activation Approval Required)

- **CLI Check**: `npx wrangler r2 bucket list` returned:
  `Please enable R2 through the Cloudflare Dashboard. [code: 10042]`
- **Dashboard Check**: `/r2/overview` redirects to `/r2/plans` ("Get started with R2 for free" with an "Activate R2" button).
- Per strict protection rules, billing/R2 activation was **not** clicked without explicit owner approval.

## Official R2 Pricing & Free-Tier Allowances

- **Free Tier (Permanent Monthly Allowance)**:
  - Standard Storage: `10 GB-month` free
  - Class A Operations (writes/lists): `1,000,000` requests/month free
  - Class B Operations (reads/metadata): `10,000,000` requests/month free
  - Internet Egress: `$0` (zero egress fees)
- **Overages (if exceeded, Standard Storage)**:
  - Storage: `$0.0185 / GB-month`
  - Class A: `$4.50 / million`
  - Class B: `$0.36 / million`
- **Billing Requirement**: Activating R2 in Cloudflare Dashboard requires a valid payment method on file for overage protection.

## Code & Static Fallback Readiness

- `src/storage/media.ts` supports R2 byte-range requests (`206 Partial Content`, `416` on invalid range, `Accept-Ranges: bytes`, `ETag`, `304 Not Modified`, `Cache-Control: public, max-age=3600`, `X-Content-Type-Options: nosniff`) and falls back to `ASSETS.fetch` for static videos when `MEDIA` is not bound.
- `src/storage/upload.ts` validates magic bytes (`png`, `jpg`, `gif`, `webp`, `mp4`, `mov`, `webm`) up to `8 MiB`.
- `wrangler.cicd.jsonc` reserves `ttsoftware-cf01-prod-media` for production; once R2 is activated by the owner, create `ttsoftware-cf01-staging-media`, bind it under `env.staging.r2_buckets`, and upload the 4 large static media files (`>5 MiB`) to `static/`.
