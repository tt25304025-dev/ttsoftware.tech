# 02 — Complete External Backup & Restore Verification

## 1. Backup Location

- **Directory**: `c:\Users\Thushan\Desktop\Thushan\TechTitans New\backups\cf-14a-20261217\` (outside the main repository directory; never committed to GitHub).
- **Integrity Manifest**: `SHA256SUMS.txt` generated for all 11 backup artifacts.

## 2. Backup Inventory

| Artifact | Scope | Status |
| --- | --- | --- |
| `ttsoftware-repo-all.bundle` | Full Git repository (`--all`, 29 refs, 150,025,210 bytes) | **PASS** (`git bundle verify` okay) |
| `ttsoftware-head-snapshot.zip` | Clean `HEAD` snapshot (Spring Boot + Hono + 298 static assets + CI/CD) | **PASS** |
| `staging-d1-export.sql` | Remote `ttsoftware-cf01-staging-db` export (16,771 bytes) | **PASS** |
| `cf-r2-staging-objects.json` | Staging R2 (`ttsoftware-cf01-staging-media`) object inventory (4 videos) | **PASS** |
| `cf-zones-inventory.json` | Account zones inventory (6 zones) | **PASS** |
| `cf-tunnels-inventory.json` | Cloudflare Tunnels inventory (`nijotours` healthy, `ttsoftware` down) | **PASS** |
| `cf-workers-inventory.json` | Workers scripts (`neverlost-japan`, `ttsoftware-cf01-staging`) | **PASS** |
| `cf-d1-inventory.json` | D1 databases (`ttsoftware-cf01-staging-db`) | **PASS** |
| `cf-r2-buckets-inventory.json` | R2 buckets (`ttsoftware-cf01-staging-media`) | **PASS** |
| `cf-access-apps-inventory.json` | Access apps API response (0 returned for OAuth token) | **PARTIAL** |
| `cf-dns-ttsoftware.tech.json` | Zone DNS API (`403` — Wrangler OAuth lacks `dns:read`) | **BLOCKED** (mitigated via DoH audit) |
| `live-prod-vs-staging-api*.json` | Read-only snapshot of live `https://ttsoftware.tech` public APIs | **PASS** |

## 3. Unavailable / Owner-Required Backups

- **Original Production MySQL Dump & Server `/uploads/`**: `BLOCKED` — No SSH or production MySQL credentials in this workspace.
- **Production Server OS/Nginx/Systemd Config**: `BLOCKED` — No SSH access to origin server.

## 4. Restore Verification

- **Git Bundle**: `git bundle verify ttsoftware-repo-all.bundle` succeeded (`29` refs, complete history).
- **D1 Export**: Loaded `staging-d1-export.sql` into an isolated SQLite in-memory database: **25 tables restored, `PRAGMA integrity_check = ok`, `PRAGMA foreign_key_check = 0` violations**.
