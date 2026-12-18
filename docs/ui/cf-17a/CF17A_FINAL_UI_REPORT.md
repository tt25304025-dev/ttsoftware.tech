# CF-17A: Complete Creative UI/UX Restoration & Frontend Excellence Report

**Branch:** `feature/cf-17a-creative-ui-restoration`  
**Base Commit:** `a7ba237` (`origin/main`)  
**Scope:** Frontend-only visual restoration, motion reliability, responsive layout QA, and CMS-ready media/stat hooks (`src/main/resources/static/`). No backend business logic, D1 schema, Cloudflare config, DNS, or production deployments were modified.  
**Local Preview URL:** `http://127.0.0.1:8787/` (4-card `Years of Experience` local preview: `http://127.0.0.1:8787/?preview_years=1`)

---

## 1. Baseline, Backup & Evidence

- **External Frontend Backup:** `C:\Users\Thushan\Desktop\ttsoftware\cf17a-evidence\backup-frontend` (293 files copied from `src/main/resources/static/` prior to edits)
- **Baseline SHA-256 Manifest:** `C:\Users\Thushan\Desktop\ttsoftware\cf17a-evidence\baseline-sha256.txt`
- **Before Screenshots:** `C:\Users\Thushan\Desktop\ttsoftware\cf17a-evidence\screenshots\before\`
- **After Screenshots:** `C:\Users\Thushan\Desktop\ttsoftware\cf17a-evidence\screenshots\after\`

---

## 2. Root Causes Discovered & Implemented Fixes

### 2.1 Homepage Hero & Door-Opening Animation (`index.html`, `js/tt-home.js`)
- **Finding:** On desktop (`>= 901px`), `js/tt-home.js` moved `#tt-about-section` inside `#hero-container` for the scroll-driven parting of `#left-text-container` / `#right-text-container`, but `#tt-about-section` still had `position: relative`, pushing it below the hero viewport and leaving a large empty black gap. In addition, the initial-load door-opening reveal existed only on mobile (`js/tt-shell.js`), not on desktop.
- **Fix:**
  - Added desktop initial-load cinematic door-opening panels (`.tt-desk-hero-doors`, `.tt-desk-door--left`, `.tt-desk-door--right`, `.tt-desk-door-seam`) in `index.html` and `js/tt-home.js` that part smoothly (`0.95s power3.inOut`) to reveal the Samurai/Mask hero and typography, then hide (`display: none`).
  - Positioned `#hero-container #tt-about-section` as `position: absolute; inset: 0; z-index: 6` on `@media (min-width: 901px)` and added `.is-in-view` activation inside the `ScrollTrigger` `onUpdate` callback so `"Japanese Precision. Sri Lankan Creativity."` fades in centered over the hero as the text doors slide apart.
  - Preserved `prefers-reduced-motion` safety and original `hero.after(about)` teardown.

### 2.2 Statistics Section — 3/4 Card Grid & Local Preview (`index.html`, `about-styles.css`, `js/cms-frontend.js`)
- **Finding:** Home `#brxe-rkkamd` and About `.ab-stats-grid` rendered SSR D1 cards without matching Carbon SVG icons (`#carbon-folder-details` did not exist in `sprite.svg`), and the grid needed graceful 3-card and 4-card support without violating CF-16 first-paint stability.
- **Fix:**
  - Styled `#brxe-rkkamd` and `.ab-stats-grid` to support both 4-card (`repeat(4, minmax(0, 1fr))`) and 3-card (`[data-stat-count="3"]`) desktop rows, 2x2 on tablet (`<= 1024px`), and single-column on small mobile (`<= 520px`).
  - Added `initStatsEnhancement()` in `js/cms-frontend.js` to attach Carbon SVG icons (`checkmark-outline`, `application`, `group`, `calendar`).
  - Added opt-in `?preview_years=1` local preview for `2+ Years of Experience` (`data-stat-key="years_experience"`, `data-stat-preview="cf17b"`), keeping default first-paint SSR counts 100% deterministic for `cf16-render.spec.ts` and production.

### 2.3 Success Stories Carousel Controls (`index.html`, `js/cms-frontend.js`)
- **Finding:** `#tw-prev` and `#tw-next` buttons lacked an explicit `color`, causing Carbon `fill="currentColor"` chevrons to render black on dark circular backgrounds (nearly invisible in the Dragon Sha screenshot).
- **Fix:**
  - Styled `.tw-slider-arrow` with explicit `color: #ffffff`, dark navy circular background (`rgba(11, 18, 40, .92)`), cyan border (`rgba(56, 189, 248, .45)`), cyan/violet hover state, `focus-visible` outline, disabled state, and pill-shaped active `.tw-dot`.
  - Added keyboard `ArrowLeft`/`ArrowRight` navigation and mobile touch swipe support in `__ttInitShowcaseSlider`.

