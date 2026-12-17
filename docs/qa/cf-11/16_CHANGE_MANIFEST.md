# 16 — Change Manifest

## 1. Modified Files

| File | Lines | Reason | Visual / Design Impact |
|---|---|---|---|
| `src/index.ts` | 2, 42–44 | Preserve Hono `HTTPException` responses (e.g. `413 Payload Too Large` from `bodyLimit`) in `app.onError` | None (backend) |
| `src/main/resources/static/js/cms-frontend.js` | 1048–1050 | Use `setEditorialText()` in `loadProcessSteps()` so `data-tt-editorial` prevents `TT_I18N.apply()` from overwriting CMS process step text (`BUG-CF11-001`) | None (identical layout, typography, animations) |

## 2. Added Regression Test Files

| File | Purpose |
|---|---|
| `tests/qa-comprehensive.test.ts` | Tests Testimonials, Clients, Social Profiles, Stories reordering, Media upload/headers/reference guard, Inquiry status lifecycle & XSS escaping, SQLi, path traversal, Content-Type, 413 `bodyLimit`, and `/api/contact` rate limit |
| `tests/email-faults.test.ts` | Unit tests for `emailMode`, `sendEmail` (200/422/500/timeout/header-injection), and `reply` idempotency + non-`REPLIED` state on failure |
| `tests/fault-injection.test.ts` | Fault-injection tests for D1 outage (`503` `/health`, safe `500`), R2 outage (`404` `/uploads/cms/*`, `ASSETS` fallback), and Production Access JWT verification |

## 3. Protected Frontend Integrity Check

- **Static files hashed at baseline**: `298` files (`backups/cf-11-baseline/frontend-sha256-baseline.json`).
- **Modified static files**: `1` (`src/main/resources/static/js/cms-frontend.js`, 3 lines only, strictly functional fix for `BUG-CF11-001`).
- **Unmodified static files**: `297 / 298` byte-for-byte identical (all HTML, CSS, videos, images, animations, i18n dictionaries untouched).
