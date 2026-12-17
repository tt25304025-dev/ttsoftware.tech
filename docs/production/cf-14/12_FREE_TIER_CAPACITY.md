# 12 — Free-Tier & Cost Capacity (Status: **PASS**)

- **Previous Status**: CF-14A identified account-wide Workers quota sharing with `neverlost-japan` and `ttsoftware-cf01-staging`.
- **Implemented Changes**:
  - Verified `node scripts/ci/check-cloudflare-limits.mjs` -> `PASS`.
  - Modeled traffic scenarios across `100` to `10,000` visitors/day using measured asset counts and Worker isolate caching.

| Daily Visitors | Est. Worker Requests/Day (with `run_worker_first`) | Est. D1 Rows Read/Day (15s/30s cache) | Est. R2 Class B Ops/Month (24h CDN cache) | Free-Tier Risk |
| ---: | ---: | ---: | ---: | --- |
| **100** | ~1,200 – 2,000 | ~2,000 – 10,000 | < 10,000 | **LOW** |
| **500** | ~6,000 – 10,000 | ~10,000 – 50,000 | < 50,000 | **LOW** |
| **1,000** | ~12,000 – 20,000 | ~20,000 – 100,000 | < 100,000 | **LOW–MEDIUM** |
| **5,000** | ~60,000 – 100,000 | ~100,000 – 500,000 | < 500,000 | **HIGH** (approaches 100k/day account cap) |
| **10,000** | ~120,000 – 200,000 | ~200,000 – 1,000,000 | < 1,000,000 | **EXCEEDS FREE TIER** (`429`/`1015` or Workers Paid \$5/mo) |

- **Likely First Bottleneck**: Account-wide **Workers 100,000 requests/day** free limit (shared with `neverlost-japan` and `ttsoftware-cf01-staging`).
- **Remaining Limitations**: Free tier does not guarantee unlimited traffic; no paid plan activated.
- **Owner Decisions**: Acknowledge account-wide sharing risk and upgrade trigger (Workers Paid \$5/mo if daily account requests approach `80k/day`).
- **Rollback Procedure**: Temporarily route traffic back to origin server if free-tier quota is exhausted during an unexpected spike.
