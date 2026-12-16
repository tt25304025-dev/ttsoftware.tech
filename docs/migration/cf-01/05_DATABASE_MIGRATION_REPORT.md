# Database migration and reconciliation

A consistent local MySQL dump was restored to a separate MySQL 8.4 instance before conversion. The source project database received no writes. Flyway metadata remains in the recovery dump.

| Table | Rows | Table | Rows |
| --- | ---: | --- | ---: |
| admin_users | 1 | budget_ranges | 6 |
| clients | 0 | contact_messages | 1 |
| email_settings | 1 | faq_items | 7 |
| faq_service | 0 | global_stats | 6 |
| hero_sections | 0 | home_success_stories | 2 |
| media_files | 0 | navbar_items | 6 |
| process_steps | 6 | projects | 10 |
| service_project | 0 | services | 6 |
| site_settings | 26 | social_profiles | 5 |
| team_members | 3 | technologies | 34 |
| testimonials | 0 | **Total** | **120** |

SQLite INTEGER PRIMARY KEY AUTOINCREMENT preserves record IDs and next IDs. BIT maps to checked 0/1. Timestamps and JSON remain text. Original foreign keys, uniqueness and secondary indexes were carried over. Prepared statements bind runtime values. SQLite NOCASE was used for selected fields. MySQL utf8mb4_0900_ai_ci has broader case and accent equivalence and needs review on a real production dataset.

scripts/migrate-mysql.mjs reads a loopback restore in a consistent, read-only transaction. It rejects unexpected tables, column drift, integers outside Worker precision and too-large statements. Local reconciliation compared all rows and cell values, checked sequences and ran SQLite integrity and foreign-key checks. Japanese field handling was separately tested with synthetic content. Historical password hashes and encrypted SMTP material were preserved for recovery and exact local reconciliation. Remote data transfer and production credential redaction await owner approval.