### 2.4 FAQ Section Artwork & 2-Column Layout (`index.html`, `assets/home/faq-artwork.webp`)
- **Finding:** The Home FAQ section (`#brxe-ibzzry`) had an empty left column beneath the subtitle and a plain thin-bordered box (`#brxe-ykwtlp`) on the right.
- **Fix:**
  - Generated original dark-studio architectural glass & Japanese geometric lattice artwork (`src/main/resources/static/assets/home/faq-artwork.webp`, 960x960 WebP).
  - Upgraded `#brxe-ibzzry` to a balanced 2-column grid with an eyebrow (`FREQUENTLY ASKED QUESTIONS` / `よくあるご質問`), framed artwork with `data-tt-cms-media="home-faq-artwork"`, and modern dark accordion cards with circular chevron toggles.

### 2.5 Solutions, Process, About, Contact & Footer CTA Visibility
- **Finding:**
  - GSAP `from(..., { opacity: 0 })` calls in `js/tt-solutions.js` and `js/tt-process.js` lacked `immediateRender: false`, leaving service cards, process step cards, and section headers invisible (`opacity: 0`) when scrolling or jumping.
  - `shared.js` `initReveal()` did not re-check `.tt-reveal` elements on scroll/resize/CMS-ready.
  - Home Footer CTA (`#brxe-frnire`) carried legacy Bricks `data-interaction-hidden-on-load="1"`, hiding it.
  - `service-web-development.webp` used a bright grey-wall studio photo that clashed with the dark `#060b1c` service panel.
- **Fix:**
  - Added `immediateRender: false` and `clearProps: 'transform,opacity'` to ScrollTrigger `gsap.from` calls in `js/tt-solutions.js` and `js/tt-process.js`.
  - Updated `shared.js` `initReveal()` to attach passive `scroll`, `resize`, and `tt:cmsready` listeners.
  - Removed `data-interaction-hidden-on-load="1"` from `#brxe-frnire` in `index.html`.
  - Replaced `assets/solutions/services/service-web-development.webp` with an original dark-studio multi-device showcase (1280x720 WebP, reduced from 190 KB to 54 KB) and refined `.tt-sol-service-panel__img` contrast/saturation in `tt-solutions.css`.
  - Polished founder category badges and LinkedIn pill buttons in `about-styles.css`, and enhanced form input focus rings & dark select options in `contact-styles.css`.

---

## 3. Visual Assets & Licensing

| Asset Path | Source | Dimensions / Format | Notes |
|---|---|---|---|
| `src/main/resources/static/assets/home/faq-artwork.webp` | Original AI-generated (Gemini / Nano Banana) | 960×960 WebP | Full commercial ownership by Tech Titans Software; no text/watermarks |
| `src/main/resources/static/assets/solutions/services/service-web-development.webp` | Original AI-generated (Gemini / Nano Banana) | 1280×720 WebP (54.2 KB) | Replaces grey-wall stock-style mockup; dark `#040714` studio blend |

*Note:* Image generation quota (`HTTP 429 RESOURCE_EXHAUSTED`) prevented generating additional service images during this run; the remaining 6 service images retain their existing approved `.webp` assets.

---

## 4. Verification & Test Results

- **`pnpm run check`:** PASS (`tsc --noEmit`, Wrangler dry-run build, Cloudflare limits, media/routing, secret scan, 6 D1 migrations, and **8/8 Vitest test files / 32/32 tests passed**).
- **`pnpm run test:browser`:** PASS (**26/26 Playwright tests passed** across desktop and mobile).
- **11-Viewport Responsive & Bilingual QA (`verify-cf17a.mjs`):** Tested 2560×1440, 1920×1080, 1440×900, 1366×768, 1280×720, 1024×768, 768×1024, 430×932, 390×844, 375×812, and 320×568 across Home, Solutions, Process, About, and Contact (55 viewport checks) + EN/JA desktop full-page checks — **0 horizontal overflow, 0 broken images, 0 console/page errors**.

---

## 5. Backend Integration Requirements for CF-17B

1. **4th Statistic (`years_experience`):** Add `years_experience` (value, suffix, EN/JA label, active/published flag) to D1 `company_statistics` and Admin Statistics editor; SSR in `src/services/sections.ts` will render it in `#brxe-rkkamd` and `.ab-stats-grid` automatically.
2. **FAQ Artwork Media Picker (`data-tt-cms-media="home-faq-artwork"`):** Add an Admin media setting (`home_faq_artwork_url`) in site settings / R2 media picker and rewrite the `src` of `[data-tt-cms-media="home-faq-artwork"] img` in `src/services/sections.ts`.
3. **Branded 404 Page (`src/index.ts:119`):** Replace the plain-text 404 HTML string in `src/index.ts` with a styled Tech Titans 404 template matching `tt-shell.css`.
4. **Remaining Service Dark-Studio Artwork:** Optionally upload upgraded dark-studio `.webp` images for the remaining 6 services via Admin Media / R2 during CF-17B.
