# 08 — JavaScript Profiling

## 1. Main-Thread & Memory Metrics (Playwright PerformanceObserver)

| Page | Desktop Long Tasks | Desktop TBT | Mobile Long Tasks | Mobile TBT | JS Heap (MB) |
|---|---|---|---|---|---|
| `/` | `3` | `344 ms` | `1` | `84 ms` | `5` |
| `/solutions.html` | `3` | `77 ms` | `1` | `119 ms` | `3` |
| `/process.html` | `1` | `21 ms` | `1` | `19 ms` | `3` |
| `/about.html` | `0` | `0 ms` | `0` | `0 ms` | `2` |
| `/contact.html` | `0` | `0 ms` | `0` | `0 ms` | `2` |

## 2. Findings

- Total JS across all `19` static scripts is `959.56 KB` (`cms-frontend.js` `73 KB`, `i18n.js` `110 KB`).
- Under `4x` CPU throttling on `/`, TBT rises to `1,775–2,306 ms` due to synchronous `i18n.js` + GSAP initialization + hero video decode.
- Per Phase 02 rules, frontend JS was not refactored or altered (`298/298` static files byte-identical).
