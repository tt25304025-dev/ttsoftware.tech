# Folder cleanup manifest

The authoritative move record is migration-evidence/cleanup-manifest.json in the restricted external backup. After the baseline passed, 624 original files across 27 selected paths were archived and each destination was checked against its original SHA-256.

| Archived material | Disposition |
| --- | --- |
| Java, Spring properties, Thymeleaf, Flyway and Java tests | Superseded by the local Worker. The original build was verified from the external restore. |
| Maven entry points, Docker, SQL patches and Java CI | Archived with the old runtime. No staging pipeline was activated. |
| Legacy environment files, development scripts and ignored scratch material | Moved into the private archive. The scratch area may contain historical QA artifacts and access material. |
| Local uploads and build artefacts | Original uploads retain their verified external copy. Java build artefacts moved into the private archive. |
| Populated local D1 and R2 state | Moved separately into database/wrangler-reconciled-state after the final table reconciliation. |

Windows denied removal of .mvn/wrapper/maven-wrapper.jar while another process held it. A verified copy is in the original backup. The locked file remains unused by the Worker. Protected assets and historical BE-01 reports retain their original paths.
