# 11 — Core Web Vitals (Lab Proxies)

| Page (Desktop Unthrottled) | LCP (Target <= 2.5s) | CLS (Target <= 0.1) | TBT (INP Lab Proxy) | Status |
|---|---|---|---|---|
| `/` | `2964 ms` | `0.0354` | `344 ms` | CLS PASS; LCP/TBT constrained by protected hero video & PNGs |
| `/solutions.html` | `452 ms` | `0.0005` | `77 ms` | **PASS** |
| `/process.html` | `520 ms` | `0` | `21 ms` | **PASS** |
| `/about.html` | `384 ms` | `0` | `0 ms` | **PASS** |
| `/contact.html` | `432 ms` | `0` | `0 ms` | **PASS** |

*Disclaimer*: Measurements are Playwright/CDP laboratory metrics, not CrUX real-user field data.
