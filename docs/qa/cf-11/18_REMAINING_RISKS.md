# 18 — Remaining Risks & Limitations

| Risk / Limitation | Severity | Notes |
|---|---|---|
| Production environment not provisioned | Info (Expected) | `wrangler.cicd.jsonc` `env.production` retains `REPLACE_WITH_*` placeholders; production deployment was intentionally out of scope for CF-11. |
| Large static assets (>5 MiB) | Low | `sl-last.webm`, `last-samu-alpha.webm`, `sl-last-ios-v2.webp`, and `sl-last-ios.webp` remain in `src/main/resources/static/` (`161.39 MiB` total static dir); deferred to CF-12 per owner rules. |
| Local vs Edge emulation | Info | Browser tests and load benchmarks ran against local `wrangler dev` + Playwright browser emulation; real physical iOS/Android hardware testing was not performed. |
| Unauthenticated staging Admin UI | Info | Staging `/admin/*` is gated by Cloudflare Access OTP; Admin CMS CRUD/media/reply was verified against local Workers + D1 + R2 and CF-10 staging evidence. |
