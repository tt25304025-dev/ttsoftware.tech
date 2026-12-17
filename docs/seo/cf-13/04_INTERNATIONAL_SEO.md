# 04 — International SEO (EN / JA / LK)

## 1. Current Architecture Audit

- **Languages Supported**: English (`en`) and Japanese (`ja`) via client-side `i18n.js` (`window.TT_I18N.setLang('ja' | 'en')`, persisted in `localStorage['tt-lang']`) and bilingual D1 API fields (`title_ja`, `description_ja`, `question_ja`, `answer_ja`, `role_ja`, `bio_ja`).
- **Crawlability Finding**: Because English and Japanese share identical URLs (`/`, `/solutions.html`, etc.) and switch solely via `localStorage` + client-side DOM replacement, **search engines only crawl and index the default English HTML**. Japanese content is **not independently crawlable or indexable** under the current URL structure.
- **`hreflang` Compliance**: Per Google Search Central & CF-13 rules, `hreflang` **is NOT emitted** for identical URLs serving language variants via `localStorage` (doing so would create broken self-referencing/non-reciprocal `hreflang` signals).

## 2. Implementation Proposal (For Future Owner-Approved Milestone)

To make Japanese (`ja`) independently crawlable and indexable for Japanese customers without altering approved visual design:
1. **Language-Specific URLs**: Introduce `/ja/` prefix routes (e.g., `/ja/`, `/ja/solutions.html`, `/ja/process.html`, `/ja/about.html`, `/ja/contact.html`) served by the Worker.
2. **Server-Side Rendering via `HTMLRewriter`**:
   - Set `<html lang="ja">`, Japanese `<title>`, Japanese `<meta name="description">`, and inject Japanese `seo_*_ja` metadata (already added to `publicSettings` in CF-13).
   - Hydrate `i18n.js` initial language from URL path (`/ja/...`) before `localStorage`.
3. **Reciprocal `hreflang` & `x-default`**:
   - Emit `<link rel="alternate" hreflang="en" href="https://ttsoftware.tech/..." />`
   - Emit `<link rel="alternate" hreflang="ja" href="https://ttsoftware.tech/ja/..." />`
   - Emit `<link rel="alternate" hreflang="x-default" href="https://ttsoftware.tech/..." />`
   - Mirror `<xhtml:link rel="alternate">` in `/sitemap.xml`.
4. **Sinhala (`si`)**: Not introduced per owner instruction.

## 3. Separation of Status

- **Implemented**: Bilingual `seo_*_ja` Admin/D1 settings keys (`src/services/public-content.ts`).
- **Proposed (Owner Approval Required)**: `/ja/` URL routing, server-rendered Japanese HTML, and reciprocal `hreflang` tags.
