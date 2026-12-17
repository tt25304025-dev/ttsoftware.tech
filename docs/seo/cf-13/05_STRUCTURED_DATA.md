# 05 — Structured Data (Schema.org JSON-LD)

## 1. Audit of Existing Static JSON-LD

- **`index.html` (3 static blocks)**:
  - Block 1: `WebPage`, `ImageObject`, `BreadcrumbList`, `WebSite` — *Note*: contains a legacy WordPress `SearchAction` (`https://ttsoftware.tech/?s={search_term_string}`) and duplicates `@id: https://ttsoftware.tech/#website` with Block 2.
  - Block 2: `Organization` + `WebSite` (includes `Thushan Rathnayaka`, `foundingDate: 2015`, `Tokyo, JP` address, `contactPoint`).
  - Block 3: `FAQPage` (7 Q&As matching visible homepage FAQ).
- **`solutions.html` (1 static block)**: `Organization` + `WebPage`.

## 2. Implemented Server-Side JSON-LD (`src/services/document-metadata.ts`)

Without modifying any protected static HTML, `HTMLRewriter` now injects valid, `JSON.parse`-verified Schema.org JSON-LD before `</head>` on pages that previously lacked it:
- **`/about.html`**: `AboutPage` + `Organization` + `BreadcrumbList` (`Home` -> `About`).
- **`/contact.html`**: `ContactPage` + `Organization` (`ContactPoint` with `areaServed: ["JP", "LK"]`, `availableLanguage: ["English", "Japanese"]`) + `BreadcrumbList` (`Home` -> `Contact`).
- **`/process.html`**: `WebPage` + `BreadcrumbList` (`Home` -> `Process`).
- **`/solutions.html`**: `BreadcrumbList` (`Home` -> `Solutions`) complementing the existing `Organization` + `WebPage` block.
- **`/privacy-policy.html`, `/cookie-policy.html`, `/terms-and-conditions.html`**: `WebPage` + `BreadcrumbList`.

## 3. Compliance & Accuracy Controls

- **No Fabricated Claims**: Zero fabricated reviews, aggregate ratings, awards, certifications, customer counts, or non-existent office addresses.
- **No `LocalBusiness` Markup**: Omitted unless real physical office eligibility is confirmed by the owner.
- **Proposed (Owner Approval Required for `index.html`)**: Remove the legacy WordPress `?s={search_term_string}` `SearchAction` and deduplicate `#website` in `index.html`.
- *Disclaimer*: Valid JSON-LD does not guarantee Google rich results.
