# 04 — Cloudflare Environments

Environment separation is defined in `wrangler.cicd.jsonc` (preserving `wrangler.jsonc` untouched during parallel CF-01B development).

## Environment Matrix

| Resource | Local Development | Staging (`env.staging`) | Production (`env.production`) |
|---|---|---|---|
| **Worker Name** | `ttsoftware-cf01` | `ttsoftware-cf01-staging` | `ttsoftware-cf01-prod` |
| **APP_ENV** | `local` | `production` (Access-enforced) | `production` (Access-enforced) |
| **APP_ORIGIN** | `http://127.0.0.1:<port>` | `https://staging.ttsoftware.tech` | `https://ttsoftware.tech` |
| **D1 Database** | `ttsoftware-cf01-local` | `ttsoftware-cf01-staging-db` | `ttsoftware-cf01-prod-db` |
| **R2 Bucket (`MEDIA`)** | `ttsoftware-cf01-local` | `ttsoftware-cf01-staging-media` | `ttsoftware-cf01-prod-media` |
| **Admin Auth** | `LOCAL_ADMIN_TOKEN` (loopback) | Cloudflare Access (`ACCESS_TEAM` + `ACCESS_AUDIENCE`) | Cloudflare Access (`ACCESS_TEAM` + `ACCESS_AUDIENCE`) |
| **Email Provider** | Mock (`APP_ENV=local`) | Resend (`EMAIL_MODE=resend`) | Resend (`EMAIL_MODE=resend`) |

## Isolation Enforcement

`scripts/ci/validate-wrangler-env.mjs` enforces that `staging` and `production` never share Worker names, D1 database names/IDs, R2 bucket names, or `APP_ORIGIN`. Passing `--strict-ids` blocks deployment if placeholder `REPLACE_WITH_*` or `00000000-...` values remain.
