# 04 — Cloudflare Access Verification

## Access Application Configuration

- **Zero Trust Plan**: Free (`$0 / month`)
- **Team Name (`ACCESS_TEAM`)**: `royal-night-4983`
- **Team Domain**: `https://royal-night-4983.cloudflareaccess.com`
- **Application Name**: `Tech Titans Staging Admin` (Self-hosted)
- **Application ID**: `e8a8c061-6b42-4795-aade-7b2d9ecdc8cd`
- **Application Audience (`ACCESS_AUDIENCE`)**: `2258e1ef23853b87a45ce326f97d4dbb1e8ac238981e14d717c9ecaa0ab85434`
- **Session Duration**: `8h`
- **Protected Destinations**:
  - `ttsoftware-cf01-staging.rttthushan2.workers.dev/admin`
  - `ttsoftware-cf01-staging.rttthushan2.workers.dev/api/admin`
- **Policy**: `Allow Owner Admin` (`83615058-f556-48d4-a1c9-3f6e4e5bf9bc`), Action `Allow`, Include `Emails: rttthushan2@gmail.com`

## Worker-Level Security Verification (`src/auth/admin.ts`)

- **JWT Verification**: Validates `Cf-Access-Jwt-Assertion` via `jose` `createRemoteJWKSet` (`https://royal-night-4983.cloudflareaccess.com/cdn-cgi/access/certs`), `RS256`, `issuer`, `audience`, and required claims (`sub`, `exp`, `iat`), plus `identity.type === 'app'` and D1 `admin_users` check (`enabled = 1 AND role = 'ADMIN'`).
- **Staging D1 Admin Record**: Seeded `owner` (`rttthushan2@gmail.com`, `ADMIN`, `enabled: 1`).
- **Remote Local-Auth Lockout**:
  - `GET /admin/login` on staging -> `401` (`Sign in through the Cloudflare Access application.`).
  - `POST /admin/login` requires `APP_ENV === 'local' && loopback(c.req.url)`; cannot be enabled remotely.
- **Live Browser & HTTP Checks**:
  - `GET /admin/dashboard` -> `302` redirect to `https://royal-night-4983.cloudflareaccess.com/cdn-cgi/access/login/...` (OTP prompt verified in Chrome).
  - `GET /api/admin/services` -> `302` redirect to `https://royal-night-4983.cloudflareaccess.com/cdn-cgi/access/login/...`.
  - `GET /` -> `200` (public visitors are not required to log in).
