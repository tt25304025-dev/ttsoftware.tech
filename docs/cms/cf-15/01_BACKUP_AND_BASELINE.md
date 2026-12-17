# 01. Backup and Baseline (CF-15)

## Pre-Flight Baseline
- **Repository:** `https://github.com/tt25304025-dev/ttsoftware.tech`
- **Baseline `origin/main` SHA:** `ccf81eb` (`feat(cf-14d): cut over ttsoftware.tech and www.ttsoftware.tech to production Worker (#22)`)
- **Feature Branch:** `feature/cf-15-full-cms-integration`
- **Production Worker:** `ttsoftware-cf01-prod` (latest deployment version at baseline: `3a52b9c3-ba85-424c-8084-01f5741ee46f`)
- **Staging Worker:** `ttsoftware-cf01-staging` (latest deployment version at baseline: `64aa04e7-e52d-41b2-bad2-23c77239f901`)
- **Production D1:** `ttsoftware-cf01-prod-db` (`cfa90349-9266-47e8-b60b-24f8134ce7ec`)
- **Production R2:** `ttsoftware-cf01-prod-media`

## External Backup Location
`C:\Users\Thushan\Desktop\Thushan\TechTitans New\backups\cf-15-baseline\` (outside repository; never committed to Git):
- `repo-baseline.bundle` — Full Git bundle (`--all`)
- `source-origin-main.zip` — `origin/main` source archive
- `origin-main-sha.txt` — Baseline commit SHA
- `frontend-sha256-manifest.txt` — SHA-256 hashes for all static frontend assets
- `prod-d1-export.sql` — Remote Production D1 SQL export
- `prod-d1-timetravel.txt` — Production D1 Time Travel bookmark
- `prod-worker-deployments.txt` / `staging-worker-deployments.txt` — Worker deployment history
- `prod-media-inventory.txt` — Production `media_files` inventory
- `wrangler.jsonc.bak` — Worker configuration backup
- `ROLLBACK.md` — Verified Worker + D1 rollback procedure

## Baseline Production D1 Content Snapshot
- `faq_items`: 7 published Home FAQs (`id` 1–7)
- `services`: 7 published services (`id` 1–7, `solutions_visible = 1`)
- `projects`: 5 records (`Nijo Tours Japan`, `Dragon Sha POS`, `TRON AI` PUBLISHED; `Never Lost Japan`, `Sakura Todo` DRAFT)
