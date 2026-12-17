# 03 — Admin-to-Frontend Integration

- **Solutions Page:** `/api/solutions-catalogue` drives Services, Projects, Internal Products (`CLIENT` vs `INTERNAL_PRODUCT`), FAQs, and `service_project` relations in `tt-solutions.js` / `tt-solutions-data.js`.
- **Other Public Pages:** `cms-frontend.js` binds Hero (`home`), Team (`about`), Process steps (`process`), Technologies, Global Stats, Success Stories, Budget Ranges (`contact`), Navigation slots, Footer, and Settings.
- **Admin Usability Enhancements (`src/routes/admin.ts`):** Added search/filter (`?q=`) on content modules, status/search filtering (`?status=`, `?q=`) on `/admin/messages`, empty-state rows, and R2 availability banner on `/admin/media`.
- **Business Content Rule:** 3 internal product records remain `DRAFT` awaiting owner publication approval. Testimonials has `NOT_APPLICABLE` status (no standalone public section).
