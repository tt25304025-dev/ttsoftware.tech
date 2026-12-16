# 02 — Clean-Checkout Verification Test

Executed in an isolated temporary directory (`%TEMP%\cf09-clean-checkout` and `%TEMP%\cf09-clean-checkout-live`) cloned from `feature/cf-09-portable-cicd` with zero pre-existing `node_modules`, `.wrangler`, or `.dev.vars`.

## Commands & Results

1. `pnpm install --frozen-lockfile` — **PASS** (132 packages installed in 15s / 7.9s)
2. `pnpm run setup:dev` — **PASS** (Node `26.13.1`, created `.dev.vars` with 64-char hex `LOCAL_ADMIN_TOKEN`, applied 3 D1 migrations, seeded local R2 media)
3. `pnpm run typecheck` — **PASS** (exit 0)
4. `pnpm run build` — **PASS** (962.20 KiB / 171.30 KiB gzip)
5. `pnpm test` — **PASS** (3 test files, 11/11 tests passed in 2.66s)
6. `pnpm run test:browser` — **PASS** (12/12 Playwright desktop & mobile tests passed in 33.0s)
7. Live local Worker (`pnpm run dev -- --port 18788`):
   - `GET /` -> `200`
   - `GET /api/services` -> `200`
   - `GET /admin/dashboard` (unauthenticated) -> `302`
   - `POST /admin/login` (with `Origin` + `LOCAL_ADMIN_TOKEN`) -> `303` (`TTSESSION` cookie)
   - `POST /admin/projects/save` -> `303`, verified created project in `GET /api/projects`
8. Added `scripts/seed-dev.mjs` (`pnpm run seed:dev`) so fresh clean checkouts also receive deterministic synthetic D1 records (`services` and `projects`) automatically during `setup:dev`.
