# 02 — Public Website QA Report

## 1. Routes & Redirects Verified

All 9 public HTML routes (`/`, `/index.html`, `/solutions.html`, `/process.html`, `/about.html`, `/contact.html`, `/privacy-policy.html`, `/cookie-policy.html`, `/terms-and-conditions.html`) and all 4 legacy redirects (`/services`, `/services.html` -> `301 /solutions.html#services`; `/projects`, `/projects.html` -> `301 /solutions.html#work`) were verified on both local Workers runtime and live staging.

## 2. Functional & UI Checks

| Area | Status | Notes |
|---|---|---|
| Header, footer & mobile navigation | **PASS** | Desktop header, mobile drawer/door-nav, `.tt-bottom-nav`, and `#tt-shared-footer` verified across all 8 pages |
| Solutions services & work cards/modals | **PASS** | `/api/solutions-catalogue` drives services, client projects, internal products, and modal details; slow/503 API states hide stale/static fallback cards |
| Process timeline | **PASS** | 6 timeline slots hydrate from `/api/process-steps`; fixed `BUG-CF11-001` race between `loadProcessSteps()` and `TT_I18N.apply()` |
| Team profiles (`about.html`) | **PASS** | Empty state when no visible members; EN/JA role & bio; hidden (`public_visible=0`) excluded |
| FAQs & Accordions | **PASS** | Solutions, Home, and Process accordions toggle cleanly; draft FAQs excluded |
| Contact form (`contact.html`) | **PASS** | Validation, budget ranges (`JPY`/`LKR`), honeypot, duplicate guard, and API error recovery |
| EN/JA language switching & persistence | **PASS** | Switches live without secondary page reload; `tt-lang` persists across page navigation and back/forward |
| Console errors & missing assets | **PASS** | `0` console errors, `0` uncaught `pageerror`s, `0` failed same-origin document/script/stylesheet requests |
