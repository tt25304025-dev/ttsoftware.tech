# 06 — Dynamic WhatsApp Management

- **Fake Number Removal**: Removed `+94771234567` from `scripts/seed-prod-data.json` (`whatsapp_number: ""`) and added defensive stripping in `scripts/seed-prod.mjs` and `settingValue()` (`src/services/public-content.ts`).
- **Validation & Normalization**: Added `normalizeWhatsAppNumber()` in `src/services/public-content.ts` and enforced in `POST /admin/settings/save` (`src/routes/admin.ts`). Rejects `+94771234567` and invalid strings with HTTP `400`; normalizes valid numbers to E.164 (`+<digits>`).
- **Frontend Protection**: Zero protected static files were modified. Server-side `HTMLRewriter` in `src/services/document-metadata.ts` removes `href` and hides `a[href*="wa.me"]` and `.ct-wa-card` when `whatsapp_number` is empty, and dynamically injects `https://wa.me/<digits>?text=...` when saved via Admin (with cache invalidation via `invalidatePublicCache`).
- **Test Evidence**: `tests/qa-comprehensive.test.ts` ("Dynamic WhatsApp management: empty, invalid, valid, and removed states without redeploy") and `tests/prod-seed.test.ts` **PASS**.

Status: **PASS**
