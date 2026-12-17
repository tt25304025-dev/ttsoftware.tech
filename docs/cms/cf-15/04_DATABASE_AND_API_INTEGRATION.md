# 04. Database and API Integration (CF-15)

## Authoritative Data Flow
`Admin Form POST` -> `src/routes/admin.ts` (`saveContent`) -> `D1` -> `invalidatePublicCache(c.env.DB)` -> `Public API / SSR HTML` -> `Frontend DOM`

## Key Backend Changes
- `src/services/public-content.ts`:
  - `services` DTO now includes `solutionKey`, `cardSummary`, `cardSummaryJa`, `solutionsVisible`.
  - `projects` DTO now includes `solutionKey`, `cardSummary`, `cardSummaryJa`, `solutionsVisible`.
  - `normalizeWhatsAppNumber()` rejects placeholder `+94771234567` and invalid formats, returning `''` when empty.
- `src/routes/public.ts`:
  - `/api/faq?page=home|process|solutions` filters by `active = 1 AND publication_status = 'PUBLISHED' AND page = ?` ordered by `display_order, id`.
  - `/api/settings` merges `site_settings` with `social_profiles` (`enabled = 1` + `safeUrl`).
- `src/routes/admin.ts`:
  - Added `placementHints` on every Admin module explaining exact public page placement.
  - Added `statusBanner(c)` confirming D1 persistence (`?saved=1`, `?deleted=1`, `?reordered=1`).
- `src/auth/admin.ts`:
  - Local loopback login rate-limit counter only increments on invalid/failed token attempts so valid Playwright/CI logins are never locked out by repeated suite runs.
