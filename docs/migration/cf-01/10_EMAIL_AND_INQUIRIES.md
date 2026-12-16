# Inquiries and email

Contact writes use D1, field validation, an existing honeypot, persistent IP-based throttle and atomic two-minute duplicate detection. Optional notification runs after persistence and excludes the inquiry body. Admin can review, mark read, archive and delete inquiries and record replies sent externally.

Local always uses a mock. The optional Resend adapter requires an explicit production mode and Worker-bound sender and secret. A reply claims an immutable submission key before calling the provider. Replays return the stored status without sending again. An accepted state means provider acceptance. Recipient delivery events, retry of uncertain attempts and external provider testing await an approved staging configuration. No email was sent during testing.

Cloudflare Free email sends to verified destinations only. Arbitrary recipients require Workers Paid for Cloudflare Email Sending or an approved alternative such as Resend, which offers a free allowance and an HTTP API.

[Cloudflare Email Sending on Free](https://developers.cloudflare.com/changelog/post/2026-11-24-email-sending-workers-free/) · [Resend pricing](https://resend.com/pricing) · [Resend idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys)
