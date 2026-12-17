# 02. Admin-to-Frontend Integration Matrix (CF-15)

| # | Module | Admin Route | D1 Table | Public API | Public Page & Selector | Classification |
|---|---|---|---|---|---|---|
| 1 | Dashboard | `/admin/dashboard` | Multiple | N/A | N/A | `INTENTIONALLY_PRIVATE` |
| 2 | Inquiries | `/admin/inquiries` | `contact_messages`, `inquiry_replies` | `POST /api/contact` (write-only) | `/contact.html` (`#ct-form`) | `INTENTIONALLY_PRIVATE` |
| 3 | Services | `/admin/services` | `services` | `/api/services`, `/api/solutions-catalogue` | `/` (`#ts-grid`), `/solutions.html` | `FULLY_CONNECTED` |
| 4 | Projects | `/admin/projects` | `projects` | `/api/projects`, `/api/solutions-catalogue` | `/solutions.html` (Our Work) | `FULLY_CONNECTED` |
| 5 | Internal Products | `/admin/projects` | `projects` (`project_type='INTERNAL_PRODUCT'`) | `/api/projects`, `/api/solutions-catalogue` | `/solutions.html` (Our Work when `PUBLISHED` & `solutions_visible=1`) | `FULLY_CONNECTED` |
| 6 | Team | `/admin/team` | `team_members` | `/api/team`, `/api/team/:id` | `/about.html` (`.ab-founders-grid`) | `FULLY_CONNECTED` |
| 7 | Testimonials | `/admin/testimonials` | `testimonials` | `/api/testimonials` | `/` (`#tt-testimonials-section`, `#tt-testimonials-grid`) | `FULLY_CONNECTED` |
| 8 | Technologies | `/admin/technologies` | `technologies` | `/api/technologies` | `/` (`.tech-track`) | `FULLY_CONNECTED` |
| 9 | Statistics | `/admin/stats` | `global_stats` | `/api/stats`, `/api/company-statistics` | `/`, `/about.html`, `/solutions.html` (`[data-cms-stat]`) | `FULLY_CONNECTED` |
| 10 | Hero | `/admin/hero` | `hero_sections` | `/api/hero/:page` | `/`, `/about.html`, `/contact.html`, `/solutions.html` | `FULLY_CONNECTED` |
| 11 | FAQ | `/admin/faq` | `faq_items` | `/api/faq?page=home\|process\|solutions`, SSR `/` | `/` (`#brxe-dmjelm`), `/process.html` (`#tt-process-faq-list`), `/solutions.html` (`#tt-sol-faq-list`) | `FULLY_CONNECTED` |
| 12 | Process | `/admin/process` | `process_steps` | `/api/process-steps` | `/process.html` (`.pr-timeline-wrap`) | `FULLY_CONNECTED` |
| 13 | Navigation | `/admin/navbar` | `navbar_items` | `/api/navbar` | All pages (`header nav`, mobile drawer) | `FULLY_CONNECTED` |
| 14 | Budget Ranges | `/admin/budget-ranges` | `budget_ranges` | `/api/budget-ranges` | `/contact.html` (`#ct-budget`) | `FULLY_CONNECTED` |
| 15 | Homepage Stories | `/admin/home-success-stories` | `home_success_stories` | `/api/home/success-stories` | `/` (`.cw-track`) | `FULLY_CONNECTED` |
| 16 | Clients | `/admin/clients` | `clients` | Aggregate count only via `/api/company-statistics` | `/`, `/about.html` | `INTENTIONALLY_PRIVATE` (PII) / `FULLY_CONNECTED` (aggregate count) |
| 17 | Social Profiles | `/admin/social-profiles` | `social_profiles` | `/api/settings` | Footer & Contact social links | `FULLY_CONNECTED` |
| 18 | Media Library | `/admin/media` | `media_files` + R2 | `/uploads/cms/*` | All image/video fields | `FULLY_CONNECTED` |
| 19 | General Settings | `/admin/settings` | `site_settings` | `/api/settings` | Footer, Contact, SEO | `FULLY_CONNECTED` |
| 20 | Contact Info | `/admin/settings` | `site_settings` | `/api/settings` | `/contact.html`, Footer | `FULLY_CONNECTED` |
| 21 | WhatsApp | `/admin/settings` | `site_settings` | `/api/settings` + SSR | All `a[href*="wa.me"]`, `.ct-wa-card` | `FULLY_CONNECTED` |
| 22 | Email Settings | `/admin/email-settings` | `email_settings` | None | N/A | `INTENTIONALLY_PRIVATE` |
| 23 | SEO Settings | `/admin/seo` | `site_settings` | SSR `documentMetadata()` | `<title>`, `<meta>`, JSON-LD | `FULLY_CONNECTED` |
| 24 | Analytics Settings | `/admin/settings` | `site_settings` (`ga4_measurement_id`) | SSR `documentMetadata()` | Prod-only GA4 snippet | `FULLY_CONNECTED` |
| 25 | Header / Footer | `/admin/navbar`, `/admin/settings` | `navbar_items`, `site_settings` | `/api/navbar`, `/api/settings` | Shared shell across all pages | `FULLY_CONNECTED` |
| 26 | Legal Pages | Static HTML + SEO overrides | `site_settings` | SSR `documentMetadata()` | `/privacy-policy.html`, `/terms-and-conditions.html`, `/cookie-policy.html` | `FULLY_CONNECTED` |
