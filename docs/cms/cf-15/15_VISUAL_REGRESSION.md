# 15. Visual Regression (CF-15)

## Viewports Tested
All 8 required viewports were tested across `/`, `/about.html`, `/solutions.html`, `/process.html`, `/contact.html` (plus `/privacy-policy.html`, `/terms-and-conditions.html`, `/cookie-policy.html` at `1440x900` and `390x844`):
- `1920x1080`, `1440x900`, `1366x768`, `1024x768`, `768x1024`, `430x932`, `390x844`, `375x812`

## Results
- **Before (Production `https://ttsoftware.tech` baseline):** `46` page-viewport checks completed — `0` horizontal overflows, `0` broken visible images, `0` page errors.
- **After (Local CF-15 Worker):** `46` page-viewport checks completed — `0` horizontal overflows, `0` broken visible images, `0` page errors.
- **Preserved Visual Identity:** Homepage hero, Samurai & Sri Lankan character layers, background videos, GSAP timelines, ScrollTrigger animations, service card grid/carousel, and mobile navigation drawer remain intact.
