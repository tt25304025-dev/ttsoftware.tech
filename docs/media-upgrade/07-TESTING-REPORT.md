# Validation

Run pnpm typecheck, pnpm test, the Playwright suite, the hosted-config Wrangler dry run, node scripts/ci/validate-migrations.mjs and the required GitHub CI gate. The validation uses an isolated local D1 and R2 setup. No production content is used to exercise failure paths.

The media tests cover format and dimension rejection, unauthorized requests, same-origin enforcement, uploading, URL serving, metadata, filename/title search, archive protection, replacement, recovery, default fallback, a draft reference and localized shared background markup. The picker browser test covers file selection, preview, upload, reuse and preserving typed form values. Existing browser cases cover empty FAQ rendering, keyboard interactions and editor regression checks.

The old synthetic worker PNG had an invalid IDAT checksum. It now uses a validated fixture. Data and scripts intentionally contain no production credentials. Exact production and CI results should be read from the release run links and final verification record.

## Local verification

TypeScript, the hosted-config Wrangler dry run, and the seven-migration validator passed. The Worker suite passed 35 tests. The focused Admin and picker Playwright run passed six tests across desktop and mobile. GitHub is responsible for running the full browser matrix before merge.
