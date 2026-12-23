# Centralized image management

The existing Admin Media Library now supports browser uploads, bulk selection, preview, searchable reuse, metadata, reference counts, confirmed replacement, recoverable deletion and restoration. The reusable picker covers current CMS images and configurable public settings. The default website design and shared FAQ/CTA artwork remain in place when settings are blank.

| Area | Evidence |
|---|---|
| Current system and site inventory | [Investigation](01-CURRENT-SYSTEM-INVESTIGATION.md) |
| Components and HTTP routes | [Architecture](02-MEDIA-ARCHITECTURE.md) |
| Editor surfaces and fixed assets | [Image field inventory](03-IMAGE-FIELD-INVENTORY.md) |
| Schema and rollback | [Migration guide](04-DATABASE-MIGRATIONS.md) |
| Validation and threat boundaries | [Security](05-SECURITY-IMPLEMENTATION.md) |
| Editor workflow | [Admin guide](06-ADMIN-USER-GUIDE.md) |
| Coverage | [Testing](07-TESTING-REPORT.md) |
| Release | [Deployment](08-DEPLOYMENT-REPORT.md) |

The release adds no paid service. The library uses original thumbnails and stable unique URLs. Historical metadata is preserved with missing dimensions displayed as unavailable. Automated binary cleanup is deferred in favor of recoverable deletion. Public alt text follows existing content semantics. Website decorative image sources outside the editable inventory remain in the repository.