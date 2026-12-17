# 11 — Performance and Free-Tier Validation

- **Account Plan**: Cloudflare Free Plan (`ttsoftware.tech`), Zero Trust Free ($0/month, 2/50 seats).
- **Bundle & Static Asset Limits (`check-cloudflare-limits.mjs`)**: **PASS**
  - Worker bundle: `974.97 KiB` uncompressed / `174.76 KiB` gzip (well under 64 MiB limit & 3 MiB advisory gzip threshold).
  - Static assets: `298` files, `161.39 MiB` total (under 20,000 free file count & 25 MiB per-file limit).
  - D1 storage: `0.35 MB` (well under 5 GB free tier).
  - R2 storage: `~38.06 MB` across 4 videos (well under 10 GB/month free tier).
- **Live Candidate CPU/Latency/Browser Metrics**: **NOT_VERIFIED** (pending `ttsoftware-cf01-prod` deployment).

Status: **PARTIAL** (Static/bundle/storage limits **PASS**; live candidate telemetry **NOT_VERIFIED**)
