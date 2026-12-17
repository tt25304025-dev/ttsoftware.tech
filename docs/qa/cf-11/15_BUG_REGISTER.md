# 15 — Bug Register

| ID | Severity | Component | Summary | Status |
|---|---|---|---|---|
| **BUG-CF11-001** | **High** | `src/main/resources/static/js/cms-frontend.js` | Intermittent race condition between `loadProcessSteps()` and `loadFaq('process')` -> `TT_I18N.apply()` on `process.html` (`tests/browser/editorial.spec.ts:153`) | **FIXED & VERIFIED** |
| **BUG-CF11-002** | **Medium** | `src/index.ts` | Global `app.onError` swallowed `HTTPException` (e.g., `bodyLimit` `413 Payload Too Large`), returning `500 Unexpected error.` instead of `413` | **FIXED & VERIFIED** |

---

## BUG-CF11-001 — Intermittent `process.html` Japanese Title Race (`editorial.spec.ts:153`)

- **Severity**: High (CI reliability / bilingual CMS rendering defect)
- **Reproduction Steps**:
  1. Create a `process_steps` record with `title_ja = '工程の編集'`.
  2. Switch site language to Japanese (`tt-lang = 'ja'`) and navigate to `/process.html`.
  3. If `/api/process-steps` resolves before `/api/faq?page=process` (which calls `window.TT_I18N.apply()` when no JA FAQs exist), `.pr-tl-card h3` is overwritten back to the static dictionary string `'発見・ヒアリング'`.
- **Root Cause**: `loadProcessSteps()` in `src/main/resources/static/js/cms-frontend.js` (lines 1048–1050) mutated `label`, `h3`, and `mainP` via `.textContent` directly without calling `setEditorialText()` (which sets `data-tt-editorial`). `i18n.js` excludes `[data-tt-editorial]` from `TT_I18N.apply()`.
- **Corrective Action**: Updated `src/main/resources/static/js/cms-frontend.js` lines 1048–1050 to use `setEditorialText(label, ...)`, `setEditorialText(h3, ...)`, and `setEditorialText(mainP, ...)`.
- **Regression Test**: `tests/browser/editorial.spec.ts` (line 153) executed 3 consecutive times (`--repeat-each=3`) across desktop and mobile.
- **Verification Evidence**: Before/after screenshots captured; `editorial.spec.ts` passed consecutively; `verify-frontend.mjs` / SHA-256 manifest confirms only `cms-frontend.js` lines 1048–1050 changed.
- **Final Status**: **RESOLVED**

## BUG-CF11-002 — `app.onError` Overrode `HTTPException` (`413` -> `500`)

- **Severity**: Medium (API correctness & payload-limit status code)
- **Reproduction Steps**:
  1. Send `POST /api/contact` with `Content-Type: application/json` and a body > `150,000` bytes.
  2. Expected `413 Payload Too Large` from `bodyLimit({ maxSize: 150_000 })`; observed `500 Unexpected error.`.
- **Root Cause**: `app.onError` in `src/index.ts` (line 41) returned `500` for all thrown errors without checking `error instanceof HTTPException`.
- **Corrective Action**: Imported `HTTPException` from `'hono/http-exception'` in `src/index.ts` and returned `error.getResponse()` when `error instanceof HTTPException`.
- **Regression Test**: `tests/qa-comprehensive.test.ts` (`expect(huge.status).toBe(413)`).
- **Verification Evidence**: `pnpm run check` passed `21/21` tests including `tests/qa-comprehensive.test.ts`.
- **Final Status**: **RESOLVED**
