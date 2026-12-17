# 09 — Visual Regression Report

## 1. Frontend Protection & SHA-256 Verification

- **Baseline Manifest**: `298` files in `src/main/resources/static/` hashed before any edits (`backups/cf-11-baseline/frontend-sha256-baseline.json`).
- **Modified Static Files**: `1` file (`src/main/resources/static/js/cms-frontend.js`, lines 1048–1050 only) to resolve `BUG-CF11-001` (intermittent `TT_I18N.apply()` race on `process.html`).
- **Unmodified Static Files**: `297 / 298` files remain byte-for-byte identical (all HTML, CSS, videos, images, fonts, icons, GSAP/ScrollTrigger scripts, and i18n dictionaries).

## 2. Before / After Screenshot Verification

Captured screenshots before and after the `cms-frontend.js` fix at `375px` (mobile) and `1440px` (desktop) for `/`, `/solutions.html`, `/process.html`, `/about.html`, and `/contact.html`.
No layout, color, typography, or animation changes were introduced.
