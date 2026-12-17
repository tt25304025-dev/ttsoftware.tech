# 07 — Final Infrastructure Test Results

## Automated Checks & Test Suites

| Check | Scope | Result | Notes |
|---|---|---|---|
| `pnpm run check` | Typecheck, Wrangler dry-run, limits, media, env isolation, secrets, D1 migrations, Vitest (11 tests) | **PASS** | 11/11 Vitest, 3 migrations, 26 local tables, 455 files scanned |
| `pnpm run test:browser` | Playwright desktop + mobile | **PASS** | 12/12 tests passed |
| `node scripts/ci/test-cicd-scenarios.mjs` | 15 CI/CD failure & security scenarios | **PASS** | 15/15 scenarios passed |
| Clean-clone multi-PC test (`main`) | `git clone` -> `pnpm install --frozen-lockfile` -> `setup:dev` -> `seed:dev` -> `typecheck` -> `pnpm test` | **PASS** | Verified without production secrets |
| GitHub Actions CI (PR #1) | Run `49952230557` | **PASS** | 5/5 jobs passed |
| GitHub Actions CI (PR #6) | Run `49958636162` | **PASS** | 5/5 jobs passed |
| GitHub Actions CI (`main`) | Run `49959418654` | **PASS** | Triggered `Deploy Staging` via `workflow_run` |
| GitHub Actions `Deploy Staging` | Run `49962997514` | **PASS** | Deployed `6ff5ed9b-5b68-4c44-bbcd-a0f2af9ca6d7` with R2 `MEDIA` binding in 33s |
| R2 HTTP 206 & Video Seeking | `/new.mp4`, `/new.mov`, `/sl-last.webm`, `/last-samu-alpha.webm` | **PASS** | `206 Partial Content`, `416`, `304`, `Accept-Ranges: bytes`; `<video>` seek to `2s` with `0` console errors |
| Authenticated Admin R2 Upload & Delete | `/admin/media` (`owner`) | **PASS** | Uploaded `test-pixel.png` (`68` bytes, `HTTP 200` at `/uploads/cms/...png`) and deleted cleanly |
| Resend Contact, Duplicate Guard & Admin Reply | Staging `/api/contact` + `/admin/messages/6` | **PASS** | Notification `01a2821d-b7e2-73e5-a783-4bb15bc6c1e1` & reply `01a2821e-4d7e-7a33-b9da-53b537b379f9` both **Delivered**; duplicate blocked; test rows cleaned |
| Live Staging Smoke (`post-deploy-smoke.mjs`) | `/health`, `/`, `/solutions.html`, `/services`, `/projects`, `/api/services`, `/admin/dashboard` | **PASS** | 7/7 checks passed |
| Live Access & Auth Gate | `/admin/dashboard` (`302` to Access), `/api/admin/services` (`302` to Access), `/admin/login` (`401`), `/` (`200`) | **PASS** | OTP screen verified in Chrome (`royal-night-4983.cloudflareaccess.com`) |
| Staging Rollback & Restore | Rollback to `d897496f-c75b-4e27-b0c9-3e714f3a0e29` -> 7/7 smoke -> Restore `5dc45ad9-badd-469f-b7e2-8041c14282eb` -> 7/7 smoke | **PASS** | Zero downtime regression |
| Frontend Integrity | `git diff --stat --ignore-cr-at-eol 706a7d9 HEAD -- src/main/resources/static` | **PASS** | `0` changes |
