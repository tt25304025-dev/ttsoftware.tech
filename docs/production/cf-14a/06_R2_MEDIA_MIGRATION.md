# 06 — Production R2 Media Migration Rehearsal

## 1. Media Inventory & Integrity

- **Static Assets**: `298` protected files (`161.39 MiB` total) verified byte-for-byte against `backups/cf-13-baseline/frontend-sha256-baseline.json` (`298/298` matched).
- **Large Media (>5 MiB)**:
  - `last-samu-alpha.webm` (`14.99 MiB`) — **Uploaded on staging R2** (`static/last-samu-alpha.webm`)
  - `sl-last.webm` (`17.42 MiB`) — **Uploaded on staging R2** (`static/sl-last.webm`)
  - `new.mp4` (`1.94 MiB`) & `new.mov` (`1.95 MiB`) — **Uploaded on staging R2** (`static/new.mp4`, `static/new.mov`)
  - `sl-last-ios-v2.webp` (`6.39 MiB`) & `sl-last-ios.webp` (`5.75 MiB`) — Warned by `check-cloudflare-limits.mjs` (currently served from `ASSETS`, optional R2 migration).
- **Server `/uploads/`**: **BLOCKED** — Must be archived from the live server if any CMS uploads exist outside `src/main/resources/static/`.

## 2. R2 Delivery & Range Request Verification

- `src/storage/media.ts` (`deliver()`) serves `static/*` and `uploads/cms/*` with:
  - Exact `Content-Type` (`video/mp4`, `video/webm`, `video/quicktime`, `image/*`), `X-Content-Type-Options: nosniff`.
  - `Accept-Ranges: bytes`, `206 Partial Content`, `If-Range`, `416 Range Not Satisfiable`, `ETag` / `304 Not Modified` (preserving video seeking).
  - `Cache-Control: public, max-age=86400, stale-while-revalidate=604800` on static videos, falling back to `c.env.ASSETS.fetch()` if R2 object is absent.

## 3. Production R2 Migration Plan (CF-14B)

1. Provision `ttsoftware-cf01-prod-media` (never share `ttsoftware-cf01-staging-media`).
2. Upload `new.mp4`, `new.mov`, `sl-last.webm`, `last-samu-alpha.webm` under `static/` with exact `Content-Type` via `wrangler r2 object put --remote`.
3. Upload any `/uploads/cms/*` files from the server archive under `uploads/cms/`.
4. Verify `200`, `206` byte-range seeking, and SHA-256 parity.
