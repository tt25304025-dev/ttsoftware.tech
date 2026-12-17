# 03 — Original Production System Audit (Read-Only)

## 1. Live Production Observations (`https://ttsoftware.tech`)

- **HTTP Status**: `https://ttsoftware.tech` and `https://www.ttsoftware.tech` both return `200 OK` (`server: cloudflare`, `content-type: text/html;charset=UTF-8`).
- **DNS Resolution (via DoH)**:
  - `ttsoftware.tech` & `www.ttsoftware.tech` resolve to Cloudflare Proxy IPs (`104.21.96.144`, `172.67.182.94`, `2606:4700:3034::6815:6090`, `2606:4700:3035::ac43:b65e`).
  - Nameservers: `giancarlo.ns.cloudflare.com`, `mira.ns.cloudflare.com`.
  - Verification & Email DNS: 2 `google-site-verification` TXT records, `_dmarc.ttsoftware.tech`, `resend._domainkey.ttsoftware.tech`, `send.ttsoftware.tech` MX/TXT (`forge.rmta.net`).
- **Cloudflare Tunnel Status**: Tunnel `ttsoftware` (`159452c9-95b7-4373-9320-abcbbeeed898`) reports `status: "down"` via Cloudflare API, while `https://ttsoftware.tech` is serving `200 OK` (indicating origin is currently reached via proxied A/CNAME record rather than that tunnel). Unrelated tunnel `nijotours` (`22f04736-7802-42d9-99cf-bc843c6c76e2`) is `healthy` and untouched.
- **Origin Application**: Serves Spring Boot public endpoints (`/api/services` 8, `/api/projects` 6, `/api/team` 2, `/api/stats` 6, `/api/technologies` 34, `/api/testimonials` 3, `/api/budget-ranges` 6, `/api/faq` 7, `/api/process-steps` 6, `/api/home/success-stories` 2, `/api/settings` 23). Worker-only endpoints (`/api/solutions-catalogue`, `/api/company-statistics`) return `404`.

## 2. Authoritative Data Source & Blockers

- **Authoritative Source**: The live Spring Boot MySQL database (`ttsoftware.tech` origin) is the **only** authoritative source of real production data. Staging D1 (`1` service, `1` project) is **not** production-complete.
- **Blockers**: Direct MySQL/SSH access, `contact_messages`, `inquiry_replies`, `admin_users`, `email_settings`, `clients`, unpublished drafts, and `/uploads/` server files are unavailable without owner export.
- **Original Server**: Left running and untouched per mission rules.
