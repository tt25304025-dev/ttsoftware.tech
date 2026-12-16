# 11 — Cloudflare & GitHub Free-Tier Analysis

## Cloudflare Limits: Local Measurements vs Official Limits

| Metric | Measured Baseline | Cloudflare Free Limit | Status | Verification Scope |
|---|---|---|---|---|
| Worker bundle (uncompressed) | `944.11 KiB` (`966,764` bytes) | `64 MiB` (Free & Paid) | **PASS** | Locally verified |
| Worker bundle (gzip) | `166.62 KiB` | Advisory `< 3 MiB` | **PASS** | Locally verified |
| Static asset file count | `297` files | `20,000` files (Free) | **PASS** | Locally verified |
| Max single static asset | `17.42 MiB` (`sl-last.webm`) | `25 MiB` (All plans) | **PASS** (warn >5 MiB) | Locally verified |
| D1 schema & migrations | `2` migrations, `26` tables | `500 MB` / DB, `10` DBs | **PASS** (schema only) | Locally verified |
| Worker CPU time / invocation | N/A | `10 ms` CPU (Free) | **Not verifiable locally** | Requires CF-03 live deploy |
| D1 daily reads / writes | N/A | `5M` reads / `100k` writes | **Not verifiable locally** | Requires CF-03 live deploy |
| R2 storage & ops | N/A | `10 GB`, `1M` Class A, `10M` Class B | **Not deployed** | Requires CF-03 live deploy |

> **Important:** Local `wrangler dev` emulation does **not** enforce or accurately measure Cloudflare Workers Free-tier `10 ms` CPU time per request. This must be measured during CF-03 on real Cloudflare Staging.

## GitHub Actions Free-Tier Estimate

- Public repository: Unlimited minutes on standard `ubuntu-latest` runners.
- Private repository (GitHub Free): `2,000` minutes/month. Estimated CI run (`ci.yml`): ~3–5 runner-minutes total across parallel jobs (~400–600 runs/month within Free tier).
