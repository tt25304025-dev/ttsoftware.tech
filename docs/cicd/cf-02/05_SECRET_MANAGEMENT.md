# 05 — Secret Management

## Secret Placement & Least Privilege

| Secret / Variable | Storage Location | Scope |
|---|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | GitHub Actions Repository Secret | Target Cloudflare account ID |
| `CLOUDFLARE_API_TOKEN_STAGING` | GitHub Environment Secret (`staging`) | Scoped to Workers Scripts:Edit, D1:Edit, R2:Edit for staging resources |
| `CLOUDFLARE_API_TOKEN_PROD` | GitHub Environment Secret (`production`) | Scoped to Workers Scripts:Edit, D1:Edit, R2:Edit for production resources (separate token from staging) |
| `STAGING_URL` / `PRODUCTION_URL` | GitHub Environment Variables | Non-secret target origins for `post-deploy-smoke.mjs` |
| `EMAIL_API_KEY` | Cloudflare Worker Secret (`wrangler secret put EMAIL_API_KEY --env <env>`) | Resend API key (never stored in Git or `wrangler*.jsonc`) |
| `LOCAL_ADMIN_TOKEN` | Local `.dev.vars` only (gitignored) | Loopback dev/test only (`>= 32` chars); ignored when `APP_ENV=production` |
| `ACCESS_TEAM`, `ACCESS_AUDIENCE` | `wrangler.cicd.jsonc` `vars` (non-secret identifiers) | Cloudflare Access JWT issuer & audience validation (`src/auth/admin.ts`) |

## Controls Implemented

- `.dev.vars*` and `.env` are gitignored (`.gitignore`).
- `scripts/ci/check-cloudflare-limits.mjs` scans `.wrangler/build/index.js` and `src/main/resources/static/` for secret patterns and `.env`/`.key`/`.pem` files.
- `scripts/ci/validate-wrangler-env.mjs --require-credentials` fails safely without echoing token values.
- Untrusted `pull_request` workflows (`ci.yml`) have `contents: read` only and **zero** access to deployment secrets.
