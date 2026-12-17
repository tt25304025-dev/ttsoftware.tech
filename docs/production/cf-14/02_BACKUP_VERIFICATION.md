# 02 — Backup Verification (Status: **PASS**)

- **Previous Status**: External backups existed for `cf-11-baseline`, `cf-12-baseline`, `cf-13-baseline`, and `cf-14a-20261217`.
- **Implemented Changes**:
  - Created timestamped external backup outside the main repository at `C:\Users\Thushan\Desktop\Thushan\TechTitans New\TechTitans-Backups\CF-14-2026-12-17-1625\`.
  - Populated all 9 required subdirectories: `repository/`, `legacy-application/`, `database/`, `uploads/`, `media/`, `configuration/`, `cloudflare/`, `manifests/`, `recovery/`.
  - Generated `manifests/frontend-sha256-baseline.json` (298 protected static files) and `manifests/SHA256SUMS.txt` across all backup artifacts.
- **Verification Evidence**:
  - `git bundle verify ttsoftware-repo-all.bundle` -> `is okay` (30 refs, complete history).
  - `ttsoftware-head-snapshot.zip` created via `git archive`.
  - Total backup footprint: `250` files, `437,274,640` bytes (~417 MiB).
  - Existing `backups/` folders left untouched.
- **Remaining Limitations**: Live production MySQL dump (`mysqldump --single-transaction`) and server `/uploads/` archive are not yet included (pending owner export).
- **Owner Decisions**: Place production `mysqldump` and `/uploads/` archive into `TechTitans-Backups/CF-14-2026-12-17-1625/database/` and `uploads/` before CF-14B cutover.
- **Rollback Procedure**: Restore repository from `ttsoftware-repo-all.bundle` (`git clone ttsoftware-repo-all.bundle`) or `ttsoftware-head-snapshot.zip`.
