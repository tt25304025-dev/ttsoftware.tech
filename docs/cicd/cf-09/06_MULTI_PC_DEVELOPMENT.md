# 06 — Multi-PC Development Verification

## Portability Changes Implemented

1. **Tool Version Pinning**:
   - `.node-version` and `.nvmrc` set to `24`.
   - `package.json` pins `"packageManager": "pnpm@12.23.0"` and `"engines": { "node": ">=24.0.0", "pnpm": ">=10.0.0" }`.
   - Wrangler, TypeScript, Vitest, and Playwright run exclusively from project-local `node_modules`.
2. **One-Command Bootstrap (`scripts/setup-dev.mjs`)**:
   - `pnpm run setup:dev` verifies prerequisites, generates `.dev.vars` (only if missing), applies D1 migrations, seeds synthetic local D1 data (`scripts/seed-dev.mjs`), and seeds local R2 media (`scripts/seed-media.mjs`).
3. **Unified Quality Gate (`scripts/check-all.mjs`)**:
   - `pnpm run check` runs `typecheck`, `build`, `check-cloudflare-limits.mjs`, `validate-media.mjs`, `validate-wrangler-env.mjs`, `check-secrets.mjs`, `validate-migrations.mjs`, and `pnpm test`.
4. **Documentation**:
   - Full onboarding guides in `docs/development/` (English + Sinhala quick-start).
   - No Docker required; native lightweight workflow works on Windows 11, Linux, macOS, and restricted school computers.
