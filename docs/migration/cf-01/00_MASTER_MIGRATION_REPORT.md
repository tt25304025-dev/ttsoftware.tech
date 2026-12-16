# CF-01 migration report

**Status: PARTIALLY_COMPLETED**  
**Owner checkpoint: 16 December 2026, Europe/London**

The active local application moved from Spring Boot, Thymeleaf and MySQL to TypeScript, Hono, D1 and R2. All 120 local business rows reconciled across 21 tables. All 297 protected frontend files matched their original SHA-256 hashes. Strict TypeScript, the Wrangler dry-run build, six Vitest integration scenarios and eight browser scenarios passed.

| Area | Result |
| --- | --- |
| API | 18 public and eight administrative Spring REST operations accounted for. The SMTP settings write now returns 409. |
| Admin | Content modules, dashboard, inquiries, replies, media and settings work locally. Admin templates reuse the original styles with revised forms, sign-in and mobile layout. |
| Frontend | Zero changed, added or missing files. 295 byte-identical HTTP bodies and two legacy redirects verified. |
| Media | Original four cinematic video URLs and three legacy upload objects seeded in local R2. Byte-range and conditional reads tested locally. |
| Security | Origin checks, required Admin authorization, public publication filters, explicit DTOs and settings allowlist, safe links and email environment isolation. |
| Backup | 1,595 files and 803,546,869 bytes verified by a full file restore rehearsal. The MySQL dump restored into a separate local instance. |
| Delivery | Local-only configuration, with Access, R2 subscription and external mail activation pending owner decisions. |

The protected Solutions page does not consume Services or Projects CMS data. Shared navigation and some SEO elements are also embedded in protected files. The Worker persists Admin changes and provides API responses. Wiring those page elements requires separate owner approval. Local visual evidence includes small viewport differences and does not cover every scroll position or real device.

Implementation decisions include Access for production identity, prepared D1 SQL instead of an ORM, retaining the protected asset directory in place, provisioning local R2 for media range support, and pairing a local mail mock with an optional HTTP provider. Extensionless legacy aliases now redirect publicly.

No deployment, DNS change, remote database access, external mail, Cloudflare billing activation or Ubuntu server change occurred. CF-02 was not started.

[System inventory](01_ORIGINAL_SYSTEM_INVENTORY.md) · [Backup](02_EXTERNAL_BACKUP_VERIFICATION.md) · [API coverage](04_API_MIGRATION_MATRIX.md) · [Data](05_DATABASE_MIGRATION_REPORT.md) · [Admin parity](06_ADMIN_FEATURE_PARITY.md) · [Frontend](07_FRONTEND_COMPATIBILITY.md) · [Tests](12_TEST_RESULTS.md) · [Cleanup](13_FOLDER_CLEANUP_MANIFEST.md) · [Blockers](15_KNOWN_ISSUES_AND_BLOCKERS.md) · [Handover](17_NEXT_MISSION_CICD_HANDOVER.md)
