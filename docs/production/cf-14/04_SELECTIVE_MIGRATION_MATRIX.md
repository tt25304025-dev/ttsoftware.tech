# 04 — Selective Migration Matrix — Option C (Status: **PASS**)

- **Previous Status**: Raw MySQL dump tooling (`scripts/migrate-mysql.mjs`) existed without record-level Option C classification.
- **Implemented Changes**:
  - Implemented `scripts/rehearse-prod-migration.mjs` generating `selective-migration-matrix.json` and `selective-production-rehearsal.sql` in `TechTitans-Backups/CF-14-2026-12-17-1625/recovery/`.
  - Classified all discovered records into `MIGRATE` (10), `TRANSFORM` (6), `REQUIRES_OWNER_REVIEW` (15), `EXCLUDE_FROM_NEW_SYSTEM` (7), and `ARCHIVE` (3).
- **Classification Summary**:
  - **TRANSFORM (6)**: 6 legacy services reconciled with approved EN/JA copy from `tt-service-catalogue.js` (`web-development`, `mobile-app-development`, `ecommerce-development`, `business-software-development`, `ai-automation`, `cloud-technical-support`).
  - **MIGRATE (10)**: `design-digital-marketing` (7th approved service missing from legacy 8), `Nijo Tours Japan` & `Dragon Sha POS` (`CLIENT` `PUBLISHED`), 2 team members (`Thushan Rathnayaka`, `Thulana Sanhinda`), 34 technologies, 7 FAQs, 6 process steps, 6 budget ranges, 2 success stories (`Dragon Sha`, `Nijo Tours`), approved public `site_settings`.
  - **REQUIRES_OWNER_REVIEW (15)**: 3 testimonials (`Kenji Tanaka`, `Priya Silva`, `Marcus Johnson / Lanka Holdings` — verify authenticity), 6 `global_stats` (`5+`, `1+`, `10+`, `2`, `100`, `100`), 2 extra legacy services (`SaaS Dashboard Platforms`, `API & System Integration`), 3 internal products (`TRON AI`, `Never Lost Japan`, `Sakura Todo` — staged as `DRAFT`), `whatsapp_number` (`+94771234567` placeholder).
  - **EXCLUDE_FROM_NEW_SYSTEM (7)**: 4 demo/template projects (`Smart School LMS`, `AutoHub POS`, `HealthCare Plus`, `AI Chat Assist`), `_migration_tech_local_icons_v2`, legacy `admin_users` BCrypt hashes, legacy `email_settings` SMTP secrets.
  - **ARCHIVE (3)**: `contact_messages`, `inquiry_replies`, `clients` (preserve in external backup; owner to decide retention/import).
- **Remaining Limitations**: Private rows in `contact_messages`, `inquiry_replies`, `clients`, and drafts await owner `mysqldump`.
- **Owner Decisions**: Review and approve/reject the 15 `REQUIRES_OWNER_REVIEW` items before production import.
- **Rollback Procedure**: Original records remain intact in `TechTitans-Backups/` and on the live MySQL server.
