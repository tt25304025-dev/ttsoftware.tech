# Deployment and rollback

- Baseline production Worker d520859d-3f3d-4d36-a94b-e54b2e2ab35b and staging Worker 540c6f5a-e00f-4b7a-9695-26ef5ddfe3ce. Both databases had zero pending migrations at preflight.
- The restricted external folder backups/cf-16-final contains the verified Git bundle, source ZIP, 298-file manifest, D1 exports, Time Travel records, version records, R2 inventories and rollback notes. Both SQL exports passed an isolated SQLite integrity check. R2 inventory records keys only.
- Require the protected CI check and automatic staging deployment for the exact main SHA. Run post-deploy-smoke and verify rendered public pages, Access and synthetic Admin CRUD. Only remove records created by this test. Preserve previous audit data.
- Migrations 0005 and 0006 add optional columns for localized content, Process images and inquiry notifications. No records are replaced. The previous Worker can ignore those columns.
- Before production dispatch record a fresh export, bookmark and Worker version. Verify bindings, routes, secrets and the deployed staging SHA. Use deploy-production.yml with the approved release_ref and verified backup confirmation. Owner review remains required.
- For an urgent regression, confirm the previous compatible Worker version and bindings, use the protected rollback workflow and check the active deployment. Verify health, Access, publication state, media and localized pages. Do not restore stale SQL over new writes. Reconcile any data incident separately in isolation.

## Executed release

[Run 50297846375](https://github.com/tt25304025-dev/ttsoftware.tech/actions/runs/50297846375) validated main SHA 43728a76f5097fc991ac602278e7f99b77c58742. Staging version 87809435-7792-4533-8576-7bdecc1c9ff0 passed acceptance. The fresh production export passed isolated SQLite integrity verification, with bookmark and hashes retained externally. GitHub recorded a further pre-deploy bookmark. The deploy log and Wrangler agreed on production version 9689611a-f1a5-4859-98f7-2d80403117b8 at 100% traffic, created at 12:48:37 UTC. There were no outstanding production migrations. Rollback was unnecessary. The staging version here refers to application acceptance before the documentation-only follow-up.
