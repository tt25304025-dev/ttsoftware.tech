# API migration matrix

All 26 original REST method/path pairs are covered below. The full historical method/path list is in spring-routes.csv in the external evidence directory.

| Spring routes | Hono behavior | Tested evidence |
| --- | --- | --- |
| GET /api/services, /api/projects | Published and active, explicit DTOs, display order, English/Japanese and classification | Spring payload comparison, publication and Japanese round trip |
| GET /api/testimonials, /api/technologies, /api/process-steps | Active ordered rows | Baseline comparison and route smoke |
| GET /api/stats, /api/company-statistics | Group filtering and verified counts | Baseline comparison and smoke |
| GET /api/faq | Active, published, optionally filtered by page | Draft exclusion and baseline comparison |
| GET /api/team, /api/team/:id | Active and public, hidden detail returns 404 | Hidden-detail scenario |
| GET /api/hero/:page, /api/pages/:slug | Active hero with fallback and missing-page status | Fallback and 404 |
| GET /api/settings, /api/settings/:key | Explicit allowlist, safe link values and footer escaping | Invalid key and footer tests. Four unused legacy keys excluded from populated comparison. |
| GET /api/navbar | Ordered active root items | Baseline comparison |
| GET /api/home/success-stories | Active ordered stories, string and object highlights | Populated comparison |
| GET /api/budget-ranges | Ordered active values, legacy display DTO and currencies | Formatting, CRUD and sorting |
| POST /api/contact | Validated JSON, honeypot, persistent limit, deduplication | Invalid, concurrent, rate-limit and stored reply scenarios |
| GET, POST, PUT, DELETE /api/admin/budget-ranges | Authenticated CRUD, allowlisted fields, same-origin mutations | CRUD and reorder |
| POST /api/admin/uploads/image | Validated multipart, binary signature and legacy relative URL | Rejected SVG, accepted PNG, delivery and delete |
| GET, PUT /api/admin/email-settings | Provider status replaces SMTP DTO; PUT now returns 409 | Documented Worker configuration change |
| POST /api/admin/email-settings/test | Local mock only | Shared mock adapter exercised by Vitest replies |

Admin MVC parity is in the Admin report. Original document aliases serve 301 redirects to Solutions anchors, including their extensionless equivalents. Public GET responses use no-store and do not expose error internals.

[Admin parity](06_ADMIN_FEATURE_PARITY.md)
