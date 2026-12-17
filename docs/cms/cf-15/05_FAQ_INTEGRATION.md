# 05. FAQ Integration (CF-15)

## Architecture
- **D1 Table:** `faq_items` (`page`: `'home' | 'process' | 'solutions'`, `publication_status`: `'PUBLISHED' | 'DRAFT'`, `active`: `1 | 0`, `display_order`, `question`, `question_ja`, `answer`, `answer_ja`).
- **Home SSR (`src/services/document-metadata.ts`):**
  - Queries `publicList(db, 'faq', 'home')`.
  - Renders `.accordion-item` markup into `#brxe-dmjelm` with `data-tt-cms-faq="home"`.
  - Generates matching `<script type="application/ld+json" id="tt-faq-jsonld">` (`FAQPage` schema).
  - Hides `#brxe-ibzzry` when 0 active published Home FAQs exist.
- **Home Client Hydration (`src/main/resources/static/js/cms-frontend.js`):**
  - `loadFaq('home')` fetches `/api/faq?page=home`, re-renders `#brxe-dmjelm` cleanly without duplicate listeners, supports click + keyboard (`Enter`/`Space`) toggle, and updates `#tt-faq-jsonld`.
  - Switches between English (`question`/`answer`) and Japanese (`questionJa`/`answerJa` with English fallback).
- **Process Page (`process.html`):**
  - `loadFaq('process')` populates `#tt-process-faq-list` inside `#tt-process-faq-section` (hidden when empty).
- **Solutions Page (`solutions.html`):**
  - `tt-solutions.js` renders `/api/solutions-catalogue` `faqs` (`page = 'solutions'`) into `#tt-sol-faq-list` and hides `#faq` when empty.

## Verification
Verified in `tests/browser/cms-integration.spec.ts` (desktop + mobile): create, draft exclusion, page isolation, SSR HTML + JSON-LD, click & keyboard toggle, EN/JA switching with EN fallback, reorder, unpublish, and delete.
