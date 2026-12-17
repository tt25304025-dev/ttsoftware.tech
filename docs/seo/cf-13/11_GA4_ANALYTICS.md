# 11 — Google Analytics 4 (GA4) Architecture

## 1. Audit & CSP Readiness

- Static HTML files contained **no** legacy tracking or third-party analytics scripts (`gtag: false`).
- `src/index.ts` CSP already permits `https://www.googletagmanager.com` and `https://www.google-analytics.com` on public HTML pages.

## 2. Implemented Staging-Isolated GA4 Integration (`src/services/document-metadata.ts`)

- **Configuration**: Controlled via `ga4_measurement_id` in `/admin/settings` (validated as `^G-[A-Z0-9]{6,16}$`).
- **Production-Only Guard**: `documentMetadata()` injects `gtag.js` **ONLY** when `isProductionOrigin(appOrigin)` is `true` (`APP_ORIGIN === 'https://ttsoftware.tech'`) AND a valid `ga4_measurement_id` is set.
- **Staging Isolation**: Verified by Vitest (`tests/seo-security.test.ts`) that even when `ga4_measurement_id` is saved in D1, non-production responses **never** emit `googletagmanager.com/gtag/js`.
- **Privacy Controls**: Configured with `{ anonymize_ip: true }`. Never transmits customer names, emails, phone numbers, inquiry messages, Admin credentials, or tokens.
- **Consent Notice (Proposed for Owner Approval)**: If targeting EU/UK/JP privacy regimes with non-essential analytics cookies, wire GA4 Consent Mode v2 (`analytics_storage: 'denied'` until user consent) in a future owner-approved frontend banner update.
