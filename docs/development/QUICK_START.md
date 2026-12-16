# Quick Start Guide — Tech Titans Software

Run the complete Cloudflare Workers + D1 + Hono application locally on Windows 11, Linux, or macOS in under 5 minutes without production secrets.

## Prerequisites

- **Node.js**: `24.x` or newer (`.node-version` / `.nvmrc` pin `24`)
- **pnpm**: `12.23.0` (`packageManager` in `package.json`)
- **Git**: `2.40+`

## First-Time Setup

```bash
git clone https://github.com/tt25304025-dev/ttsoftware.tech.git
cd ttsoftware.tech
pnpm install --frozen-lockfile
pnpm run setup:dev
```

What `pnpm run setup:dev` does automatically:
1. Checks Node.js, Git, and project-local Wrangler.
2. Creates `.dev.vars` from `.dev.vars.example` with a fresh random `LOCAL_ADMIN_TOKEN` (never overwrites an existing `.dev.vars`).
3. Applies all D1 migrations (`migrations/*.sql`) to `.wrangler/state`.
4. Seeds deterministic synthetic local development data (`scripts/seed-dev.mjs`).
5. Seeds local R2 media objects (`scripts/seed-media.mjs`).

## Start & Verify

```bash
pnpm run dev          # Start local Worker at http://127.0.0.1:8787
pnpm run typecheck    # TypeScript check
pnpm test             # Vitest Worker runtime & integration tests
pnpm run test:browser # Playwright browser smoke & editorial tests
pnpm run build        # Wrangler dry-run bundle build
pnpm run check        # Run all local quality gates in one command
```

To sign in to `/admin` locally, copy the `LOCAL_ADMIN_TOKEN` value from your local `.dev.vars` file.
