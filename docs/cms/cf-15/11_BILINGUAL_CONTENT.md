# 11. Bilingual Content Architecture (CF-15)

## Separation of Concerns
1. **Static UI Chrome (`i18n.js`):** Handles static UI labels (`data-i18n`, `data-i18n-html`).
   - Updated `i18n.js` `apply()` to skip `[data-tt-cms-faq]` (in addition to `[data-tt-editorial]`) so static dictionaries never overwrite D1 FAQ content.
2. **Dynamic CMS Content (`cms-frontend.js`, `tt-solutions.js`, `hero-api.js`):**
   - English selected: renders `title`, `question`, `answer`, `role`, `bio`, etc.
   - Japanese selected: renders `*Ja` field when non-empty, falling back to the English CMS value when empty.
   - `tt:langchange` event triggers clean re-rendering across Home, Solutions, Process, About, and Contact without duplicating DOM nodes.
