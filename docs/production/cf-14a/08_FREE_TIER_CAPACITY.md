# 08 — Cloudflare Plan, Free-Tier Capacity & Account Sharing

## 1. Account-Wide Sharing Audit

This Cloudflare account (`ab1b767ed8ca3e4a99cfee764a2dc833`) hosts **multiple projects**:
- **6 Zones**: `ttsoftware.tech`, `nijotours.com`, `techtitansdev.online`, `thushanrathnayaka.com`, `tronai.tech`, `ttcomputers.tech`.
- **2 Existing Workers**: `neverlost-japan`, `ttsoftware-cf01-staging`.
- **2 Tunnels**: `nijotours` (`healthy`), `ttsoftware` (`down`).

## 2. Current Measured Footprint (`ttsoftware-cf01`)

- **Worker Bundle**: `972.52 KiB` uncompressed / `174.14 KiB` gzip (Free limit: `3 MiB` compressed).
- **Static Assets**: `298` files, `161.39 MiB` total (Workers Static Assets free limit: `25 MiB` per file).
- **D1**: `staging-d1-export.sql` is `16.77 KiB` (`25` tables); production expected `< 5 MiB`.

## 3. Free-Tier Allowances & Traffic Scenarios

| Service | Free-Tier Allowance (Account-Wide) | Estimated Prod Usage (Low: 500 visits/day) | Burst Risk (10k visits/day or Bot Crawl) |
| --- | --- | --- | --- |
| **Workers Requests** | 100,000 req/day (shared across all Workers!) | ~5,000–10,000 req/day | **HIGH**: `run_worker_first` intercepts `/` and `/*.html`; shared with `neverlost-japan` & staging |
| **Workers CPU** | 10 ms CPU / invocation | < 2 ms avg | **MEDIUM**: Heavy SSR/JSON-LD or uncached queries |
| **D1 Reads / Writes** | 5M rows read/day, 100k rows written/day, 5 GB storage | ~10k–50k reads/day (mitigated by 15s/30s isolate cache) | **MEDIUM**: Uncached bots hitting `/api/*` |
| **R2 Storage / Ops** | 10 GB/mo, 1M Class A, 10M Class B | ~40 MB, < 50k Class B/mo | **HIGH if uncached**: Video streaming without CDN cache; mitigated by `max-age=86400` |
| **Cloudflare Access** | Up to 50 seats (Zero Trust Free) | 1–3 Admin seats | **LOW** |
| **Resend** | 3,000 emails/mo, 100/day | < 100/mo | **LOW** (rate-limited at 5/15m per IP) |
| **GitHub Actions** | 2,000 min/mo (free private) / unlimited public | ~3 min/deploy | **LOW** |

> [!WARNING]
> **Free hosting does NOT guarantee zero future costs or unlimited traffic.** Account-wide Workers daily request quotas (`100k/day`) are shared with `neverlost-japan` and `ttsoftware-cf01-staging`. Exceeding free limits causes `429`/`1015` rate-limiting or requires upgrading to Workers Paid (\$5/mo). Monitor Cloudflare Analytics daily post-cutover.
