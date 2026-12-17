# 05 — Email Verification

- **Configuration**: `EMAIL_MODE="resend"`, `EMAIL_FROM="noreply@ttsoftware.tech"`, `EMAIL_NOTIFY_TO="rttthushan2@gmail.com"`.
- **Unit & Fault-Injection Tests**: **PASS** (`tests/email-faults.test.ts` verifies 200 accepted, 422 rejection, 500 transient retry, timeout handling, and idempotency key deduplication).
- **Production `EMAIL_API_KEY` Secret**: **BLOCKED** — requires owner to create a dedicated production-only Resend sending key for `ttsoftware.tech` and run:
  `npx wrangler secret put EMAIL_API_KEY --config wrangler.cicd.jsonc --env production`
- **Live Resend Delivery & Admin Reply**: **NOT_VERIFIED** (pending `EMAIL_API_KEY` and live deployment).

Status: **BLOCKED**
