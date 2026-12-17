# 02 — Cloudflare Workers & D1 Verification

## Account & Resource Inventory

- **Account**: `Rttthushan2@gmail.com's Account` (`ab1b767ed8ca3e4a99cfee764a2dc833`)
- **Staging Worker**: `ttsoftware-cf01-staging` (`https://ttsoftware-cf01-staging.rttthushan2.workers.dev`)
- **Deployed Version**: `5dc45ad9-badd-469f-b7e2-8041c14282eb` (`2026-12-17T02:30:09.939Z`)
- **Staging D1 Database**: `ttsoftware-cf01-staging-db` (`034ab7cc-09ed-4af9-9f22-018f5d2e82de`, region `APAC` / colo `NRT`)
- **Unrelated Workers**: `neverlost-japan` (untouched)

## D1 Integrity & Migrations

- `wrangler d1 migrations list DB --config wrangler.cicd.jsonc --env staging --remote`: `No migrations to apply!` (3 migrations applied).
- Remote table count: `27` tables (`274,432` bytes / `~0.26 MB`).
- Synthetic staging data verified: `services: 1`, `projects: 1`, `admin_users: 1` (`owner` / `rttthushan2@gmail.com`, `ADMIN`, `enabled: 1`), `contact_messages: 0`, `media_files: 0`.
- Local fresh & idempotent migration validation (`scripts/ci/validate-migrations.mjs`): **PASS** (3 migrations, 26 local tables verified).

## Live Staging Endpoints & Headers

- `node scripts/ci/post-deploy-smoke.mjs https://ttsoftware-cf01-staging.rttthushan2.workers.dev`: **7/7 PASS**
  - `/health` -> `200` (`{"status":"ok"}`)
  - `/` -> `200` (with CSP, `X-Request-Id`, `X-Robots-Tag: noindex, nofollow`)
  - `/solutions.html` -> `200`
  - `/services` -> `301`, `/projects` -> `301`
  - `/api/services`, `/api/projects`, `/api/stats` -> `200`
  - `/admin/dashboard` -> `302` (Cloudflare Access login redirect)
- `/sitemap.xml` and `/llms.txt` -> `200` with `X-Robots-Tag: noindex, nofollow`.
- `/robots.txt` -> `200` (`Disallow: /` on non-production origin).

## Rollback & Restoration Verification

1. Rolled back `ttsoftware-cf01-staging` to `d897496f-c75b-4e27-b0c9-3e714f3a0e29` -> 7/7 smoke checks **PASS**.
2. Restored `ttsoftware-cf01-staging` to `5dc45ad9-badd-469f-b7e2-8041c14282eb` -> 7/7 smoke checks **PASS**.
