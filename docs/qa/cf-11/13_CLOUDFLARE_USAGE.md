# 13 — Cloudflare Usage & Free-Tier Verification

## 1. Official Cloudflare Free-Tier Limits (Verified via `developers.cloudflare.com`)

| Service | Metric | Official Free-Tier Limit |
|---|---|---|
| **Workers** | Requests | `100,000` / day |
| **Workers** | CPU Time | `10 ms` / invocation |
| **Workers** | Memory | `128 MB` / Worker |
| **Workers** | Subrequests | `50` / request |
| **D1** | Databases / Account | `10` |
| **D1** | Max DB Size | `500 MB` / DB (`5 GB` total) |
| **D1** | Rows Read | `5,000,000` / day |
| **D1** | Rows Written | `100,000` / day |
| **D1** | Time Travel | `7` days |
| **R2** | Storage | `10 GB-month` |
| **R2** | Class A Operations (writes/lists) | `1,000,000` / month |
| **R2** | Class B Operations (reads) | `10,000,000` / month |
| **R2** | Egress | `$0` (free) |

## 2. Live Staging Resource Usage (`wrangler d1 info` & `wrangler r2 bucket info`)

- **D1 (`ttsoftware-cf01-staging-db`, `034ab7cc-09ed-4af9-9f22-018f5d2e82de`)**:
  - Region: `APAC`, `25` application tables, `274 kB` database size (`0.05%` of 500 MB).
  - 24h usage: `966` read queries, `89` write queries, `9,333` rows read (`0.19%` of 5M/day), `217` rows written (`0.22%` of 100k/day).
- **R2 (`ttsoftware-cf01-staging-media`)**:
  - Location: `APAC`, `Standard`, `4` objects, `38.1 MB` (`0.37%` of 10 GB/month).
- **Workers (`ttsoftware-cf01-staging`)**:
  - CF-10 baseline 7d CPU: `1.15 ms` p50, `16.72 ms` p99 (`0` errors).
- **Account Safety**: Unrelated projects (`neverlost-japan`) untouched; no paid plans activated; current monthly cost remains `$0.00`.
