# 12 — Reliability & Load Test Report

## 1. Local Worker Concurrency & Latency Benchmark

Executed `50` requests per route (`5` batches of `10` concurrent requests, `300` total requests) against an isolated local `wrangler dev` + D1 instance:

| Route | Requests | Errors | p50 (ms) | p95 (ms) | p99 (ms) |
|---|---|---|---|---|---|
| `/health` | 50 | 0 | 150.90 | 249.17 | 271.38 |
| `/` | 50 | 0 | 344.58 | 374.79 | 376.19 |
| `/solutions.html` | 50 | 0 | 200.12 | 336.68 | 345.78 |
| `/api/solutions-catalogue` | 50 | 0 | 126.68 | 244.79 | 247.65 |
| `/api/services` | 50 | 0 | 189.93 | 262.31 | 262.71 |
| `/api/company-statistics` | 50 | 0 | 159.00 | 200.78 | 205.76 |

*Note*: Local `wrangler dev` (`workerd` + local SQLite) includes local Node/workerd IPC overhead; edge latency is lower.

## 2. Bounded Staging Latency Check

5 sequential requests per endpoint to `https://ttsoftware-cf01-staging.rttthushan2.workers.dev`:
- `/health`: `[541.8, 169.3, 38.9, 40.8, 24.5]` ms (cold start `541.8 ms`, warm `24.5–40.8 ms`, `0` errors)
- `/api/solutions-catalogue`: `[241.8, 52.9, 31.0, 41.1, 42.7]` ms (`0` errors)

## 3. Bundle, Static Assets & Browser Memory

- **Worker Bundle**: `962.61 KiB` uncompressed / `171.42 KiB` gzip (well under Cloudflare Workers Free 3 MiB compressed limit).
- **Static Assets**: `298` files, `161.39 MiB` total.
- **Browser JS Heap**: `8 MB` (`performance.memory.usedJSHeapSize`) on desktop `/` in Chromium.
