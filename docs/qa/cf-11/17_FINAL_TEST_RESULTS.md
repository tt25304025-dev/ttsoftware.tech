# 17 — Final Test Results

| Suite / Check | Scope | Result | Notes |
|---|---|---|---|
| `pnpm run check` | Typecheck, Wrangler dry-run (`962.61 KiB` / `171.42 KiB` gzip), limits, media, env isolation, secret scan (`464` files), D1 migrations (`3` migrations, `26` tables), Vitest | **PASS** | `6` test files, `21/21` tests passed in `8.69s` |
| `pnpm run test:browser` | Playwright desktop (`1440x950`) + mobile (`Pixel 7`) | **PASS** | `12/12` tests passed |
| `editorial.spec.ts` (3 independent runs) | Repeated race-condition verification | **PASS** | `3/3` consecutive independent runs passed `4/4` (`32.5s`, `32.4s`, `39.1s`) |
| Cross-Browser Matrix (`qa-browser-matrix.mjs`) | Chromium (`13` widths + landscape), Firefox (`v162`), WebKit (`v27.2`), Edge (`msedge`) | **PASS** | `0` horizontal overflows, `0` console/page errors across all `8` pages |
| `node scripts/ci/test-cicd-scenarios.mjs` | `15` CI/CD failure & security scenarios | **PASS** | `15/15` scenarios passed |
| `pnpm audit --audit-level=high` | Dependency vulnerability scan | **PASS** | `0` known vulnerabilities |
| Local Load Benchmark (`load-bench.mjs`) | `300` requests (`50` x `6` routes, `10` concurrent) | **PASS** | `0` errors; p50 `126.68–344.58 ms`, p99 `205.76–376.19 ms` |
| Staging Read-Only & Latency Check | Public routes, redirects, Access `302`, R2 `206`, `15` APIs | **PASS** | `0` errors; warm `/health` `24.5–40.8 ms`, `/api/solutions-catalogue` `31.0–52.9 ms` |
| Post-Deploy Staging Verification (`7b98c6f`) | `post-deploy-smoke.mjs`, `BUG-CF11-001`, `BUG-CF11-002`, R2 `206`, Access `302` | **PASS** | Worker `0f5864c8-23f5-4d05-8140-a33c6f512c7d`: 7/7 smoke checks PASS; `BUG-CF11-001` fix live; `BUG-CF11-002` `>150KB /api/contact` -> `413`; 4/4 videos `206`; `/admin/dashboard` `302` to Access |
