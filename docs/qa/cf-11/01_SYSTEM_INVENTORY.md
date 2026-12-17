# 01 — System Inventory

## 1. Repository & Branch State

- **Repository**: `https://github.com/tt25304025-dev/ttsoftware.tech`
- **Mission Branch**: `feature/cf-11-full-qa` (branched from `main` at `14afc1e`)
- **Staging URL**: `https://ttsoftware-cf01-staging.rttthushan2.workers.dev`
- **External Backup**: `C:\Users\Thushan\Desktop\Thushan\TechTitans New\backups\cf-11-baseline\` (`ttsoftware-main.bundle`, `ttsoftware-main-src.zip`, `frontend-sha256-baseline.json`)

## 2. Public Routes & Legacy Redirects (`src/index.ts`)

| Route | Handler / Target | Status |
|---|---|---|
| `/` | `documentMetadata` -> `/index.html` | `200` |
| `/index.html` | `documentMetadata` -> `ASSETS` + HTMLRewriter SEO/noindex | `200` |
| `/solutions.html` | `documentMetadata` -> `ASSETS` | `200` |
| `/process.html` | `documentMetadata` -> `ASSETS` | `200` |
| `/about.html` | `documentMetadata` -> `ASSETS` | `200` |
| `/contact.html` | `documentMetadata` -> `ASSETS` | `200` |
| `/privacy-policy.html` | `documentMetadata` -> `ASSETS` | `200` |
| `/cookie-policy.html` | `documentMetadata` -> `ASSETS` | `200` |
| `/terms-and-conditions.html` | `documentMetadata` -> `ASSETS` | `200` |
| `/services`, `/services.html` | `301` -> `/solutions.html#services` | `301` |
| `/projects`, `/projects.html` | `301` -> `/solutions.html#work` | `301` |
| `/health` | D1 readiness probe (`SELECT id FROM services LIMIT 1`) | `200` / `503` |
| `/robots.txt` | Environment-aware (`Disallow: /` on non-prod) | `200` |
| `/sitemap.xml` | XML sitemap (`X-Robots-Tag: noindex, nofollow` on non-prod) | `200` |
| `/llms.txt` | GEO summary (`X-Robots-Tag: noindex, nofollow` on non-prod) | `200` |

## 3. Public API Endpoints (`src/routes/public.ts` & `src/storage/media.ts`)

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/solutions-catalogue` | Published & `solutions_visible=1` services, projects, internal products, FAQs, and `service_project` relations |
| `GET` | `/api/services` | Published active services |
| `GET` | `/api/projects` | Published active projects |
| `GET` | `/api/testimonials` | Active testimonials |
| `GET` | `/api/technologies` | Active technologies |
| `GET` | `/api/stats` | Active `global_stats` (optional `?group=`/`?page=` filter) |
| `GET` | `/api/faq` | Published active `faq_items` (optional `?page=` filter) |
| `GET` | `/api/team` | Active `public_visible=1` team members |
| `GET` | `/api/team/:id` | Single `public_visible=1` team member (`404` otherwise) |
| `GET` | `/api/process-steps` | Active process steps |
| `GET` | `/api/navbar` | Active top-level navbar items |
| `GET` | `/api/hero/:page` | Active hero section or `defaultHero(page)` fallback |
| `GET` | `/api/pages/:slug` | Combined page payload (`404` if no hero row) |
| `GET` | `/api/home/success-stories` | Active homepage success stories |
| `GET` | `/api/company-statistics` | Computed metrics from `projects`, `clients`, `team_members`, `site_settings` |
| `GET` | `/api/budget-ranges` | Active budget ranges formatted in JPY & LKR |
| `GET` | `/api/settings` | Allowlisted `publicSettings` key-value map |
| `GET` | `/api/settings/:key` | Single allowlisted public setting (`404` if not allowlisted) |
| `POST` | `/api/contact` | Contact inquiry submission (Origin/Sec-Fetch-Site, honeypot, rate limit, atomic dedup, async Resend notify) |
| `GET` | `/uploads/cms/:filename` | R2 CMS media delivery with HTTP 206, ETag, `304`, `416` |
| `GET` | `/new.mp4`, `/new.mov`, `/sl-last.webm`, `/last-samu-alpha.webm` | R2 `static/` delivery with `ASSETS` fallback |

## 4. Admin Modules (`src/routes/admin.ts` & `src/routes/admin-content.ts`)

Protected by `requireAdmin` (Cloudflare Access JWT in production/staging; `TTSESSION` cookie on loopback local) and `sameOrigin`:
- `dashboard`, `messages` (list, filter, search, detail, read, archive, delete, reply/external), `services` (+ `services/related/:id`), `projects`, `team`, `testimonials`, `technologies`, `stats`, `hero`, `faq`, `process`, `navbar`, `budget-ranges` (+ `move-up`/`move-down` + `/api/admin/budget-ranges` REST), `home-success-stories` (+ `move-up`/`move-down`), `clients`, `social-profiles`, `media` (upload/delete + `/api/admin/uploads/image`), `footer`, `seo`, `settings`, `email-settings` (+ `/api/admin/email-settings`).

## 5. Database Tables (`migrations/0001`–`0003`)

25 application tables (`admin_users`, `budget_ranges`, `clients`, `contact_messages`, `email_settings`, `faq_items`, `faq_service`, `global_stats`, `hero_sections`, `home_success_stories`, `media_files`, `navbar_items`, `process_steps`, `projects`, `service_project`, `services`, `site_settings`, `social_profiles`, `team_members`, `technologies`, `testimonials`, `worker_rate_limits`, `worker_admin_sessions`, `inquiry_replies`, plus `d1_migrations`).

## 6. Media & Static Assets

- **Static Directory (`src/main/resources/static`)**: `298` files (`161.39 MiB` total).
- **Large (>5 MiB) Static Assets**: `sl-last.webm` (`17.42 MiB`), `last-samu-alpha.webm` (`14.99 MiB`), `sl-last-ios-v2.webp` (`6.39 MiB`), `sl-last-ios.webp` (`5.75 MiB`).
- **R2 Bucket (`ttsoftware-cf01-staging-media`)**: `4` objects (`38.1 MB` total): `static/new.mp4`, `static/new.mov`, `static/sl-last.webm`, `static/last-samu-alpha.webm`.

## 7. Automated Test Suites

- `tests/worker.test.ts` (6 tests)
- `tests/admin-lifecycle.test.ts` (3 tests)
- `tests/seo-security.test.ts` (2 tests)
- `tests/qa-comprehensive.test.ts` (4 tests — added in CF-11)
- `tests/email-faults.test.ts` (3 tests — added in CF-11)
- `tests/fault-injection.test.ts` (3 tests — added in CF-11)
- `tests/browser/editorial.spec.ts` (2 specs x desktop/mobile = 4 runs)
- `tests/browser/site.spec.ts` (4 specs x desktop/mobile = 8 runs)
