# Rollback and recovery

The owner-restricted external snapshot can restore the original repository, public files, source, Git metadata and local configuration. Restore into a fresh sibling directory and compare every file against backup-manifest.json before switching local tooling. The restore rehearsal and baseline build proved the snapshot readable.

Restore the original MySQL dump into a fresh private MySQL 8.4 instance with utf8mb4 and isolated credentials. Compare all 22 tables against the dump and test the old backend. Restore uploads from the verified inventory. The original running source DB was not changed by CF-01.

For the Worker, preserve private D1 exports separately from code and keep media inventory and checksums with the R2 recovery process. Use D1 Time Travel for short-window restoration within plan limits. Roll back code and data independently with reconciliation before switching traffic. Any account or production rollback needs separate authorization.
