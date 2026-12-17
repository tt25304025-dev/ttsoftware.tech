# 10 — Mobile & Network Performance

Measured on `/` (`390x844` mobile viewport) via Chrome DevTools Protocol (`Emulation.setCPUThrottlingRate` + `Network.emulateNetworkConditions`):

| Profile | Bandwidth / RTT / CPU | TTFB | FCP | LCP | CLS | TBT | Transfer (KB) | Reqs |
|---|---|---|---|---|---|---|---|---|
| Mobile Unthrottled | Native / 0 ms / 1x | `15.3 ms` | `212 ms` | `592 ms` | `0` | `84 ms` | `3844` | `59` |
| Mobile Fast 4G | `1.6 Mbps` / `150 ms` / 4x | `150.1 ms` | `2516 ms` | `9288 ms` | `0.01` | `2133 ms` | `3418` | `80` |
| Mobile 3G | `750 Kbps` / `100 ms` / 4x | `100.1 ms` | `4264 ms` | `21896 ms` | `0.0098` | `1878 ms` | `3418` | `80` |
| Mobile Slow 4G | `400 Kbps` / `400 ms` / 4x | `400.0 ms` | `7900 ms` | `34348 ms` | `0.0098` | `2306 ms` | `3844` | `82` |

*Note*: These are laboratory CDP emulation measurements, not real-user field CrUX data. Throttled mobile LCP is dominated by `3.4–3.8 MB` initial payload (large PNGs + hero video).
