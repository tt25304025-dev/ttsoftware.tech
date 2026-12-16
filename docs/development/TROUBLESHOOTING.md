# Troubleshooting Guide

## Common Setup & Local Development Issues

### `Node.js >= 24 is required`
Install Node.js 24 LTS (matching `.node-version`) or switch via `nvm use` / `fnm use`.

### `pnpm install --frozen-lockfile` fails
Do not edit `package.json` dependencies without updating `pnpm-lock.yaml`. Ensure you are using `pnpm` 12.x (`corepack enable`).

### `Admin login failed: 403` when testing with curl/fetch
All Admin `POST` endpoints enforce CSRF/Origin verification. Include `Origin: http://127.0.0.1:8787` (matching your dev server origin) and send form-urlencoded data (`token=...`).

### Local `/admin` login token not working
Check `.dev.vars` for `LOCAL_ADMIN_TOKEN`. If `.dev.vars` was missing or empty, run `pnpm run setup:dev`. Remember `LOCAL_ADMIN_TOKEN` must be >= 32 characters and only works on `127.0.0.1` / `localhost` when `APP_ENV=local`.

### Local D1 database is in a bad state
Run `pnpm run db:reset:local` to safely delete only `.wrangler/state/v3/d1`, re-apply all migrations, and re-seed synthetic development data.

### Git `pull --ff-only` fails
Check `git status`. If you have uncommitted changes, commit or `git stash` them first. If your branch diverged from `origin`, run `git fetch origin` and `git merge origin/main`.

### School computer blocks Playwright browser download
You can still run `pnpm run typecheck`, `pnpm test`, `pnpm run build`, `pnpm run check`, and `pnpm run dev` locally. Full Playwright browser tests will still run in GitHub Actions CI on every PR.
