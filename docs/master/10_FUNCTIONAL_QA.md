# 10 — Functional QA

- **Vitest Worker & Admin Lifecycle Suite:** `11/11` tests passed across 3 files (`worker.test.ts`, `admin-lifecycle.test.ts`, `seo-security.test.ts`).
- **Playwright Browser Suite:** `12/12` tests passed (desktop + mobile) covering all 8 pages, Solutions dynamic catalogue, EN/JA switching, hero media, Admin sign-in, and API failure fallbacks.
- **Staging Post-Deploy Smoke:** `7/7` checks passed.
- **Live Staging Routes:** All 8 public pages, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, and public APIs returned `200 OK`; `/.env` and `/nonexistent-404` returned `404`.
