# External backup verification

**C:/Users/Thushan/Desktop/Thushan/TechTitans-Backups/2026-12-16_15-03-25**

| Evidence | Result |
| --- | --- |
| Original snapshot | 1,595 files, 803,546,869 bytes. Full paths, sizes, timestamps and SHA-256 recorded in backup-manifest.json. |
| File restoration | A separate restore-rehearsal tree matched the original throughout before the isolated Spring rebuild. |
| Volatile Git metadata | .git/gk/config was changing during the first copy. A consistent recopy matched the live path and both destinations on the retry. |
| Protected input | migration-evidence/frontend-before.json records 297 original paths, sizes and SHA-256 digests. |
| Database | 40,653-byte consistent MySQL dump and SHA-256 manifest. An isolated MySQL 8.4 instance restored all 22 tables. |
| Access | The backup root has a non-inherited Windows ACL granting the current owner access. Files in original-project are read-only. This is owner-controlled preservation without storage-enforced immutability. |
| Files and secrets | Dedicated uploaded-media and configuration copies supplement the original snapshot. The snapshot includes ignored files, Git metadata and confidential material. |

The backup contains credentials, old session artefacts and an inquiry record. Its database and screenshot evidence is for owner access.
