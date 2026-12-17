# 10 — Email Acceptance (Status: **PARTIAL**)

- **Previous Status**: Staging Resend delivery verified; production `EMAIL_API_KEY` not yet provisioned.
- **Implemented Changes**:
  - Verified `src/services/email.ts` idempotency (`inquiry_replies` `ON CONFLICT DO NOTHING`, `Idempotency-Key: inquiry/<key>`), `redirect: 'manual'`, trimmed `EMAIL_API_KEY`, and D1 rate limiting on `/api/contact`.
  - Confirmed DNS records in `cf-dns-ttsoftware.tech` audit: DKIM (`resend._domainkey.ttsoftware.tech`), SPF (`send.ttsoftware.tech` -> `send.forge.rmta.net`), DMARC (`_dmarc.ttsoftware.tech` `v=DMARC1; p=none;`).
- **Verification Evidence**:
  - `tests/email-faults.test.ts` (`3/3` PASS): verified `200` accepted, `422`/`400` rejection (does not mark `REPLIED`), `500` transient, timeout, and duplicate idempotency protection using mocked providers.
  - Zero synthetic emails sent to customers.
- **Remaining Limitations**: Dedicated least-privilege production Resend API key (`EMAIL_API_KEY`) is not yet set on `ttsoftware-cf01-prod`.
- **Owner Decisions**: Confirm `EMAIL_NOTIFY_TO` (`contact@ttsoftware.tech`) and create a separate production Resend sending key via `wrangler secret put EMAIL_API_KEY --config wrangler.cicd.jsonc --env production`.
- **Rollback Procedure**: Rotate or revoke `EMAIL_API_KEY` in Resend/Wrangler; inquiries remain persisted in D1 `contact_messages`.
