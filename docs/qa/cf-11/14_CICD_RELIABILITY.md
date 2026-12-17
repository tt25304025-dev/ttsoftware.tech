# 14 — CI/CD Reliability Report

## 1. Intermittent Playwright Race Fix (`tests/browser/editorial.spec.ts:153`)

- **Root Cause**: On `/process.html`, `loadProcessSteps()` in `src/main/resources/static/js/cms-frontend.js` updated `.pr-tl-card h3` and `p` via `.textContent` without setting `data-tt-editorial`. When `loadFaq('process')` resolved after `loadProcessSteps()` in Japanese mode (with no JA FAQs), `window.TT_I18N.apply()` overwrote `.pr-tl-card h3` back to the static dictionary text.
- **Fix**: Updated `loadProcessSteps()` (`cms-frontend.js` lines 1048–1050) to use `setEditorialText()`, which sets `data-tt-editorial` and prevents `TT_I18N.apply()` from clobbering CMS-populated step titles/descriptions.
- **Repeated Verification**: Executed `node scripts/test-worker.mjs browser tests/browser/editorial.spec.ts` **3 consecutive independent times** (desktop + mobile, isolated Worker + D1 per run): Run 1 `4/4` (`32.5s`), Run 2 `4/4` (`32.4s`), Run 3 `4/4` (`39.1s`). *(Note: running `--repeat-each=3` in a single shared Worker instance triggers the intentional `5/900s` `/admin/login` rate limit on the 6th login).*

## 2. CI/CD Pipeline & Scenario Verification

- `node scripts/ci/test-cicd-scenarios.mjs`: **15/15** scenarios passed (clean checkout install, typecheck, Wrangler dry-run, Vitest + Playwright, D1 migrations, blocked release on failed compile/tests/config/credentials/oversized static assets/unauthorized branches, production manual approval gate, secret scan, and env isolation).
- `pnpm audit --audit-level=high`: **PASS** (`0` known vulnerabilities).
- **Automated Staging & Rollback**: Verified in CF-10 (`deploy-staging.yml` checks out `workflow_run.head_sha` and enforces `Required CI Gate` on `origin/main`); CF-11 staging deployment will run automatically via PR merge to `main`.
