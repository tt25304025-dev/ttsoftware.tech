# Regression evidence

Baseline and candidate evidence is kept in the restricted CF-16 backup directory. Use isolated Wrangler state for automated CRUD.

- Frozen installation, TypeScript, dry build, asset limits, routing, environment validation, artifact checks and D1 validation passed. Six migrations applied twice to a fresh local database. The dependency audit reported no known vulnerabilities.
- Worker tests passed 32/32. Admin browser checks covered all 21 modules at desktop and narrow widths, inline FAQ cancellation and deletion, reloading the deleted edit route and checking the public HTML.
- cf16-render samples the DOM at first paint and around 50, 100, 200, 500, 1000, 2000 and 5000 ms with MutationObserver and PerformanceObserver. Delayed or failed API calls cannot overwrite the cards. cf16-ui checks keyboard navigation, contact errors, responsive geometry and modal focus. Editorial tests exercise draft isolation, translations and slow catalogue fetches.
- An early full run lost its local Worker when watched files were removed. Discard that run. See the latest browser suite and required CI results for the stable checkout.
- Populated local smoke checked eight routes in two languages in Chromium, Firefox and WebKit at 1366, 1440, 390 and 320 px against API counts. No mismatches, browser errors or document overflow reported. The Chromium geometry loop covers all 17 requested viewport pairs plus 901×760 and landscape 844×390.
- The browser tests use emulation. No real device, screen reader or field INP verification is claimed. Delivery to actual email addresses was deliberately excluded.

## Final acceptance, 18 December 2026 UTC

The clean full run passed 26/26 browser cases and 15/15 CI scenarios. PR and main CI both passed. On staging, a new synthetic FAQ was published, opened in both languages, edited, checked again, moved to Draft and confirmed absent in both languages. Inline confirmation deleted it and a D1 query returned zero matching rows. An older inactive audit fixture was left untouched. One early Process language string check returned false during rollout. Four subsequent HTML checks and three browser engines returned Japanese correctly.

### Production first paint

Chromium observations in milliseconds from navigation start. Each cell shows when the three cards first appeared in the DOM and when the paint observer reported first paint. Observer delivery can lag the browser paint event.

| Page | 1440×900 EN first visit | EN reload | 390×844 JA first visit | JA reload |
|---|---:|---:|---:|---:|
| Home | 723 / 885 | 482 / 671 | 698 / 1056 | 264 / 361 |
| About | 357 / 864 | 203 / 370 | 289 / 688 | 170 / 381 |

The response HTML contained exactly the three keys completed_projects, internal_products and team_members, with numeric values 1, 2 and 2 matching the API. The project display suffix is +. Each run recorded one nonempty mutation state. Before parsing reached the cards some early samples were empty. Every populated animation frame, first paint callback and final sample had the same three values. No fourth card, Years placeholder, foundingDate or stats API request appeared. Samples were scheduled at 50, 100, 200, 500, 1000, 2000 and 5000 ms after script initialization. Actual final samples ranged from 5144 to 5479 ms after navigation. Maximum CLS across these eight runs was 0.03125. Raw paint JSON and screenshots are retained outside Git.

### Live acceptance

- Production smoke passed all seven checks. Unauthenticated Admin redirected to Cloudflare Access. Signed-in read-only inspection covered 21 Admin destinations. No protected content was exported.
- Chromium, Firefox and WebKit compared English and Japanese routes with API counts across all eight public pages. No page errors or horizontal overflow were reported. A separate Chromium sweep covered all 19 size pairs in the UI test on each route. Mobile Terms links were actionable on six routes.
- Verified language switching and reload, keyboard FAQ activation, service expansion, localized service lists, contact options, social destinations, GSAP and ScrollTrigger presence. All three video playheads advanced. Four R2 paths returned 200, 206, 416 and 304 with the expected media types.
- All eight pages had a main landmark, one H1, no images missing alt attributes, one OG title, canonical links and parseable JSON-LD. Robots excludes Admin and API routes, sitemap returned 200, www redirected to the apex, and favicon redirected to the logo.
- Private logs include live-parity.log, accept.log, paint-*.json and live-measure.txt. These samples do not constitute an exhaustive accessibility audit, a real-device study or a test of every possible owner configuration.
