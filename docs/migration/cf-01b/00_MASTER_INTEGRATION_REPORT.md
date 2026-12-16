# CF-01B integration report

**Status: PARTIALLY_COMPLETED**  
**Checkpoint: 16 December 2026, Europe/London**

The Solutions Services, Work and FAQ renderers now consume a single published D1 catalogue. Admin can change ordered bilingual cards, categories, project types, image links and service-to-project associations. Existing card and modal markup, styles and animation definitions are reused. Shared integration adds homepage hero content, existing navigation slots, server-rendered SEO tags, and Japanese fields for process and team records.

The approved static catalogue and CF-01 business data did not have the same publication state. Seven services and five Solutions FAQs were reconciled in an isolated local copy. Two client projects are published. Three internal-product records stay in DRAFT. Exact approved card copy and assets were carried into those records without publishing them. Their absence on the live-data comparison is expected and needs an owner publishing decision. A separate matched-content replay restores the five approved cards only in the screenshot harness.

Five of the 17 mapped Admin areas are fully connected, 11 have partial integration, and a standalone testimonials section is not applicable. The Service publishing lifecycle ran on desktop and mobile alongside project, FAQ, media and slot checks. Final local results were six Vitest scenarios and 12 Playwright scenarios passing, plus strict TypeScript and a Wrangler dry run.

The original protected CSS, media and fonts remain byte-identical. Of 297 original public files, 291 are byte-identical. Authorized changes touch six existing data consumers or documents and add one data module. Fixed-design limits, incomplete workflow coverage and pixel differences keep the mission below the acceptance gate.

[Admin mapping](01_ADMIN_FRONTEND_MAPPING.md) · [Solutions](02_SOLUTIONS_INTEGRATION.md) · [Visual evidence](06_VISUAL_REGRESSION_REPORT.md) · [Tests](08_ADMIN_LIFECYCLE_TEST_RESULTS.md) · [Backup](10_EXTERNAL_BACKUP_VERIFICATION.md) · [Blockers](11_KNOWN_ISSUES_AND_BLOCKERS.md)
