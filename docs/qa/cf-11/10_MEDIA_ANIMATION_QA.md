# 10 — Media & Animation QA Report

## 1. Video Delivery & Playback

Verified all 4 hero & character videos (`/new.mp4`, `/new.mov`, `/sl-last.webm`, `/last-samu-alpha.webm`):
- **Staging R2 HTTP 206**: All 4 returned `206 Partial Content` for `Range: bytes=0-1023`, `Accept-Ranges: bytes`, `ETag`, `Cache-Control: public, max-age=3600`, and `X-Content-Type-Options: nosniff`.
- **Browser Playback**: `site.spec.ts` verified `.tt-hero-bg-video`, `#tt-cv-vid-l`, and `#tt-cv-vid-r` reach `readyState > 0` and seek cleanly on both desktop and mobile.

## 2. GSAP, ScrollTrigger & Reduced Motion

- `window.gsap` and `window.ScrollTrigger` verified loaded and active on `/` (desktop & mobile).
- Mobile door-opening element (`.tt-mob-hero-doors`) verified attached and hidden after initial sequence.
- `prefers-reduced-motion: reduce` verified in Chromium (`matchMedia('(prefers-reduced-motion: reduce)').matches === true`) with `0` errors.

## 3. Duplicated Large Media Assets (Preserved for CF-12)

Per Mission CF-11 rules, no approved visual assets were removed or re-encoded. The following 4 assets > 5 MiB remain in `src/main/resources/static/` (and the `.webm` files are duplicated in R2 `static/`):
- `sl-last.webm` (`17.42 MiB`) — served via R2 `static/sl-last.webm`, still in static assets
- `last-samu-alpha.webm` (`14.99 MiB`) — served via R2 `static/last-samu-alpha.webm`, still in static assets
- `sl-last-ios-v2.webp` (`6.39 MiB`) — in static assets only (>5 MiB)
- `sl-last-ios.webp` (`5.75 MiB`) — in static assets only (>5 MiB)
