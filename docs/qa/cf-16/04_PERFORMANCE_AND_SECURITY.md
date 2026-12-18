# Performance and defensive configuration

Single cold desktop Chromium samples at 1440×900, five seconds after DOMContentLoaded. Local Wrangler uses a populated fixture and different caching, compression, hardware and network conditions. These are diagnostic samples, unsuitable for estimating production speedup.

| Homepage | TTFB | FCP | LCP | CLS | Requests | Transfer bytes | Browser API calls |
|---|---:|---:|---:|---:|---:|---:|---:|
| Production baseline | 823 ms | 1288 ms | 3172 ms | 0.054 | 68 | 5485455 | 10 |
| Local candidate | 160 ms | 696 ms | 696 ms | 0.084 | 37 | 9340069 | 0 |

The candidate reduced API waterfalls. The sampled transfer and CLS increased. Repeat on the same deployed environment. The homepage data path issues eleven D1 statements by source count, including navigation and settings. Production query telemetry, real-user interaction latency and field Web Vitals were unavailable. Solutions retains one catalogue fetch. Documents and editorial APIs use no-store to avoid stale publication state. R2 range, validators and MIME handling are unchanged.

Public script nonces replace inline script permission. Inline styles and HTTPS images remain compatible with current templates and CMS. Permissions Policy disables camera, microphone and geolocation. The Admin nonce policy, Access assertion checks and same-origin restrictions remain active. Staging has distinct bindings, no indexing and no outgoing mail. The provider accepting mail is not proof of inbox delivery.
