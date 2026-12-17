# Staging Deployment Guide

## Staging Environment

- **URL**: `https://ttsoftware-cf01-staging.rttthushan2.workers.dev`
- **Worker**: `ttsoftware-cf01-staging`
- **D1 Database**: `ttsoftware-cf01-staging-db` (`034ab7cc-09ed-4af9-9f22-018f5d2e82de`)

## Automated Deployment Flow

1. Merge an approved PR (with passing `Required CI Gate`) into `main`.
2. `.github/workflows/deploy-staging.yml` triggers automatically on `push` to `main`.
3. It validates `wrangler.cicd.jsonc --env staging`, applies D1 migrations (`--remote`), deploys the Worker, records the Worker version, and runs `scripts/ci/post-deploy-smoke.mjs`.

## Required GitHub `staging` Environment Configuration

- **Secrets**:
  - `CLOUDFLARE_ACCOUNT_ID`
  - `CLOUDFLARE_API_TOKEN_STAGING` (least-privilege token scoped to Workers Scripts Write + D1 Write + Account Read)
- **Variables**:
  - `STAGING_URL` = `https://ttsoftware-cf01-staging.rttthushan2.workers.dev`

## Search Engine Exclusion

Staging automatically sets `X-Robots-Tag: noindex, nofollow` and restricts `/robots.txt` on `*.workers.dev` hosts so staging is never indexed by search engines.
