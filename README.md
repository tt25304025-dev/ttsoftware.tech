# Tech Titans Software

The local application runs on Cloudflare Workers with TypeScript and Hono, D1, R2 and Workers Static Assets. The existing HTML, CSS, JavaScript, GSAP, translations and media are served from the protected original asset tree.

## Local development

Use Node.js 26 and pnpm 12.23.0. The tracked Wrangler configuration is prepared for loopback use with a placeholder D1 ID. Browser previews and public Workers.dev routes are disabled.

```powershell
pnpm install --frozen-lockfile
Copy-Item .dev.vars.example .dev.vars
pnpm db:local
node scripts/seed-media.mjs
pnpm dev
```

Set a random token of at least 32 characters in the ignored `.dev.vars` to use the local Admin login. `pnpm dev` binds to loopback and excludes the legacy `.env` from Wrangler. Wrangler prints the local site URL. The Admin login is under `/admin/login`, and the basic readiness probe is `/health`.

New local databases start with an empty business schema. The protected public page fallbacks are still available. Use Admin to create test content or use a private working copy of the reconciled database to reproduce the migration with local data.

## Configuration

| Binding | Use |
| --- | --- |
| `APP_ENV` | `local` enables loopback Admin authentication and mock mail. Deployed configuration defaults to `production`. |
| `LOCAL_ADMIN_TOKEN` | High-entropy loopback Admin sign-in token in the ignored `.dev.vars`. |
| `APP_ORIGIN` | Explicit public origin for configured Access and same-origin production requests. |
| `ACCESS_TEAM`, `ACCESS_AUDIENCE` | Access issuer team and application audience. The Access email must map to an enabled ADMIN row. |
| `DB`, `MEDIA`, `ASSETS` | D1 database, R2 bucket and Workers Static Assets bindings. |
| `EMAIL_MODE`, `EMAIL_FROM`, `EMAIL_API_KEY` | Optional server-side Resend configuration. Store the API key as a Worker secret. |
| `EMAIL_NOTIFY_TO` | Optional recipient for a notification after an inquiry is persisted. Local mode mocks delivery. |

## Checks

```powershell
pnpm typecheck
pnpm build
pnpm test
pnpm exec playwright install chromium
pnpm test:browser
```

`pnpm build` only creates a Wrangler dry-run bundle. The integration and browser suites start disposable Workers and isolated D1/R2 data with synthetic credentials. No provider or Cloudflare account is needed.

## Data and recovery

The owner-restricted backup is at `C:/Users/Thushan/Desktop/Thushan/TechTitans-Backups/2026-12-16_15-03-25`. It holds the original snapshot, local MySQL dump, reconciliation SQL and manifest, local R2 data, screenshots and legacy archive. Keep the folder access restricted.

To repeat database migration, restore the logical dump into an isolated MySQL 8.4 container bound to loopback. Set `CF01_MYSQL_PORT`, `CF01_MYSQL_USER` and `CF01_MYSQL_PASSWORD` in the current shell. Run the export command with a new ACL-restricted folder outside the workspace. Apply both D1 migrations to fresh local state, import the generated SQL and run verification against its D1 SQLite file.

```powershell
node scripts/migrate-mysql.mjs export $externalEvidenceFolder
pnpm exec wrangler d1 migrations apply DB --local --persist-to $privateStateFolder
pnpm exec wrangler d1 execute DB --local --persist-to $privateStateFolder --file $businessDataSql
node scripts/migrate-mysql.mjs verify $sqliteFile $businessReconciliationJson
node scripts/seed-media.mjs $backupOriginalProject $privateStateFolder
pnpm dev --persist-to $privateStateFolder
```

The export includes confidential local records for exact reconciliation. Any future staging or production dataset requires a separately authorized capture and review of administrative credentials and test uploads.

## Layout and checkpoint

- `src/index.ts`, `src/auth`, `src/db`, `src/routes`, `src/services`, `src/storage` implement the Worker.
- `src/main/resources/static` is the approved public frontend and asset directory.
- `migrations`, `scripts`, `tests` and `docs/migration/cf-01` hold migration tooling and evidence.
- `docs/audit` and the original Spring guides under `docs` are historical references.

CF-01 is **PARTIALLY_COMPLETED**. The local Worker and data migration have passed baseline checks. Admin-to-Solutions CMS wiring is blocked by the public frontend freeze. Staging Access, R2, provider activation, live data reconciliation and real edge measurements are future work. The active configuration has not been deployed.

[CF-01 migration report](docs/migration/cf-01/00_MASTER_MIGRATION_REPORT.md) · [Known issues and blockers](docs/migration/cf-01/15_KNOWN_ISSUES_AND_BLOCKERS.md)

## CF-01B editorial integration

The Solutions page reads its Services, Work and FAQ cards from the Worker. A new database has an empty catalogue until you publish records or apply a reviewed content import. The reconciled dataset for this mission lives in the restricted CF-01B backup at `C:/Users/Thushan/Desktop/Thushan/TechTitans-Backups/2026-12-16_15-42-03_CF-01B/database/integrated-state`. Copy that state to a separate private working directory and use `pnpm dev --persist-to $privateStateFolder` for local review.

To review the original import again use `node scripts/reconcile-solutions.mjs <original-snapshot> <original-local-sqlite> <external-evidence-folder>`. It prepares SQL and an editorial mapping without changing the input database. Apply the generated data only after verifying the intended target against the source snapshot. The three local internal-product records require a separate publishing decision.

[CF-01B integration report](docs/migration/cf-01b/00_MASTER_INTEGRATION_REPORT.md)

