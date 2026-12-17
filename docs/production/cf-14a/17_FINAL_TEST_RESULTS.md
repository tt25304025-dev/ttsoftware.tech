# 17 — Final Acceptance Test Results (Mission CF-14A)

All local and staging checks were executed on `feature/cf-14a-production-readiness` (branched from `main` `7e71d3a`).

| Acceptance Item | Command / Method | Result | Classification |
| --- | --- | --- | --- |
| **Typecheck, Build, Limits, Secrets, Migrations & Vitest** | `pnpm run check` | `tsc --noEmit` PASS; `wrangler deploy --dry-run` (`972.52 KiB` / `174.14 KiB` gzip); `530` files secret scan PASS; `4` D1 migrations (`26` tables) PASS; `7/7` Vitest files (`25/25` tests) PASS | **PASS** |
| **Playwright Multi-Browser & Responsive QA** | `pnpm run test:browser` | `12/12` tests PASS (`6` desktop, `6` mobile: 8 pages, Solutions/Work, EN/JA, hero media, Admin editorial) | **PASS** |
| **Dependency Audit** | `pnpm audit --audit-level=high` | `0` vulnerabilities found | **PASS** |
| **Protected Frontend SHA-256** | Verified against `frontend-sha256-baseline.json` | `298/298` static files matched, `0` mismatched | **PASS** |
| **External Backup & Restore** | `git bundle verify` + SQLite restore of `staging-d1-export.sql` | Git bundle (`29` refs) okay; `25` D1 tables restored, `integrity=ok`, `0` FK violations | **PASS** |
| **Live Staging Smoke Check** | `node scripts/ci/post-deploy-smoke.mjs https://ttsoftware-cf01-staging.rttthushan2.workers.dev` | `7/7` PASS (`/health`, `/`, `/solutions.html`, `/services`, `/projects`, `/api/services`, `/admin/dashboard` `302`) | **PASS** |
| **CI/CD Validation Scenarios** | `node scripts/ci/test-cicd-scenarios.mjs` | `15/15` scenarios PASS (clean install, tsc, build, dry-run, Vitest+Playwright, D1 migrations, failure/missing-config/missing-creds gates, prod approval, secret isolation, binding isolation, oversized asset detection, unauthorized branch block) | **PASS** |
| **Live Production MySQL Migration & Reconciliation** | `scripts/migrate-mysql.mjs` | Live MySQL `mysqldump` and `/uploads/` archive unavailable without owner access | **BLOCKED** |
| **Production Cloudflare Provisioning & Access** | `wrangler.cicd.jsonc` `env.production` | `ttsoftware-cf01-prod-db`, `ttsoftware-cf01-prod-media`, Prod Access AUD, `EMAIL_API_KEY`, `CLOUDFLARE_API_TOKEN_PROD` not yet provisioned | **BLOCKED** |
| **Full Cloudflare Zone DNS API Export** | Cloudflare API `/zones/:id/dns_records` | Returned `403` (Wrangler OAuth lacks `dns:read`); public DNS audited via DoH | **PARTIAL** |
| **Production Deployment & DNS Cutover** | `.github/workflows/deploy-production.yml` | Intentionally not executed during CF-14A | **NOT_VERIFIED** |
