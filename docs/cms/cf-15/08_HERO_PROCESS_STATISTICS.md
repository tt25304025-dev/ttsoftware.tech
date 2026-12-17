# 08. Hero, Process, Technologies, and Statistics (CF-15)

## Hero (`hero_sections`)
- `hero-api.js` and `cms-frontend.js` `loadHomeHero()` fetch `/api/hero/:page` and apply heading, highlight, subtitle, EN/JA copy, CTAs, and media without breaking `.hero-line` GSAP spans, Samurai/Sri Lankan character layers, or background videos.

## Homepage Stories (`home_success_stories`)
- `/api/home/success-stories` feeds `.cw-track` slides with images, descriptions, labels, links, and `display_order`.

## Process (`process_steps`)
- `cms-frontend.js` `loadProcessSteps()` renders `.pr-timeline-wrap` dynamically from `/api/process-steps` (supporting arbitrary step counts) and invokes `window.__ttRefreshProcessTimeline()` in `tt-process.js` to re-sync ScrollTrigger.

## Technologies (`technologies`)
- `/api/technologies` renders `.tech-track` logos/names while preserving continuous marquee animation.

## Statistics (`global_stats`)
- `/api/stats` and `/api/company-statistics` drive `[data-cms-stat]` counters. Hardcoded fallback `'2+'` for `years_of_service` was removed (`null` when not visible/set) so fabricated numbers are never displayed.
