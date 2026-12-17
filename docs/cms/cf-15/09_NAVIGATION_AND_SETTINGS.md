# 09. Navigation, Footer, and Settings (CF-15)

## Navigation (`navbar_items`)
- `/api/navbar` populates desktop and mobile navigation items by `menu_slot`, `label`/`labelJa`, `url`, and `display_order`.

## Settings & Social Profiles (`site_settings`, `social_profiles`)
- `/api/settings` exposes public-safe settings (`site_name`, `contact_email`, `contact_phone`, `contact_address`, `footer_about_text`, `footer_copyright`, `contact_project_types`, `whatsapp_number`, `whatsapp_message`, and enabled `social_*` URLs).
- Private settings (`notification_email`, `email_settings`, credentials) remain strictly server-side.

## WhatsApp Empty-State & Fake Number Protection
- `+94771234567` is rejected by `normalizeWhatsAppNumber()` (`400` in Admin settings save, `''` in public API).
- When `whatsapp_number` is empty, `documentMetadata()` (SSR) and `cms-frontend.js` (CSR) hide all `a[href*="wa.me"]` links and `.ct-wa-card` elements.
- When a valid number is saved in Admin, WhatsApp links and `.ct-wa-card` appear immediately without redeployment.
