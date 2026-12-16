# 06 — Cloudflare Infrastructure

- **Account:** `Rttthushan2@gmail.com's Account` (`ab1b767ed8ca3e4a99cfee764a2dc833`)
- **Staging Worker:** `ttsoftware-cf01-staging` (Version `d897496f-c75b-4e27-b0c9-3e714f3a0e29`, startup `27 ms`, `962.20 KiB` / `171.30 KiB` gzip)
- **Staging D1:** `ttsoftware-cf01-staging-db` (`034ab7cc-09ed-4af9-9f22-018f5d2e82de`)
- **R2:** Not activated (`code: 10042`). Staging uses `ASSETS` fallback; Admin media uploads return `503` cleanly until R2 is enabled.
- **Cloudflare Access:** `ACCESS_TEAM` and `ACCESS_AUDIENCE` pending owner setup; Admin routes fail closed (`401` / `302`).
