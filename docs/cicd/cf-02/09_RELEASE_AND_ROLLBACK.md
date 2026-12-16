# 09 — Release and Rollback

## Branch & Tag Naming

- Feature work: `feature/cf-01b-admin-integration`, `feature/cf-02-cicd`
- Release candidates: `release/v1.0.0-rc.1`
- Production tags: `v1.0.0` (SemVer)

## Rollback Decision Tree

```text
Production / Staging Incident Detected
  │
  ├─► Is the issue caused by Worker code / routing / headers?
  │     └─► Run `.github/workflows/rollback.yml` (or `node scripts/ci/rollback.mjs --env <env> --version-id <prev-uuid>`)
  │           └─► Run `scripts/ci/post-deploy-smoke.mjs`
  │
  ├─► Is the issue caused by a D1 schema or data corruption?
  │     └─► Worker rollback alone WILL NOT revert D1.
  │           └─► Use `wrangler d1 time-travel restore DB --config wrangler.cicd.jsonc --env <env> --timestamp=<pre-deploy-bookmark>`
  │
  ├─► Is the issue caused by missing/rotated secrets?
  │     └─► Re-apply via `wrangler secret put <NAME> --config wrangler.cicd.jsonc --env <env>`
  │
  └─► Is the issue caused by broken R2 media?
        └─► Restore object in R2 `MEDIA` bucket (`ttsoftware-cf01-prod-media`); static assets fall back to `ASSETS` for the 4 hero videos.
```

> **Verification Note:** `scripts/ci/rollback.mjs` was validated locally with `--dry-run`. Live Cloudflare Worker rollback and D1 Time Travel restore have **not** been executed against Cloudflare.
