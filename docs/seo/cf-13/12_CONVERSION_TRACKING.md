# 12 — Business Conversion Tracking

## 1. Recommended GA4 Event Taxonomy (PII-Free)

| Event Name | Trigger Condition | Allowed Parameters (No PII) | Status |
|---|---|---|---|
| `page_view` | Automatic on production page load | `page_location`, `page_title` | **Implemented (Prod-gated)** |
| `generate_lead` | **Only after** `POST /api/contact` returns `200` with `success: true` and a new record (not duplicate/honeypot) | `project_type` (category only), `language` (`en` \| `ja`) | **Proposed (Frontend JS)** |
| `contact_form_start` | First focus/input on `/contact.html` form (once per session) | `language` | **Proposed (Frontend JS)** |
| `service_view` | Service detail modal/card opened on `/solutions.html` | `service_slug` | **Proposed (Frontend JS)** |
| `project_view` | Project case study opened on `/solutions.html` | `project_slug` | **Proposed (Frontend JS)** |
| `consultation_click` | Click on consultation/WhatsApp CTA | `cta_location` | **Proposed (Frontend JS)** |
| `language_change` | `tt:langchange` custom event from `i18n.js` | `language` (`en` \| `ja`) | **Proposed (Frontend JS)** |

## 2. Privacy & Accuracy Rules

- **Never transmit**: `name`, `email`, `phone`, `message`, `customBudget`, Admin credentials, or session tokens.
- **Duplicate/Failed Submission Protection**: Only fire `generate_lead` on a verified `200` new-submission response; never on `400`/`429`/`500` or duplicate-submission responses.
