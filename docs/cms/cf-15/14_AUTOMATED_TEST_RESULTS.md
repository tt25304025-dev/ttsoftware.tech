# 14. Automated Test Results (CF-15)

## Quality Gates Executed
- `pnpm run typecheck` (`tsc --noEmit`): **PASS** (0 errors)
- `pnpm run check` (`scripts/check-all.mjs`): **PASS**
  - TypeScript typecheck, Wrangler dry-run build (`979.25 KiB` / `176.09 KiB` gzip), Cloudflare limits check, Media & routing validation, Wrangler env isolation, Secret scan (`573` files), D1 migration validation (`4` migrations, `26` tables).
  - Vitest Worker suite (`8` test files, `28` tests): **PASS** (`tests/worker.test.ts`, `tests/qa-comprehensive.test.ts`, `tests/prod-seed.test.ts`, `tests/admin-lifecycle.test.ts`, `tests/seo-security.test.ts`, `tests/fault-injection.test.ts`, `tests/email-faults.test.ts`, `tests/cache-invalidation.test.ts`).
- `pnpm run test:browser` (Playwright desktop + mobile): **PASS** (`14/14` tests)
  - `tests/browser/cms-integration.spec.ts` (desktop & mobile): Full E2E Admin -> D1 -> API -> SSR/DOM -> EN/JA -> reorder -> unpublish -> delete -> empty-state cleanup for Home FAQ, Process FAQ & Steps, Home Services, Testimonials, Team, and WhatsApp.
  - `tests/browser/editorial.spec.ts` (desktop & mobile): Publication, bilingual content, associations, and slow/failed API fallback checks.
  - `tests/browser/site.spec.ts` (desktop & mobile): 8 approved pages, Solutions Services/Work, hero media/animations, Admin navigation.
- `pnpm audit --audit-level=high`: **PASS** (`No known vulnerabilities found`)
- `node scripts/ci/test-cicd-scenarios.mjs`: **PASS** (`15/15` scenarios)
