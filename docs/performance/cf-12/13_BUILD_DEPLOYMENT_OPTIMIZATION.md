# 13 — Build & Deployment Optimization

## 1. Bundle & Asset Metrics

- **Worker Bundle**: `965.05 KiB` uncompressed / `172.08 KiB` gzip (`5.6%` of Cloudflare's `3 MiB` compressed limit).
- **Dependencies**: Production dependencies (`hono`, `jose`, `zod`) are minimal and tree-shaken by Wrangler; `mysql2` is in `devDependencies` only (used by `scripts/migrate-mysql.mjs`, not bundled into Worker).
- **Static Assets**: `298` files (`161.39 MiB`). Preserved intact for local dev, SHA-256 verification, and rollback compatibility.
- **D1 Migrations**: `4` migrations (`0001`–`0004`) validated idempotently in CI.
