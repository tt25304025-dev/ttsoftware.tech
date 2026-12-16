# Final project structure

The Worker starts at src/index.ts with auth, db, routes, services and storage modules under src. The unchanged public tree remains under src/main/resources/static and serves original URLs.

The migrations directory contains the D1 schema and Worker runtime tables. Scripts cover loopback development, isolated checks, media seeding, data migration and frontend evidence. Vitest and Playwright live under tests. Repository root configuration covers pnpm, TypeScript and Wrangler. The docs/audit tree retains historical evidence; docs/migration/cf-01 records the migration and owner checkpoint. Populated snapshots and confidential configuration live in the external backup.
