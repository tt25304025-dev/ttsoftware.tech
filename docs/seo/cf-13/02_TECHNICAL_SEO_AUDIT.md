# 02 — Technical SEO Audit

## 1. Public Page Inventory & Audit Summary

| Page | Status | Canonical | Title | Meta Description | H1 Count | Landmarks | Notes |
|---|---|---|---|---|---|---|---|
| `/` (`index.html`) | `200` | `https://ttsoftware.tech/` | Present (`41` chars) | Present (`185` chars) | `1` | `<main>`, `<header>` x2 | 2 `<img>` tags lack `alt`; `lang="en-GB"` in static HTML |
| `/solutions.html` | `200` | `https://ttsoftware.tech/solutions.html` | Present (`32` chars) | Present (`142` chars) | `1` | `<main>`, `<nav>` | Approved combined destination for Services & Projects |
| `/process.html` | `200` | `https://ttsoftware.tech/process.html` | Present (`37` chars) | Present (`139` chars) | `1` | Shell-mounted | 8 heading-level skips (`h3->h5`, `h2->h4`) |
| `/about.html` | `200` | `https://ttsoftware.tech/about.html` | Present (`59` chars) | Present (`173` chars) | `1` | Shell-mounted | 1 heading-level skip (`h2->h4`) |
| `/contact.html` | `200` | `https://ttsoftware.tech/contact.html` | Present (`24` chars) | Present (`153` chars) | `1` | Shell-mounted | 2 heading-level skips (`h1->h4`, `h2->h4`) |
| `/privacy-policy.html` | `200` | **Injected by Worker** | Present | Present (`92` chars) | `1` | `<main>` | Canonical + OG/Twitter + JSON-LD injected by `documentMetadata()` |
| `/cookie-policy.html` | `200` | **Injected by Worker** | Present | Present (`96` chars) | `1` | `<main>` | Canonical + OG/Twitter + JSON-LD injected by `documentMetadata()` |
| `/terms-and-conditions.html` | `200` | **Injected by Worker** | Present | Present (`86` chars) | `1` | `<main>` | Canonical + OG/Twitter + JSON-LD injected by `documentMetadata()` |

## 2. Legacy Routes & Redirects

- **Verified (`301` Permanent Redirects in `src/index.ts`)**:
  - `/services` and `/services.html` -> `/solutions.html#services` (`301`)
  - `/projects` and `/projects.html` -> `/solutions.html#work` (`301`)
- **404 Handling**: Unknown paths return `404` (verified on staging `/nonexistent-cf13-check` -> `404`, no soft-404 `200` responses).

## 3. Separation of Status

- **Implemented & Verified**: Server-side `HTMLRewriter` canonical injection for legal pages; `301` legacy redirects; `404` behavior; `X-Robots-Tag: noindex, nofollow` on staging.
- **Proposed (Owner Approval Required for Static HTML)**: Standardize `index.html` `<html lang="en">`, add missing `alt` attributes on 2 `<img>` elements in `index.html`, and normalize heading hierarchy skips in `process.html`, `about.html`, and `contact.html`.
