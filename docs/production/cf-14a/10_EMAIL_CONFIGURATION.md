# 10 — Production Email Configuration (Resend)

## 1. Domain & DNS Verification (Observed via DoH)

- **DKIM**: `resend._domainkey.ttsoftware.tech` TXT record present (`p=MIGfMA0G...`).
- **SPF / Bounce**: `send.ttsoftware.tech` MX & TXT point to `send.forge.rmta.net` (`v=spf1 include:_spf.forge.rmta.net ~all`).
- **DMARC**: `_dmarc.ttsoftware.tech` TXT = `v=DMARC1; p=none;`.

## 2. Worker Email Pipeline (`src/services/email.ts`)

- **Sender & Recipient (`wrangler.cicd.jsonc` `env.production`)**:
  - `EMAIL_MODE = "resend"`
  - `EMAIL_FROM = "noreply@ttsoftware.tech"`
  - `EMAIL_NOTIFY_TO = "contact@ttsoftware.tech"` *(owner to confirm)*
- **Idempotency & Delivery State**:
  - `reply()` inserts into `inquiry_replies` with `ON CONFLICT(id) DO NOTHING RETURNING id` (`delivery_state = 'sending'`) before calling Resend with `Idempotency-Key: inquiry/<key>`.
  - Handles `200` (`accepted`), `4xx` (`failed`), `5xx`/`409`/timeout (`uncertain`), and only marks `contact_messages.status = 'REPLIED'` when `delivery.state === 'accepted'`.
  - Uses `redirect: 'manual'` and trims `EMAIL_API_KEY` header.
- **Abuse Protection**: Public contact form is rate-limited (`allowAttempt` in D1) and validated with `zod`.
- **Testing**: `tests/email-faults.test.ts` (`3/3` PASS) verifies mocked/fault-injected Resend behavior without sending synthetic emails to customers.

## 3. Production Blocker

- Separate least-privilege production Resend API key (sending-only for `ttsoftware.tech`) must be created and stored via `wrangler secret put EMAIL_API_KEY --config wrangler.cicd.jsonc --env production`.
