# 14 — Visual Regression Report

## 1. Protected Frontend SHA-256 Integrity

- Compared all `298` files in `src/main/resources/static/` against `backups/cf-12-baseline/frontend-sha256-baseline.json`.
- **Result**: **`298 / 298` files byte-for-byte identical** (`Changed: []`).

## 2. Visual & Animation Equivalence

- Captured before/after screenshots for `/`, `/solutions.html`, `/process.html`, `/about.html`, and `/contact.html` at desktop (`1440x950`) and mobile (`390x844`).
- `pnpm run test:browser` (`12/12` Playwright tests) verified GSAP, ScrollTrigger, hero video seeking, character videos, mobile door reveal, and bilingual switching with zero regressions.
