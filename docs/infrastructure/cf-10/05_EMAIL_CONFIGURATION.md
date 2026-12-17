# 05 — Resend Email Configuration

## Status: PARTIALLY_COMPLETED (Staging Configured; Pending 2 Resend DNS CNAMEs)

- **Staging Configuration (`wrangler.cicd.jsonc` `env.staging.vars`)**:
  - `EMAIL_MODE` = `"resend"`
  - `EMAIL_FROM` = `"noreply@ttsoftware.tech"`
  - `EMAIL_NOTIFY_TO` = `"rttthushan2@gmail.com"` (owner-approved test recipient only)
- **Staging Worker Secret**: `EMAIL_API_KEY` is configured on `ttsoftware-cf01-staging` (stray secret name cleaned up; recommend owner rotate `TechTitans-Staging` key when convenient).
- **Code Fix (`src/services/email.ts`)**:
  - Fixed `workerd` `TypeError` by switching `redirect: 'error'` to `redirect: 'manual'` (non-2xx redirects remain rejected by `!response.ok`) and trimming `EMAIL_API_KEY` before constructing the `Authorization` header.

## Resend Domain & DNS Verification Status (`ttsoftware.tech`)

- **Resend Domain Status**: **`Pending`** (Region: Tokyo `ap-northeast-1`)
- **DKIM (`TXT resend._domainkey.ttsoftware.tech`)**: **`Verified`**
- **Enable Sending (SPF) — Missing / Pending in Cloudflare DNS**:
  - `CNAME rsend` -> `rsend-apne1.forge.rmta.net` (DNS Only) -> **`Pending`** (not yet present in public DNS)
  - `CNAME send` -> `send.forge.rmta.net` (DNS Only) -> **`Pending`** (not yet present in public DNS)

## Live Staging Email Test Results

- `POST /api/contact` (synthetic test to `rttthushan2@gmail.com`): returned `200 OK`; Worker reached `api.resend.com/emails` and logged `resend_rejected status: 400` because `ttsoftware.tech` is still `Pending` verification in Resend.
- Admin reply (`POST /admin/messages/1/reply`): recorded `delivery_state: 'failed'` (`FAILED`) cleanly without claiming delivery or marking the inquiry `REPLIED`.
- Synthetic test rows were cleaned up from `ttsoftware-cf01-staging-db`.

## Remaining Owner Actions

1. Add the two missing DNS Only `CNAME` records (`rsend -> rsend-apne1.forge.rmta.net` and `send -> send.forge.rmta.net`) in Cloudflare DNS for `ttsoftware.tech` (preserving existing Google verification TXT and Cloudflare Tunnel CNAME records).
2. Wait for Resend domain status to change from `Pending` to `Verified`, then re-test a synthetic contact submission and Admin reply to `rttthushan2@gmail.com`.
3. Rotate the `TechTitans-Staging` Resend API key and update `EMAIL_API_KEY` via `wrangler secret put EMAIL_API_KEY --env staging` since the key prefix was briefly used as a secret name during initial setup.
