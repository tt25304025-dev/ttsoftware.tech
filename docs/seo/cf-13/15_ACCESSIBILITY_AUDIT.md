# 15 — Accessibility Audit (WCAG 2.2 AA Oriented)

## 1. Automated & Static Audit Findings

| Area | Status / Findings |
|---|---|
| **Language Attributes** | All 8 pages have `<html lang=...>` (`index.html` uses `en-GB`; others `en`; `i18n.js` updates `lang="ja"` dynamically). |
| **Form Labels (`contact.html`)** | All `7` form controls have `id` or `aria-label` (`0` unlabeled inputs). |
| **Reduced Motion (`prefers-reduced-motion`)** | **Implemented & Verified** across 9 CSS files (`shared-styles.css`, `about-styles.css`, `contact-styles.css`, `process-styles.css`, `solutions-styles.css`, `tt-icons.css`, `tt-mobile.css`, `tt-solutions.css`) and 6 JS files (`hero-api.js`, `shared.js`, `tt-boot.js`, `tt-process.js`, `tt-shell.js`, `tt-solutions.js`). |
| **Heading Hierarchy** | `index.html`, `solutions.html`, and legal pages have **0** skipped levels. Skipped levels found in: `process.html` (`8`: `h3->h5` x7, `h2->h4` x1), `about.html` (`1`: `h2->h4`), `contact.html` (`2`: `h1->h4`, `h2->h4`). |
| **Image `alt` Attributes** | `index.html` has **2** `<img>` tags missing the `alt` attribute. Decorative background images use `alt=""`. |
| **Landmark Regions** | `index.html`, `solutions.html`, and legal pages include `<main>` in static HTML; `process.html`, `about.html`, `contact.html` mount shell landmarks via `tt-shell.js`. |

## 2. Disclaimer & Proposed Fixes (Owner Approval Required)

- Automated and static checks **cannot** establish full WCAG 2.2 AA conformance on their own; manual keyboard-only and screen-reader (NVDA/VoiceOver) testing is recommended.
- **Proposed Frontend Fixes (Deferred per Phase 02)**:
  1. Add `alt` attributes to the 2 `<img>` tags in `index.html`.
  2. Normalize skipped heading levels (`h3->h5`, `h2->h4`, `h1->h4`) in `process.html`, `about.html`, and `contact.html` while preserving visual CSS classes.
