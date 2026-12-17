# 17 — Cost & Usage Forecast

## 1. Current Staging Consumption & Free-Tier Headroom

- **Workers**: `100,000` reqs/day free; current staging + `neverlost-japan` combined < `1,000` reqs/day (`<1%` of allowance).
- **D1**: `5,000,000` rows read/day free; staging 24h `9,333` rows read (`0.19%`). With CF-12 indexes + isolate caching, per-visitor D1 row reads drop further.
- **R2**: `10 GB-month` storage, `1M` Class A, `10M` Class B free; staging uses `38.1 MB` (`0.37%`). `24h` video `Cache-Control` reduces repeat Class B reads.
- **Forecast**: At `$0.00 / month`, the site comfortably supports **10,000–25,000+ monthly visitors** within Cloudflare Free Tier limits (assuming `neverlost-japan` remains at current low volume).
