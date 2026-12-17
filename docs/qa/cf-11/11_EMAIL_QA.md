# 11 — Email & Contact QA Report

## 1. Contact Form & Inquiry Persistence

- **Validation**: `POST /api/contact` validates `name`, `email` (`z.email()`), `message`, optional fields, `Content-Type: application/json` (`415`), and `150,000`-byte body cap (`413`).
- **Honeypot**: Populated `website` field returns `200` without persisting or sending email.
- **Atomic Deduplication**: Concurrent identical `(email, message)` submissions within 120s insert only once (`WHERE NOT EXISTS ... RETURNING id`).
- **Rate Limiting**: 5 submissions per 600s per `CF-Connecting-IP`; 6th returns `429` with `Retry-After: 600`.

## 2. Notification & Admin Reply Delivery

- **Local Mode (`APP_ENV=local`)**: `emailMode()` returns `'mock'`; replies record `delivery_state = 'mocked'` without modifying `status` to `REPLIED`.
- **Resend Fault Injection (`tests/email-faults.test.ts`)**:
  - `200 { id }` -> `{ state: 'accepted', providerId }`, marks inquiry `REPLIED` + `replied_at`.
  - `400` / `422` rejection -> `{ state: 'failed' }`, inquiry is **not** marked `REPLIED`.
  - `500` / `409` / `TimeoutError` -> `{ state: 'uncertain' }`, inquiry is **not** marked `REPLIED`.
  - Invalid recipient (`\r\n` injection attempt) -> rejected by `z.email()` before `fetch()`.
- **Idempotency**: `inquiry_replies` primary key (`id = key`) with `ON CONFLICT(id) DO NOTHING` prevents duplicate Resend calls on retry.
- **Staging Resend Delivery**: Verified in CF-10 (`05_EMAIL_CONFIGURATION.md`) to `rttthushan2@gmail.com` (`Delivered` for both contact notification and Admin reply); no unapproved staging emails were sent during CF-11.
