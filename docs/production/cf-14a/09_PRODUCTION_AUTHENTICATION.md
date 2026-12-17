# 09 — Production Authentication & Access Verification

## 1. Authentication Architecture (`src/auth/admin.ts`)

- **Local Auth Disabled Remotely**: `requireAdmin` and `login` (`/admin/login`) check `c.env.APP_ENV === 'local' && loopback(c.req.url)`. On production (`APP_ENV = 'production'`), `GET /admin/login` returns `401` ("Sign in through the Cloudflare Access application") and `POST /admin/login` returns `404`.
- **Origin Lock**: `c.env.APP_ORIGIN === new URL(c.req.url).origin` prevents auth bypass via `*.workers.dev` or preview URLs (`workers_dev: false`, `preview_urls: false` in `env.production`).
- **JWT Verification**: Uses `jose` (`createRemoteJWKSet` + `jwtVerify`) against `https://${ACCESS_TEAM}.cloudflareaccess.com/cdn-cgi/access/certs` with:
  - Algorithm: `RS256`
  - Issuer: `https://${ACCESS_TEAM}.cloudflareaccess.com`
  - Audience: `ACCESS_AUDIENCE` (dedicated production AUD)
  - Required claims: `sub`, `exp`, `iat`, plus `identity.type === 'app'`
- **D1 Authorization**: Verifies `SELECT username FROM admin_users WHERE email = ? AND enabled = 1 AND role = 'ADMIN'`.
- **Failure Behavior**: Unauthenticated `/api/admin/*` returns `401`; `/admin/*` redirects to `/admin/login` (`302` -> `401`), or is intercepted at the edge by Cloudflare Access (`302` to Access login).

## 2. Production Readiness Gaps (`BLOCKED`)

- Dedicated production Cloudflare Access application protecting `ttsoftware.tech/admin*` and `ttsoftware.tech/api/admin*` is not yet created.
- `ACCESS_TEAM` and `ACCESS_AUDIENCE` in `wrangler.cicd.jsonc` (`env.production`) are still `REPLACE_WITH_*` placeholders.
- Owner-approved admin email(s) must be seeded in `ttsoftware-cf01-prod-db` (`admin_users`) before enabling routes.
