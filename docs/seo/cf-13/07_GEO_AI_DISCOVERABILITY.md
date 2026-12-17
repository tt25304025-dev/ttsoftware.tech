# 07 — GEO & AI Discoverability

## 1. AI Search Systems Evaluated

Evaluated readiness for **Google AI search experiences**, **ChatGPT Search (`OAI-SearchBot`)**, **Microsoft Copilot (`Bingbot`)**, and **Perplexity (`PerplexityBot`)**.

## 2. AI Crawler Directives & `llms.txt`

- **Staging**: `robots.txt` (`Disallow: /`) and `X-Robots-Tag: noindex, nofollow` block all search and AI crawlers from indexing staging.
- **Production `robots.txt`**: `User-agent: *` with `Allow: /` permits standard search and AI search crawlers while blocking `/admin`, `/admin/`, and `/api/`. Individual bot overrides (e.g., `GPTBot`, `ClaudeBot`, `PerplexityBot`) can be added in `src/index.ts` if the owner wishes to separate training crawlers from search-retrieval crawlers (`OAI-SearchBot`).
- **`/llms.txt` (`src/index.ts`)**: Live and verified (`200 OK`, `noindex, nofollow` on staging). Clearly distinguishes **Client Projects** from **Internal Products** and lists canonical public pages.
  - *Disclaimer*: `llms.txt` is an optional, experimental discoverability aid — it is **not** an established ranking factor and does **not** guarantee AI citations or recommendations.

## 3. Organization Identity & Anti-Spam

- Consistent `Tech Titans Software` naming, `https://ttsoftware.tech/` canonical URLs, and accurate `Organization` JSON-LD across `/`, `/solutions.html`, `/about.html`, and `/contact.html`. Zero hidden text, keyword stuffing, or artificial links.
