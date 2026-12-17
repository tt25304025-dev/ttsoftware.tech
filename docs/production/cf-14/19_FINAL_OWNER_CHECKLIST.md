# 19 — Final Owner Checklist (Status: **BLOCKED — Awaiting Owner Decisions & Provisioning**)

Before authorizing **CF-14B (Production Provisioning, Deployment & DNS Cutover)**, please complete the following items:

## 1. Authoritative Data & Content Decisions (`REQUIRES_OWNER_REVIEW`)
- [ ] Provide `mysqldump --single-transaction` from the live `ttsoftware.tech` MySQL server (for `contact_messages`, `inquiry_replies`, `clients`, and any unpublished drafts).
- [ ] Provide an archive of server-side `/uploads/` (and confirm `wp-content/uploads/2026/05/favicon.png`).
- [ ] Review the 3 live **Testimonials** (`Kenji Tanaka / Nijo Tours Japan`, `Priya Silva / Dragon Sha Restaurant`, `Marcus Johnson / Lanka Holdings`) — confirm which are genuine and authorized for production.
- [ ] Review the 6 **Global Stats** (`Projects Delivered: 5+`, `Years Experience: 1+`, `Happy Clients: 10+`, `Countries Served: 2`, `Delivery Guarantee: 100`, `Client Satisfaction: 100`) — confirm exact verified figures.
- [ ] Confirm `whatsapp_number` (live `site_settings` currently has `+94771234567`, which appears to be a placeholder).
- [ ] Confirm whether legacy services `SaaS Dashboard Platforms` and `API & System Integration` should remain excluded/draft or be published.
- [ ] Confirm whether internal products (`TRON AI`, `Never Lost Japan`, `Sakura Todo`) should remain `DRAFT` at launch.

## 2. Production Cloudflare & Email Provisioning
- [ ] Authorize running `scripts/ci/provision-production.mjs --execute` to create `ttsoftware-cf01-prod-db` (D1) and `ttsoftware-cf01-prod-media` (R2).
- [ ] Create dedicated Cloudflare Access application **Tech Titans Production Admin** protecting `ttsoftware.tech/admin*` and `ttsoftware.tech/api/admin*`.
- [ ] Update `wrangler.cicd.jsonc` (`env.production`) with real `database_id`, `ACCESS_TEAM`, and `ACCESS_AUDIENCE`.
- [ ] Confirm `EMAIL_NOTIFY_TO` (`contact@ttsoftware.tech`), create a dedicated production Resend API key, and set `EMAIL_API_KEY` via `wrangler secret put`.
- [ ] Provide approved owner/admin email(s) to seed into production D1 `admin_users`.

## 3. GitHub CI/CD & Launch Policy
- [ ] Configure GitHub `production` environment with required reviewers, `CLOUDFLARE_API_TOKEN_PROD`, `CLOUDFLARE_ACCOUNT_ID`, and `PRODUCTION_URL=https://ttsoftware.tech`.
- [ ] Confirm GA4 (`G-XXXXXXXXXX`) remains disabled at launch until Consent Mode v2 is approved.
- [ ] Acknowledge free-tier account-wide Workers limit (`100,000 req/day` shared with `neverlost-japan` & `ttsoftware-cf01-staging`).
