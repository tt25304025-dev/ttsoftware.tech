# Deployment and rollback

- Baseline production Worker d520859d-3f3d-4d36-a94b-e54b2e2ab35b and staging Worker 540c6f5a-e00f-4b7a-9695-26ef5ddfe3ce. Both databases had zero pending migrations at preflight.
- The restricted external folder backups/cf-16-final contains the verified Git bundle, source ZIP, 298-file manifest, D1 exports, Time Travel records, version records, R2 inventories and rollback notes. Both SQL exports passed an isolated SQLite integrity check. R2 inventory records keys only.
- Require the protected CI check and automatic staging deployment for the exact main SHA. Run post-deploy-smoke and verify rendered public pages, Access and synthetic Admin CRUD. Only remove records created by this test. Preserve previous audit data.
- Migrations 0005 and 0006 add optional columns for localized content, Process images and inquiry notifications. No records are replaced. The previous Worker can ignore those columns.
- Before production dispatch record a fresh export, bookmark and Worker version. Verify bindings, routes, secrets and the deployed staging SHA. Use deploy-production.yml with the approved release_ref and verified backup confirmation. Owner review remains required.
- For an urgent regression, confirm the previous compatible Worker version and bindings, use the protected rollback workflow and check the active deployment. Verify health, Access, publication state, media and localized pages. Do not restore stale SQL over new writes. Reconcile any data incident separately in isolation.
