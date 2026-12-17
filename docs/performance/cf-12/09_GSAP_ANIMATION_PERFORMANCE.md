# 09 — GSAP & Animation Performance

## 1. Preserved Animations

- `window.gsap` and `window.ScrollTrigger` verified active on `/` (desktop & mobile) via `tests/browser/site.spec.ts`.
- Hero video (`.tt-hero-bg-video`), Samurai/Sri Lankan character videos (`#tt-cv-vid-l`, `#tt-cv-vid-r`), and mobile door-opening sequence (`.tt-mob-hero-doors`) preserved without timing or choreography changes.

## 2. Video & ScrollTrigger Behavior

- Hero video reaches `readyState = 4` (`HAVE_ENOUGH_DATA`) on unthrottled desktop and mobile, and `readyState = 3` under throttled 4G/3G.
- Character videos reach `readyState > 0` on scroll into `#text-reveal-container` in `site.spec.ts`.
- JS heap stays bounded at `2–5 MB` across all pages.
