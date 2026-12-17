# 10 — Social Sharing (Open Graph & X/Twitter Cards)

## 1. Audit Findings

- `index.html`, `about.html`, `contact.html`, `process.html`: Had static `og:*` and `twitter:*` tags.
- `solutions.html`: Had `og:*` (6 tags) but **0 `twitter:*` tags**.
- `privacy-policy.html`, `cookie-policy.html`, `terms-and-conditions.html`: Had **0 `og:*` and 0 `twitter:*` tags**.

## 2. Implemented Improvements (`src/services/document-metadata.ts`)

- `documentMetadata()` now inspects `<head>` and injects any missing Open Graph (`og:type`, `og:site_name`, `og:url`, `og:title`, `og:description`, `og:image`) and Twitter Card (`twitter:card=summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image`) tags.
- Reuses the approved brand asset `https://ttsoftware.tech/wp-content/uploads/2026/03/logo2.png` as the default fallback image unless overridden via `seo_*_og_image` in Admin.
- **Zero modifications** to original frontend media files.
- **Proposed**: Create dedicated `1200x630` PNG/WebP social sharing derivatives per major page in a future owner-approved asset update.
