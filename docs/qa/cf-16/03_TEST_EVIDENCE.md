# Regression evidence

Baseline and candidate evidence is kept in the restricted CF-16 backup directory. Use isolated Wrangler state for automated CRUD.

- Frozen installation, TypeScript, dry build, asset limits, routing, environment validation, artifact checks and D1 validation passed. Six migrations applied twice to a fresh local database. The dependency audit reported no known vulnerabilities.
- Worker tests passed 32/32. Admin browser checks covered all 21 modules at desktop and narrow widths, inline FAQ cancellation and deletion, reloading the deleted edit route and checking the public HTML.
- cf16-render samples the DOM at first paint and around 50, 100, 200, 500, 1000, 2000 and 5000 ms with MutationObserver and PerformanceObserver. Delayed or failed API calls cannot overwrite the cards. cf16-ui checks keyboard navigation, contact errors, responsive geometry and modal focus. Editorial tests exercise draft isolation, translations and slow catalogue fetches.
- An early full run lost its local Worker when watched files were removed. Discard that run. See the latest browser suite and required CI results for the stable checkout.
- Populated local smoke checked eight routes in two languages in Chromium, Firefox and WebKit at 1366, 1440, 390 and 320 px against API counts. No mismatches, browser errors or document overflow reported. The Chromium geometry loop covers all 17 requested viewport pairs plus 901×760 and landscape 844×390.
- The browser tests use emulation. No real device, screen reader or field INP verification is claimed. Delivery to actual email addresses was deliberately excluded.
