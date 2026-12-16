# Authentication and security

Cloudflare Access was selected for production Admin identity and edge policy. The Worker validates the Access RS256 signature, audience, issuer, required claims, application-token type and an enabled ADMIN identity with the same email in D1. Access owns the identity policy, MFA, production login throttling and edge logout. The local loopback mode uses a random token with constant-work digest comparison and a revocable eight-hour D1 session. Cookies are HttpOnly, Strict SameSite and Secure on HTTPS.

Admin mutations require an exact same-origin Origin header. The Worker grants no cross-origin CORS access. Admin uses nonce-based CSP and no-store. Public HTML keeps inline script and style allowances needed by legacy code. Prepared statements, explicit DTOs, publication filters, approved settings keys, escaped footer HTML and sanitized URLs protect stored content. Credentials and request bodies are excluded from application logs.

Persistent rate limits and a honeypot protect the existing contact contract. Turnstile requires a client token unavailable from the protected form. Uploads use supported binary signatures, explicit MIME and an 8 MiB limit. No SVG upload is accepted. Admin-only reads and mutations have auth middleware; public reads have narrow projections.

[Access JWT validation](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/) · [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/) · [Workers secrets](https://developers.cloudflare.com/workers/configuration/secrets/)
