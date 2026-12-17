# 03 — Authoritative Data Source Inventory (Status: **PARTIAL**)

- **Previous Status**: CF-14A identified live `https://ttsoftware.tech` Spring Boot MySQL as the authoritative source; staging D1 only holds minimal test data (`1` service, `1` project).
- **Implemented Changes**:
  - Audited live production API captures (`live-prod-vs-staging-api.json` and `-extra.json`) and local legacy Spring Boot repository (`C:\Users\Thushan\Desktop\Thushan\TechTitans`).
  - Reconciled public production inventory against approved Solutions catalogue (`src/main/resources/static/js/tt-service-catalogue.js`).
- **Verification Evidence**:
  - Public production counts verified: `8` services, `6` projects, `2` team members, `6` stats, `34` technologies, `3` testimonials, `7` FAQs, `6` process steps, `2` success stories, `6` budget ranges, `23` settings.
  - `MySQL80` service detected on local Windows host; not probed without owner credentials per security rules.
- **Remaining Limitations (**BLOCKED**)**:
  - Private MySQL tables (`contact_messages`, `inquiry_replies`, `admin_users`, `email_settings`, `clients`, unpublished drafts) and server-side `/uploads/` files require an owner-provided `mysqldump --single-transaction` and `/uploads/` archive.
- **Owner Decisions**: Export production MySQL (`mysqldump --single-transaction`) and `/uploads/` directory from the live server.
- **Rollback Procedure**: Original Spring Boot server and MySQL database remain untouched and running.
