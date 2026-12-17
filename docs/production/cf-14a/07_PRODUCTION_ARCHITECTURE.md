# 07 — Production Cloudflare Architecture

## 1. Resource Isolation Matrix

| Resource | Staging (Existing) | Production (Target) | Status |
| --- | --- | --- | --- |
| **Worker** | `ttsoftware-cf01-staging` | `ttsoftware-cf01` *(Note: `wrangler.cicd.jsonc` currently says `ttsoftware-cf01-prod` — align!)* | **PARTIAL** |
| **D1 Database** | `ttsoftware-cf01-staging-db` (`034ab7cc-...`) | `ttsoftware-cf01-prod-db` (`REPLACE_WITH_PROD_D1_ID`) | **BLOCKED (Not Created)** |
| **R2 Bucket** | `ttsoftware-cf01-staging-media` | `ttsoftware-cf01-prod-media` | **BLOCKED (Not Created)** |
| **Cloudflare Access** | `royal-night-4983` (`2258e1ef...`) | Dedicated Prod Access App (`REPLACE_WITH_*`) | **BLOCKED (Not Created)** |
| **Resend API Key** | Staging secret | Separate Prod `EMAIL_API_KEY` secret | **BLOCKED (Not Set)** |
| **GitHub Deploy Token** | `CLOUDFLARE_API_TOKEN_STAGING` | `CLOUDFLARE_API_TOKEN_PROD` | **BLOCKED (Not Set)** |
| **Routes / Domains** | `*.workers.dev` (`workers_dev: true`) | `ttsoftware.tech/*`, `www.ttsoftware.tech/*` (`workers_dev: false`) | **BLOCKED (Pre-Cutover)** |

## 2. Exact Provisioning Commands (For CF-14B Owner Execution)

```bash
# 1. Create Production D1
npx wrangler d1 create ttsoftware-cf01-prod-db

# 2. Create Production R2
npx wrangler r2 bucket create ttsoftware-cf01-prod-media

# 3. Set Production Resend Secret (after updating wrangler.cicd.jsonc)
npx wrangler secret put EMAIL_API_KEY --config wrangler.cicd.jsonc --env production
```

- **Strict Isolation**: Production shares **zero** databases, buckets, Access AUDs, Resend keys, or CI deploy tokens with staging. No paid services activated.
