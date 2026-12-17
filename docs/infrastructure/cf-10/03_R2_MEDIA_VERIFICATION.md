# 03 — Cloudflare R2 Media Verification

## Status: VERIFIED (Staging R2 Active & Tested)

- **Staging Bucket**: `ttsoftware-cf01-staging-media` (location `APAC`, storage class `Standard`)
- **Binding**: `MEDIA` in `wrangler.cicd.jsonc` (`env.staging.r2_buckets`)
- **Deployed Worker Version**: `6ff5ed9b-5b68-4c44-bbcd-a0f2af9ca6d7` (`Deploy Staging` run `49962997514`)
- **Production Bucket**: `ttsoftware-cf01-prod-media` (reserved in `env.production.r2_buckets`, not provisioned)

## Uploaded Static Media (`static/` prefix)

| R2 Key | MIME Type | Size (bytes) | HTTP 206 Range Test |
|---|---|---|---|
| `static/new.mp4` | `video/mp4` | `2,038,549` | `206 bytes 0-1023/2038549`, mid-seek `1048576-2038548/2038549` |
| `static/new.mov` | `video/quicktime` | `2,039,556` | `206 bytes 0-1023/2039556`, mid-seek `1048576-2039555/2039556` |
| `static/sl-last.webm` | `video/webm` | `18,262,425` | `206 bytes 0-1023/18262425`, mid-seek `1048576-2097151/18262425` |
| `static/last-samu-alpha.webm` | `video/webm` | `15,715,105` | `206 bytes 0-1023/15715105`, mid-seek `1048576-2097151/15715105` |

- All 4 endpoints return `Accept-Ranges: bytes`, `Cache-Control: public, max-age=3600`, `ETag`, `304 Not Modified` on `If-None-Match`, and `416 Range Not Satisfiable` on out-of-bounds ranges.

## Video Playback, Seeking & Admin Media Upload Verification

- **Browser Video Seeking (`/`)**: Hero `<video>` loaded `/new.mp4` (`readyState: 2`, `duration: 8.010907`, `paused: false`), completed `seeked` event to `currentTime: 2` with `0` console errors.
- **Unauthorized Upload/Delete**: `POST /admin/media/upload` and `POST /admin/media/delete/1` return `302` redirect to Cloudflare Access login.
- **Authenticated Admin Upload & Delete (`/admin/media`)**:
  - Uploaded `test-pixel.png` (`68` bytes, `image/png`) -> served at `/uploads/cms/b6d62eb5-e761-48b0-8c3e-9ed6d66a19f8.png` (`HTTP 200`, `content-type: image/png`, `68` bytes).
  - Deleted via Admin UI -> removed cleanly from R2 and D1 (`"No uploaded media files yet."`).

## Official R2 Free-Tier Allowances

- `10 GB-month` Standard storage, `1,000,000` Class A ops/month, `10,000,000` Class B ops/month, `$0` internet egress.
