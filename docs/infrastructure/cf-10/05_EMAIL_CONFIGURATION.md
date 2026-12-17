# 05 — Resend Email Configuration

## Status: BLOCKED (Owner DNS Verification & API Key Required)

Production and staging email delivery remain **disabled** until the owner verifies `ttsoftware.tech` in Resend and provides `EMAIL_API_KEY`.

## Provider Abstraction Audit (`src/services/email.ts`, `src/routes/public.ts`)

- **Modes (`emailMode`)**:
  - `APP_ENV === 'local'` -> `'mock'`
  - `EMAIL_MODE === 'resend' && EMAIL_FROM && EMAIL_API_KEY` -> `'resend'`
  - Otherwise -> `'disabled'` (safe default in staging/production).
- **Idempotency & Duplicate Prevention**:
  - Contact form (`POST /api/contact`): atomic `INSERT ... WHERE NOT EXISTS` prevents duplicate submissions within 120s and sends notification with `Idempotency-Key: contact-notification/<id>`.
  - Admin replies (`reply()`): atomic `INSERT ... ON CONFLICT(id) DO NOTHING RETURNING id` into `inquiry_replies` with `Idempotency-Key: inquiry/<key>`.
- **Error & Retry Handling**: `AbortSignal.timeout(8000)`, `redirect: 'error'`; HTTP `>= 500` or `409` or network error records `'uncertain'` without claiming delivery; `4xx` records `'failed'`.

## Official Resend Free Plan Limits

- **Quota**: `3,000` emails/month, hard cap `100` emails/day (resets midnight UTC), no automatic overage charges.
- **Domains**: Up to `3` verified domains per team.

## Current `ttsoftware.tech` DNS Inspection (Read-Only)

- **Existing MX records**: `0`
- **Existing SPF / DKIM / DMARC TXT records**: `0`
- **Existing TXT records**: 2 Google site-verification records only (`google-site-verification=...`), which must be preserved.
- **Existing CNAME records**: 7 Cloudflare Tunnel records (`ronin`, `ttcomputers.me`, `ttcomputers.tech`, `ttsoftware.tech`, `www.ttcomputers.me`, `www.ttcomputers.tech`, `www`), which must be preserved.

## Required Owner Actions Before Enabling Resend

1. Add `ttsoftware.tech` in the Resend Dashboard.
2. Add the Resend-provided **DKIM** (`TXT`/`CNAME`) and **SPF** (`TXT` `v=spf1 include:amazonses.com ...`) records in Cloudflare DNS for `ttsoftware.tech` without modifying existing records.
3. Generate a Resend API key and set `EMAIL_API_KEY` as a Worker secret (`wrangler secret put EMAIL_API_KEY --env staging`), plus `EMAIL_MODE=resend`, `EMAIL_FROM`, and `EMAIL_NOTIFY_TO` (test recipient only on staging).
