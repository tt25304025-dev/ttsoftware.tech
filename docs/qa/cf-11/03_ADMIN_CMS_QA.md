# 03 — Admin CMS QA Report

## 1. Authentication & Isolation

- Local development uses `LOCAL_ADMIN_TOKEN` + `TTSESSION` (`HttpOnly`, `SameSite=Strict`).
- Staging & production use Cloudflare Access (`royal-night-4983.cloudflareaccess.com`), verifying `RS256` JWT + `admin_users` (`enabled = 1 AND role = 'ADMIN'`).

## 2. Module-by-Module Verification

| Module | Operations Tested | Status |
|---|---|---|
| Dashboard | Summary counts, recent inquiries | **PASS** |
| Services | Create, Read, Update, Draft/Publish, `services/related/:id` link/unlink, Delete | **PASS** |
| Projects & Internal Products | Create, Read, Update, Draft/Publish, `CLIENT`/`INTERNAL_PRODUCT`, Delete, FK guard (`409`) | **PASS** |
| Team | Create, Read, Update, `public_visible=0` hiding, Delete | **PASS** |
| Testimonials | Create, Read, Update, `active=0` hiding, Delete | **PASS** |
| Technologies | Create, Read, Update, Delete | **PASS** |
| Statistics (`global_stats`) | Create, Read, Update, `page_group` filtering, Delete | **PASS** |
| Hero (`hero_sections`) | Create, Read, Update, EN/JA fields, video/poster propagation, Delete | **PASS** |
| FAQ (`faq_items`) | Create, Read, Draft/Publish, page filter, Delete | **PASS** |
| Process (`process_steps`) | Create, Read, Update, EN/JA fields, Delete | **PASS** |
| Navigation (`navbar_items`) | Create, Read, Update, slot uniqueness (`409`), Delete | **PASS** |
| Budget Ranges | UI + REST (`GET/POST/PUT/DELETE /api/admin/budget-ranges`), `move-up`/`move-down`, JPY/LKR conversion | **PASS** |
| Homepage Stories | Create, Read, Update, `move-up`/`move-down` reorder, Delete | **PASS** |
| Clients | Create, Read, Update, `verified=1` propagation to `/api/company-statistics`, Delete | **PASS** |
| Social Profiles | Create, Read, URL validation (`400` on `javascript:`), Delete | **PASS** |
| Media Library | Upload PNG, reject SVG/MIME mismatch, R2 serving headers, reference guard (`409`), Delete | **PASS** |
| Footer / SEO / Settings | Update `footer_copyright` (XSS escaped), `seo_*` (`HTMLRewriter`), `business_start_date`, `jpy_lkr_rate` | **PASS** |
| Inquiries (`messages`) | Filter/search, `NEW -> READ -> REPLIED (external/mock) -> ARCHIVED -> DELETE`, XSS escaping | **PASS** |

*All synthetic records created during local and staging tests were cleaned up.*
