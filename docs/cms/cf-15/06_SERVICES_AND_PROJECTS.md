# 06. Services and Projects Integration (CF-15)

## Services
- **Admin:** `/admin/services` -> `services` table.
- **Public API:** `/api/services` and `/api/solutions-catalogue`.
- **Homepage (`/`):** `cms-frontend.js` `loadServicesHome()` now renders `#ts-grid` directly from `/api/services` (bypassing static `window.ttServiceCatalogue`), supports EN/JA (`titleJa`, `cardSummaryJa`, `descriptionJa`), preserves `.ts-card` layout/hover/carousel, and hides `#tt-services-section` when 0 published services exist.
- **Solutions (`/solutions.html`):** `tt-solutions-data.js` and `tt-solutions.js` load `/api/solutions-catalogue` (`services` where `solutions_visible = 1`, `publication_status = 'PUBLISHED'`, `active = 1`).

## Projects & Internal Products
- **Admin:** `/admin/projects` -> `projects` table (`project_type`: `'CLIENT' | 'INTERNAL_PRODUCT'`).
- **Solutions (`/solutions.html`):** Rendered under **Our Work** (`tt-solutions.js`).
- **Publication Control:** Drafts (`Never Lost Japan`, `Sakura Todo`) remain hidden until explicitly published (`publication_status = 'PUBLISHED'`) and `solutions_visible = 1`.
- **Verification:** Verified in `tests/browser/editorial.spec.ts` and `tests/browser/cms-integration.spec.ts`.
