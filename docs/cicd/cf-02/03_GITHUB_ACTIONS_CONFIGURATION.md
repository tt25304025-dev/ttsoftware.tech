# 03 — GitHub Actions Configuration

## Workflows Implemented

| File | Trigger | Concurrency | Permissions | Purpose |
|---|---|---|---|---|
| `.github/workflows/ci.yml` | `pull_request` (`main`, `master`), `push` (`main`, `master`, `feature/**`), `workflow_dispatch` | `cancel-in-progress: true` | `contents: read` | Typecheck, build, Cloudflare limits, media check, env isolation, Vitest, D1 migrations, Playwright |
| `.github/workflows/deploy-staging.yml` | `push` (`main`), `workflow_dispatch` | `cancel-in-progress: false` | `contents: read`, `deployments: write` | Validate staging config/secrets, apply D1 migrations, deploy `ttsoftware-cf01-staging`, smoke test |
| `.github/workflows/deploy-production.yml` | `workflow_dispatch` only | `cancel-in-progress: false` | `contents: read`, `deployments: write` | Backup confirmation gate, pre-release checks, D1 Time Travel info, migrate, deploy `ttsoftware-cf01-prod`, smoke test |
| `.github/workflows/rollback.yml` | `workflow_dispatch` only | `cancel-in-progress: false` | `contents: read`, `deployments: write` | Manual Worker version rollback for `staging` or `production` + post-rollback smoke check |

## Supporting GitHub Files

- `.github/dependabot.yml`: Weekly Monday updates for `npm` and `github-actions` (limit 5 open PRs each).
- `.github/CODEOWNERS`: Requires `@tt25304025-dev` review for `.github/`, `scripts/ci/`, `wrangler*.jsonc`, `migrations/`, and `src/main/resources/static/`.

## Action Version Pinning

All third-party actions are pinned to verified commit SHAs:
- `actions/checkout@11d5960a326750d5838078e36cf38b85af677262` (`v4`)
- `pnpm/action-setup@f40ffcd9367d9f12939873eb1018b921a783ffaa` (`v4`)
- `actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020` (`v4`)
- `actions/upload-artifact@ea165f8d65b6e75b540449e92b4886f43607fa02` (`v4`)
