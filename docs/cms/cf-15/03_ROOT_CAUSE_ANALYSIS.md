# 03. Root Cause Analysis (CF-15)

## Confirmed Causes of Admin-to-Frontend Desynchronization

1. **Homepage FAQ Selector & Static Overwrite**
   - `index.html` rendered hardcoded FAQ items inside `#brxe-dmjelm` with `data-i18n` attributes, while `cms-frontend.js` searched for different selectors and `i18n.js` overwrote elements with static dictionary entries (`faq1Q`–`faq7Q`).
   - **Fix:** `documentMetadata()` in `src/services/document-metadata.ts` now server-renders published Home FAQs directly into `#brxe-dmjelm` and injects synchronized `FAQPage` JSON-LD (`#tt-faq-jsonld`). `cms-frontend.js` hydrates `#brxe-dmjelm` with `data-tt-cms-faq="home"`, and `i18n.js` skips `[data-tt-cms-faq]` nodes so static translations never overwrite D1 content.

2. **Homepage Services Bypassed CMS**
   - `#ts-grid` had `data-service-catalogue="shared"`, causing `cms-frontend.js` `loadServicesHome()` to return early and leave `window.ttServiceCatalogue` static data in place.
   - **Fix:** Removed the early return on `data-service-catalogue="shared"`, removed static fallback overrides on empty DB responses, and wired `#ts-grid` directly to `/api/services` (hiding `#tt-services-section` if 0 published services exist).

3. **Process Page FAQ & Fixed Step Limit**
   - `process.html` lacked a dynamic FAQ container for `page=process` records, and `tt-process.js` assumed a fixed step count.
   - **Fix:** Added `#tt-process-faq-section` / `#tt-process-faq-list` in `process.html`, added `loadFaq('process')`, and updated `tt-process.js` with `window.__ttRefreshProcessTimeline` so dynamic process steps re-sync ScrollTrigger cleanly.

4. **Missing Public Testimonials Section**
   - `testimonials` existed in D1 and `/api/testimonials` but had no public DOM container or renderer.
   - **Fix:** Added `#tt-testimonials-section` / `#tt-testimonials-grid` to `index.html` and `loadTestimonials()` in `cms-frontend.js` (auto-hides when 0 active testimonials exist).

5. **Indefinite Resolved-Promise Caching in `cms-frontend.js`**
   - `editorialRequests[path]` only deleted the cached promise on `.catch()`, retaining resolved API responses for the entire tab lifetime.
   - **Fix:** Changed `.catch()` to `.finally()` so each reload/visibility refresh fetches fresh data while still deduplicating concurrent in-flight requests.

6. **Hero Static Fallback & Span Destruction**
   - `hero-api.js` and `cms-frontend.js` could fall back to hardcoded copy or overwrite `.hero-line` animation spans.
   - **Fix:** Preserved animation spans and ensured D1 hero records control heading, highlight, subtitle, CTAs, and media with English fallback when Japanese is empty.

7. **Production Smoke Test Edge Propagation**
   - `Deploy Production` (#50024757113) failed on `/health -> 404` immediately after `waitForReady()` due to transient edge propagation across Cloudflare PoPs.
   - **Fix:** Added bounded retry `[1500, 3000, 5000]` ms in `scripts/ci/post-deploy-smoke.mjs` for transient `404`/`502`/`503` responses while preserving fail-fast on Access redirects and persistent errors.
