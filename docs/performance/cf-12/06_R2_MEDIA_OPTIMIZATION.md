# 06 — R2 Media Delivery & Duplication Analysis

## 1. Duplicated Media Files Audit

| File | Size | In `static/` | In R2 `static/` | Served By (Staging/Prod) |
|---|---|---|---|---|
| `new.mp4` | `1.94 MiB` | Yes | Yes | R2 `static/new.mp4` (falls back to `ASSETS` if R2 missing) |
| `new.mov` | `1.95 MiB` | Yes | Yes | R2 `static/new.mov` (falls back to `ASSETS` if R2 missing) |
| `sl-last.webm` | `17.42 MiB` | Yes | Yes | R2 `static/sl-last.webm` (falls back to `ASSETS` if R2 missing) |
| `last-samu-alpha.webm` | `14.99 MiB` | Yes | Yes | R2 `static/last-samu-alpha.webm` (falls back to `ASSETS` if R2 missing) |

- **Local Development Dependency**: `scripts/test-worker.mjs` seeds `new.mp4` into local R2, while `wrangler dev` relies on `ASSETS` fallback for the remaining videos unless seeded via `scripts/seed-media.mjs`.
- **Safe Packaging Strategy**: Original files in `src/main/resources/static/` are preserved untouched for local dev, SHA-256 verification, and rollback safety. In a future CI deploy step (once `ASSETS` fallback is no longer needed), `.assetsignore` in CI build staging can exclude the 4 `static/` R2 videos to trim Workers Static Assets upload by `36.30 MiB`.

## 2. R2 Delivery & Caching Optimization

- Raised `staticVideos` `Cache-Control` in `src/storage/media.ts` from `public, max-age=3600` to `public, max-age=86400, stale-while-revalidate=604800` while preserving `ETag`, `Last-Modified`, `304`, `206`, `416`, and `X-Content-Type-Options: nosniff`.
