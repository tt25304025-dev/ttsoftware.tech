# 02 — Cloudflare Free-Tier Audit

## 1. Official Cloudflare Free-Tier Limits (Verified `developers.cloudflare.com`)

| Service | Resource / Metric | Official Free-Tier Limit | Enforcement Notes |
|---|---|---|---|
| **Workers** | Requests | `100,000` / day (UTC reset) | Hard cap on Free plan |
| **Workers** | CPU Time | `10 ms` / invocation | Cold-start initialization is separate; brief spikes do not automatically fail unless sustained |
| **Workers** | Memory | `128 MB` / isolate | Per-isolate limit |
| **Workers** | Subrequests | `50` / invocation | Includes D1/R2/fetch subrequests |
| **Workers** | Bundle Size | `3 MiB` compressed | Current bundle: `172.08 KiB` gzip (`5.6%` of limit) |
| **D1** | Databases / Storage | `10` DBs, `500 MB` / DB (`5 GB` total) | Staging DB: `274 kB` (`0.05%`) |
| **D1** | Rows Read / Written | `5,000,000` read / day; `100,000` written / day | Staging 24h: `9,333` read (`0.19%`), `217` written (`0.22%`) |
| **R2** | Storage & Operations | `10 GB-mo`, `1M` Class A, `10M` Class B, `$0` egress | Staging R2: `38.1 MB` (`0.37%`), `4` objects |
| **Access** | Seats | Up to `50` users (Zero Trust Free) | 1 Admin seat active |
| **Resend** | Emails | `3,000` / month, `100` / day | Hard cap on Free tier |
| **GitHub Actions** | Minutes | Free for public repos (`ubuntu-latest`) | Public repo `tt25304025-dev/ttsoftware.tech` |

## 2. Shared Account Considerations

- Account `ab1b767ed8ca3e4a99cfee764a2dc833` also hosts `neverlost-japan` (CF-10 baseline: `300` reqs / 7d, `529` subrequests).
- **Current Monthly Cost**: **`$0.00 / month`**. No paid services activated.
