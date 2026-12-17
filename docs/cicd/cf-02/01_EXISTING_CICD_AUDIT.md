# 01 — Existing CI/CD Audit

## 1. Git & Repository State

- **Main directory:** `C:\Users\Thushan\Desktop\Thushan\ttsoftware.tech`
- **Baseline branch:** `codex/cf-01b-baseline` at commit `a4c81d0d91dde9cb421a619a3be2a004026cbf9e` (`CF-01B local baseline before integration`).
- **Active parallel work:** `ttsoftware.tech` had an unborn `master` branch and uncommitted/untracked working-tree changes from Codex (Mission CF-01B).
- **Git remotes:** None configured (`git remote -v` empty).
- **GitHub repository:** Authenticated `gh` account `tt25304025-dev`, but no `ttsoftware.tech` repository exists on GitHub yet.
- **Existing `.github/`:** Empty `.github/workflows/` directory in `ttsoftware.tech` (not committed in `a4c81d0`). No obsolete Spring Boot, Maven, or Docker GitHub Actions workflows were present.

## 2. Residual Legacy Artifacts Observed

- `.mvn/` directory and `.gitignore` entries (`target/`, `*.class`, `*.jar`, `*.war`, `hs_err_pid*.log`) remain from the prior Java Spring Boot project.
- `src/main/resources/static/` is retained as the Cloudflare Workers Static Assets directory (`wrangler.jsonc`).
- `mysql2` (`^3.27.0`) is present in `devDependencies` solely for `scripts/migrate-mysql.mjs` (one-time migration helper); it is not imported by `src/index.ts`.

## 3. Toolchain & Scripts Verified (`package.json`)

- **Package manager:** `pnpm@12.23.0` (`pnpm-lock.yaml`, `pnpm-workspace.yaml`).
- **Node.js (local):** `v26.13.1`.
- **Scripts:**
  - `dev`: `node scripts/worker-dev.mjs`
  - `db:local`: `wrangler d1 migrations apply DB --local`
  - `typecheck`: `tsc --noEmit`
  - `build`: `wrangler deploy --dry-run --outdir .wrangler/build`
  - `test`: `node scripts/test-worker.mjs` (Vitest 5.1.2 against local `wrangler dev` + D1 + R2)
  - `test:browser`: `node scripts/test-worker.mjs browser` (Playwright 1.66.0 desktop & mobile)
- **Gap identified:** No `lint` script is currently configured in `package.json`.

## 4. Wrangler & Bindings (`wrangler.jsonc`)

- **Worker name:** `ttsoftware-cf01`, `main`: `src/index.ts`, `compatibility_date`: `2026-12-01`.
- **Bindings:** `DB` (D1: `ttsoftware-cf01-local`, placeholder `database_id`: `00000000-0000-0000-0000-000000000000`), `MEDIA` (R2: `ttsoftware-cf01-local`), `ASSETS` (`src/main/resources/static`).
- **Gap identified:** `wrangler.jsonc` had no `env.staging` or `env.production` separation. Addressed via isolated `wrangler.cicd.jsonc` to avoid merge conflicts with Codex.
