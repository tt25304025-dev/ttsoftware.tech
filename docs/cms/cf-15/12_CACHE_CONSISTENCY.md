# 12. Cache and Data Consistency (CF-15)

## Cache Layers Audited
1. **Client-Side Promise Cache (`cms-frontend.js`):** Fixed `editorialRequests[path]` so `.finally()` clears the in-flight entry instead of caching resolved promises indefinitely.
2. **Tab-Return Refresh (`cms-frontend.js`, `tt-solutions.js`):** Added `visibilitychange` refresh (debounced at 30s) so open visitor tabs update when returning to the page without background polling.
3. **Worker Isolate Cache (`src/services/cache.ts`):** `invalidatePublicCache(db)` increments `store.version` and clears `store.entries` on every Admin save/delete/reorder.
4. **HTML SSR (`src/services/document-metadata.ts`):** Always enriches Home HTML with fresh D1 FAQ + JSON-LD + WhatsApp + SEO metadata on request.
5. **Static Assets:** Immutable/long-lived caching preserved for static JS/CSS/media assets; dynamic CMS API responses reflect D1 mutations immediately on fresh requests.
