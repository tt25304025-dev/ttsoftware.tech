# 08 — Performance Report

Measured on live staging (`https://ttsoftware-cf01-staging.rttthushan2.workers.dev`, Chromium 1280x800):

| Route | TTFB (ms) | FCP (ms) | LCP (ms) | CLS | Transfer (KiB) | Requests |
|---|---:|---:|---:|---:|---:|---:|
| `/` | 39 | 380 | 912 | 0.0284 | 4,828 | 62 |
| `/solutions.html` | 69 | 312 | 708 | 0.0010 | 6,772 | 46 |
| `/process.html` | 50 | 380 | 548 | 0.0000 | 3,680 | 33 |
| `/about.html` | 64 | 316 | 516 | 0.0000 | 6,001 | 28 |
| `/contact.html` | 54 | 268 | 476 | 0.0000 | 3,497 | 25 |

- **Bounded Staging Load Test (50 requests, concurrency 5):** `0` errors (0%), `p50: 67 ms`, `p95: 143 ms`, `max: 163 ms`.
