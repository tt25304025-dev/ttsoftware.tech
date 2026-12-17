# 04 — Admin Authentication

- **Cloudflare Access App**: `Tech Titans Production Admin` (`bbfe68b3-502c-4ebe-8321-7f67bd47998d`)
- **Team**: `royal-night-4983.cloudflareaccess.com`
- **AUD**: `c21531cc653aa02616f4410162a4a456b63d4cd6259c6042957bec5be5370004`
- **Protected Paths**: `/admin`, `/admin/*`, `/api/admin`, `/api/admin/*`
- **Allowed Identity**: `rttthushan2@gmail.com` (`admin_users` record created with `role='ADMIN'`, `enabled=1`, no default password).
- **Worker JWT & Origin Enforcement**: Verified via `tests/fault-injection.test.ts` (forged JWTs, missing headers, wrong origins, and `/admin/login` POST return `401`/`302`/`404`). `preview_urls: false` prevents bypass via preview URLs.
- **Live OTP Login Flow**: **NOT_VERIFIED** (pending `ttsoftware-cf01-prod` deployment and owner OTP).

Status: **PARTIAL** (Provisioning & JWT tests **PASS**; live OTP login **NOT_VERIFIED**)
