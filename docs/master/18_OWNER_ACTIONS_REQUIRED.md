# 18 — Owner Actions Required

| Blocker | Reason Automation Cannot Complete | Minimum Required Action / Permission | Impacted Features |
|---|---|---|---|
| GitHub PAT `HTTP 403` | Fine-grained PAT lacks `Pull requests`, `Administration`, `Secrets`, `Environments` write scopes | Grant those scopes or configure PR, `main` branch protection (`Required CI Gate`), `staging`/`production` Environments, and Cloudflare secrets in GitHub UI | Automated GitHub Actions CD & PR governance |
| Cloudflare R2 (`code: 10042`) | R2 is not enabled on account `ab1b767ed8ca3e4a99cfee764a2dc833` | Enable R2 in Cloudflare Dashboard (free tier: 10 GB/mo, 1M Class A, 10M Class B ops) and create staging/prod buckets | `206` video byte-range seeking & Admin `/admin/media` uploads |
| Cloudflare Access | Account-side Access Team & Application Audience not yet provisioned | Create Access Application for staging/prod `/admin*` & `/api/admin*`, set `ACCESS_TEAM` & `ACCESS_AUDIENCE` | Live staging/prod Admin login |
| Email Provider (Resend) | Domain DNS verification & `EMAIL_API_KEY` secret require owner setup | Verify `ttsoftware.tech` in Resend and set `EMAIL_API_KEY` secret | Live customer inquiry notifications & Admin replies |
| Draft Internal Products | 3 internal product records (`TRON AI`, `Never Lost Japan`, `Sakura Todo`) are `DRAFT` in D1 | Approve publication in Admin Dashboard if intended for public Solutions page | Solutions `Our Work` completeness |
| Production Deployment | Explicitly gated on owner approval | Provision prod D1/R2, update `wrangler.cicd.jsonc` prod IDs, approve `deploy-production.yml` | `https://ttsoftware.tech` cutover |
