# 05 — Resend Email Configuration

## Status: VERIFIED (Staging Email Delivery Live & Tested)

- **Staging Configuration (`wrangler.cicd.jsonc` `env.staging.vars`)**:
  - `EMAIL_MODE` = `"resend"`
  - `EMAIL_FROM` = `"noreply@ttsoftware.tech"`
  - `EMAIL_NOTIFY_TO` = `"rttthushan2@gmail.com"` (owner-approved test recipient only)
- **Staging Worker Secret**: `EMAIL_API_KEY` configured on `ttsoftware-cf01-staging` (sole secret; rotated and verified).
- **Code Fix (`src/services/email.ts`)**:
  - Switched `redirect: 'error'` to `redirect: 'manual'` (`workerd` compatibility without requiring `fetch_redirect_error`; non-2xx redirects remain rejected by `!response.ok`), trimmed `EMAIL_API_KEY`, and logged non-secret Resend status codes.

## Resend Domain & DNS Verification (`ttsoftware.tech`)

- **Resend Domain Status**: **`Verified`** (Region: Tokyo `ap-northeast-1`)
- **DKIM (`TXT resend._domainkey.ttsoftware.tech`)**: **`Verified`**
- **SPF (`CNAME rsend` -> `rsend-apne1.forge.rmta.net`, `CNAME send` -> `send.forge.rmta.net`, DNS Only)**: **`Verified`**
- Existing Google site-verification TXT records and Cloudflare Tunnel CNAME records were preserved untouched.

## Live Staging Email & Idempotency Verification

1. **Public Contact Form (`POST /api/contact`)**:
   - Submitted synthetic inquiry (`CF-10 Final Verification`, `rttthushan2@gmail.com`) -> `200 OK` (`"Your message has been received. We'll be in touch soon!"`), stored in `ttsoftware-cf01-staging-db` (`id: 6`, `status: NEW`).
   - Resend notification email (`New Tech Titans inquiry` to `rttthushan2@gmail.com`): Email ID `01a2821d-b7e2-73e5-a783-4bb15bc6c1e1`, Status **`Delivered`**.
2. **Duplicate Submission Protection**:
   - Immediate duplicate `POST /api/contact` with identical payload -> `200 OK` (`"Your message has already been received. We'll be in touch soon!"`); D1 retained only 1 row.
3. **Authenticated Admin Reply (`/admin/messages/6`)**:
   - Submitted reply via Cloudflare Access-authenticated Admin session -> Inquiry status updated to **`REPLIED`**, reply status **`ACCEPTED`**.
   - D1 `inquiry_replies`: `delivery_state: "accepted"`, `provider_id: "01a2821e-4d7e-7a33-b9da-53b537b379f9"`.
   - Resend Admin reply email (`Re: Your inquiry to Tech Titans`, From `noreply@ttsoftware.tech`, To `rttthushan2@gmail.com`): Email ID `01a2821e-4d7e-7a33-b9da-53b537b379f9`, Status **`Delivered`**.
4. **Cleanup**: Synthetic test records deleted from `ttsoftware-cf01-staging-db` (`contact_messages: 0`, `inquiry_replies: 0`).
