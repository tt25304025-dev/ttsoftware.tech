# 18 — Owner Actions Required

## 1. Decisions & Approvals Needed Before / During CF-14

1. **GA4 Measurement ID**: Provide the owner-approved GA4 Measurement ID (`G-XXXXXXXXXX`) and enter it in `/admin/settings` (`ga4_measurement_id`) on production after CF-14 launch (remains inactive on staging).
2. **Optional Frontend HTML/Accessibility Approvals** (deferred per Phase 02):
   - Approve adding `alt` attributes to 2 `<img>` tags in `index.html`, deduplicating `og:title` in `index.html`, and removing the legacy WordPress `?s={search_term_string}` `SearchAction` in `index.html`.
   - Approve normalizing skipped heading levels in `process.html`, `about.html`, and `contact.html`.
   - Approve future `/ja/` language-specific URLs for crawlable Japanese SEO.
   - Approve GA4 conversion event hooks (`generate_lead`, `contact_form_start`, `service_view`, `project_view`, `consultation_click`, `language_change`) in frontend JS and Cookie Consent Mode v2 if targeting EU/UK/JP consent rules.
3. **External Profiles & Search Engines (Post-CF-14 Only)**:
   - Update `social_*` URLs in `/admin/footer` and align LinkedIn, GitHub, Facebook, Instagram, and TikTok profiles.
   - Submit `https://ttsoftware.tech/sitemap.xml` to Google Search Console and Bing Webmaster Tools **only after CF-14 production deployment**.
