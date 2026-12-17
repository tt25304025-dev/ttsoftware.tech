# 04 — Real Business Data Inventory

## 1. Live Production vs Staging D1 Comparison

| Endpoint / Entity | Live Prod (`ttsoftware.tech`) | Staging D1 | Local MySQL Dump (CF-01) |
| --- | ---: | ---: | ---: |
| `/api/services` (Published) | **8** | 1 | 6 |
| `/api/projects` (Published) | **6** | 1 | 10 |
| `/api/team` (Public) | **2** | 0 | 3 |
| `/api/stats` | **6** | 0 | 6 |
| `/api/technologies` | **34** | 0 | 34 |
| `/api/testimonials` | **3** | 0 | 0 |
| `/api/budget-ranges` | **6** | 0 | 6 |
| `/api/faq` (Published) | **7** | 0 | 7 |
| `/api/process-steps` | **6** | 0 | 6 |
| `/api/home/success-stories` | **2** | 0 | 2 |
| `/api/settings` (Public keys) | **23** | 0 | 26 (incl. private) |
| `contact_messages` / `inquiry_replies` | **BLOCKED (Private)** | Test only | 1 |
| `admin_users` / `email_settings` / `clients` | **BLOCKED (Private)** | Test only | 1 / 1 / 0 |
| Draft / Hidden records | **BLOCKED (Private)** | 0 | N/A |

## 2. Data Quality & Media Reference Audit (Live Public API)

- **Media References**: All `50` unique `imageUrl`, `avatarUrl`, and `logoUrl` paths referenced by live `services` (`8`), `projects` (`6`), `team` (`2`), and `technologies` (`34`) were checked against `src/main/resources/static/` — **50/50 exist locally** (`0` broken references).
- **Slugs**: Note that live Spring Boot `/api/services` and `/api/projects` return `slug: null` (or omitted) on some/all records; Worker schema supports `slug` and `seo_title`/`seo_description`.
- **EN/JA Consistency**: No missing `titleJa`/`questionJa`/`roleJa` detected in the audited public endpoints.
- **PII & Drafts**: Private customer inquiries, replies, and draft records must be exported directly from production MySQL with IDs, relationships, publication states, and timestamps preserved, and never uploaded to staging.
