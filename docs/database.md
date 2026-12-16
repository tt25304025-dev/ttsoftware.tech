# Database

Flyway migrations live in `src/main/resources/db/migration`.

- `V1__initial_schema.sql` creates the application tables.
- `V2__contact_reply_indexes.sql` adds the contact email index.

`spring.flyway.baseline-on-migrate` is false. Production and development use `spring.jpa.hibernate.ddl-auto=validate`.

The schema keeps the existing content tables: admin users, budget ranges, contact messages, email settings, FAQ items, global stats, hero sections, home success stories, media files, navbar items, process steps, projects, services, site settings, team members, technologies, and testimonials.

Contact messages also store `reply_note`, `reply_delivery_status`, `replied_at`, `read_at`, and `archived_at`.

The global statistics value is stored in `stat_value`.

Production schema compatibility was not verified because the production database was not accessed.
