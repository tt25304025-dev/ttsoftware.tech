# 02 — Backend Architecture

- **Runtime:** Cloudflare Workers + Hono (`src/index.ts`) + TypeScript (`tsc --noEmit`).
- **Database:** Cloudflare D1 (`src/db/repository.ts`) with prepared SQL statements and atomic batching.
- **Media:** R2-compatible byte-range delivery (`src/storage/media.ts`) with `ASSETS` fallback when `MEDIA` is unbound.
- **Email:** Provider abstraction (`src/services/email.ts`) supporting local `mock`, `disabled`, and optional `resend` with idempotency keys.
- **SEO & Metadata:** `HTMLRewriter` metadata injection (`src/services/document-metadata.ts`), dynamic `/robots.txt`, `/sitemap.xml`, and `/llms.txt`.
