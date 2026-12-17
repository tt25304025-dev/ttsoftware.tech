# 02 — Database Verification

- **Database**: `ttsoftware-cf01-prod-db` (`cfa90349-9266-47e8-b60b-24f8134ce7ec`, APAC)
- **Migrations Applied**: `0001_business_schema.sql`, `0002_worker_runtime.sql`, `0003_public_editorial.sql`, `0004_performance_indexes.sql`
- **Seed Source**: `scripts/seed-prod.mjs` + `scripts/seed-prod-data.json` (isolated SQLite & remote D1 verified)
- **Database Size**: `0.35 MB` (25 tables)

## Verified Remote Record Counts

| Table / Scope | Count | Expected |
|---|---|---|
| `services` (PUBLISHED) | 7 | 7 |
| `projects` (Client PUBLISHED: `nijo-tours`, `dragon-sha-pos`) | 2 | 2 |
| `projects` (Internal DRAFT: `tron-ai`, `never-lost-japan`, `sakura-todo`) | 3 | 3 |
| `team_members` | 2 | 2 |
| `technologies` | 34 | 34 |
| `faq_items` (Home) | 7 | 7 |
| `process_steps` | 6 | 6 |
| `budget_ranges` | 6 | 6 |
| `home_success_stories` | 2 | 2 |
| `testimonials` | 0 | 0 |
| `global_stats` | 0 | 0 |
| `contact_messages` | 0 | 0 |
| `email_settings` | 0 | 0 |
| `admin_users` (`rttthushan2@gmail.com`, `ADMIN`, `enabled=1`) | 1 | 1 |
| `site_settings.whatsapp_number` | `""` | `""` |

- **Note on Services (7 vs 14)**: The approved `tt-service-catalogue.js` defines 7 consolidated services; no missing services were fabricated.
- **Initial Production Backup**: Exported via `wrangler d1 export` to `TechTitans-Backups/CF-14C-2026-12-17-1715/database/prod-initial-backup.sql`.

Status: **PASS**
