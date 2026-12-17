# 19 — Production Release Plan

1. **Pre-Cutover:** Complete Owner Actions (R2 activation, Production D1 `ttsoftware-cf01-prod-db`, Cloudflare Access `ACCESS_TEAM`/`ACCESS_AUDIENCE`, Resend `EMAIL_API_KEY`, GitHub Environments & Secrets).
2. **Configuration:** Update `wrangler.cicd.jsonc` `env.production` with real D1 `database_id`, `ACCESS_TEAM`, and `ACCESS_AUDIENCE`.
3. **Database & Media:** Back up any existing data; apply `0001`–`0003` migrations to `ttsoftware-cf01-prod-db`; seed approved business data and R2 media.
4. **Deploy:** Trigger `deploy-production.yml` via `workflow_dispatch` with `production` Environment manual approval.
5. **Verify:** Run `post-deploy-smoke.mjs https://ttsoftware.tech`, verify `/robots.txt` allows indexing, `X-Robots-Tag: noindex` is absent, and Cloudflare Access protects `/admin`.
6. **Rollback:** Use `rollback.yml` (or `wrangler rollback --config wrangler.cicd.jsonc --env production`) and restore D1 from external backup if needed.
