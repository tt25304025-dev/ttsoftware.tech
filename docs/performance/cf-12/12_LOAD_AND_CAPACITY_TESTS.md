# 12 — Load & Capacity Tests

## 1. Local Worker Sequential & Concurrent Benchmarks

- **30-request sequential API benchmark (after CF-12 cache + D1 indexes)**:
  - `/`: p50 `23.31 ms`, p95 `39.30 ms`, p99 `80.96 ms`
  - `/solutions.html`: p50 `13.24 ms`, p95 `19.59 ms`, p99 `20.12 ms`
  - `/api/solutions-catalogue`: p50 `12.03 ms`, p95 `13.81 ms`, p99 `14.60 ms` (`0` errors)
  - `/api/services`: p50 `11.93 ms`, p95 `14.22 ms`, p99 `20.81 ms` (`0` errors)
  - `/api/company-statistics`: p50 `11.81 ms`, p95 `14.31 ms`, p99 `14.81 ms` (`0` errors)
- **300-request concurrency benchmark (`10` concurrent x `5` batches x `6` routes)**: `0` errors.

## 2. Capacity Estimate & Assumptions

- With isolate caching (`15s` APIs, `30s` `seo_*`), D1 row reads on bursty public traffic drop near-zero per isolate, keeping daily consumption well below Cloudflare Free Tier limits (`100k` reqs/day, `5M` D1 rows read/day).
- Local `wrangler dev` throughput is bounded by single-process Node/workerd IPC and is not extrapolated linearly to edge PoP capacity.
