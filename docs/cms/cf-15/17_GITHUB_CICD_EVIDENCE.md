# 17. GitHub CI/CD Evidence (CF-15)

## Previous Production Failure Diagnosis
- Inspected failed `Deploy Production` run `#50024757113` (`2026-12-17T09:56:27Z`).
- `waitForReady()` succeeded after 1 retry, then `FAIL: Health endpoint (/health): Expected 200, got 404` occurred due to transient edge propagation immediately following Worker deployment.
- **Fix:** Updated `scripts/ci/post-deploy-smoke.mjs` with bounded retries (`[1500, 3000, 5000]` ms) for transient `404`/`502`/`503` responses while failing fast on Cloudflare Access redirects and persistent failures.

## Local CI/CD Scenario Verification
- `node scripts/ci/test-cicd-scenarios.mjs`: **15/15 scenarios passed**.
- `pnpm run check`: **PASS** (`tsc --noEmit`, dry-run build, limits, media, env isolation, secret scan, D1 migrations, 28/28 Vitest tests).
- `pnpm run test:browser`: **PASS** (14/14 Playwright desktop + mobile tests).
