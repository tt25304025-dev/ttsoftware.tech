# 14 — Backup and Recovery

- **External Backup Location**: `TechTitans-Backups/CF-14C-2026-12-17-1715/`
  - `recovery/ttsoftware.tech.bundle`: Full git bundle (`--all`)
  - `database/prod-initial-backup.sql`: Exported initial remote `ttsoftware-cf01-prod-db` SQL dump
  - `manifests/backup-sha256.txt`: 584-entry SHA-256 integrity manifest
  - `manifests/frontend-before-sha256.json`: 298-file protected frontend SHA-256 baseline
- **Recovery Workflows**:
  - **Worker / Release Rollback**: `.github/workflows/rollback.yml` (`scripts/ci/rollback.mjs`) or `wrangler rollback`.
  - **D1 Recovery**: D1 Time Travel (`wrangler d1 time-travel restore`) or re-import `prod-initial-backup.sql`.
  - **Legacy Production Safety**: Existing `ttsoftware.tech` DNS, Cloudflare Tunnels, and legacy MySQL remain untouched.

Status: **PASS**
