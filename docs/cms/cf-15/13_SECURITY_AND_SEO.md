# 13. Security and SEO (CF-15)

## Security Controls Verified
- **Authentication & Access:** Production Admin gated by Cloudflare Access JWT (`tests/fault-injection.test.ts`); local login restricted to loopback + `LOCAL_ADMIN_TOKEN`.
- **XSS & Safe Rendering:** All dynamic CMS content rendered via `esc()` / `escAttr()` / `textContent` / `safeUrl()`.
- **Private Data Isolation:** `contact_messages`, `email_settings`, `clients` PII, `admin_users`, and `DRAFT` records are never exposed on public endpoints.
- **Input & Upload Validation:** Zod schemas, `bodyLimit`, `sameOrigin` CSRF checks, `normalizeWhatsAppNumber()` rejecting `+94771234567`, and `pnpm audit --audit-level=high` (`0` vulnerabilities).

## SEO & Structured Data
- `documentMetadata()` in `src/services/document-metadata.ts` serves per-page `<title>`, `<meta description>`, canonical URL, Open Graph, Twitter Card, Organization JSON-LD, and synchronized `FAQPage` JSON-LD (`#tt-faq-jsonld`) matching visible published Home FAQs.
- Duplicate `og:title` on homepage resolved; staging remains `noindex` with GA4 disabled; production remains indexable with prod-gated GA4.
