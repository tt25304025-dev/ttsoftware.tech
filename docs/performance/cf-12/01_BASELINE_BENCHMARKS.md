# 01 — Baseline Benchmarks

## 1. Unthrottled Browser Baselines (Local `wrangler dev`)

| Page | Desktop TTFB | Desktop FCP | Desktop LCP | Desktop CLS | Desktop TBT | Mobile LCP | Mobile CLS | Transfer (KB) |
|---|---|---|---|---|---|---|---|---|
| `/` | `26.1 ms` | `552 ms` | `2964 ms` | `0.0354` | `344 ms` | `592 ms` | `0` | `4541` (D) / `3844` (M) |
| `/solutions.html` | `20.7 ms` | `320 ms` | `452 ms` | `0.0005` | `77 ms` | `404 ms` | `0.0011` | `6633` |
| `/process.html` | `16.6 ms` | `380 ms` | `520 ms` | `0` | `21 ms` | `288 ms` | `0` | `3891` (D) / `3609` (M) |
| `/about.html` | `9.9 ms` | `280 ms` | `384 ms` | `0` | `0 ms` | `408 ms` | `0` | `6313` |
| `/contact.html` | `11.2 ms` | `320 ms` | `432 ms` | `0` | `0 ms` | `288 ms` | `0` | `3809` (D) / `2817` (M) |

## 2. Staging HTTP Baselines (`https://ttsoftware-cf01-staging.rttthushan2.workers.dev`)

- `/`: `584.7 ms` (cold), `245,015` bytes, `Cache-Control: no-store`, `CF-Cache-Status: HIT`, `Content-Encoding: br`
- `/solutions.html`: `51.3 ms`, `27,948` bytes, `no-store`, `br`
- `/api/solutions-catalogue`: `65.5 ms`, `1,209` bytes, `no-store`, `cf-cache: null`, `br`
- `/api/company-statistics`: `131.8 ms`, `726` bytes, `no-store`, `cf-cache: null`, `br`
