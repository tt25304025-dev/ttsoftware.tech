# 13 — Known Blockers & Gaps

1. **No Git remote / GitHub repository linked:** `ttsoftware.tech` has no `origin` remote yet, so GitHub Actions workflows could not be executed on GitHub-hosted runners during CF-02.
2. **Placeholder Cloudflare resource IDs in `wrangler.cicd.jsonc`:** `database_id` (`REPLACE_WITH_STAGING_D1_ID`, `REPLACE_WITH_PROD_D1_ID`) and `ACCESS_AUDIENCE` must be populated after Cloudflare D1 and Access provisioning before live deployment.
3. **No ESLint / `lint` script in `package.json`:** `package.json` has `typecheck`, `build`, `test`, and `test:browser`, but no `lint` script. Left unchanged to avoid conflicting with CF-01B.
4. **Large static media files (>5 MiB):** `sl-last.webm` (17.42 MiB), `last-samu-alpha.webm` (14.99 MiB), `sl-last-ios-v2.webp` (6.39 MiB), and `sl-last-ios.webp` (5.75 MiB) are currently in `src/main/resources/static/`. They are within Cloudflare's 25 MiB limit, but offloading the videos to R2 (`static/`) is recommended.
5. **Private repo GitHub Environment reviewer limits:** On GitHub Free, required reviewers on GitHub Environments (`production`) require either a public repository or GitHub Pro/Team/Enterprise.
