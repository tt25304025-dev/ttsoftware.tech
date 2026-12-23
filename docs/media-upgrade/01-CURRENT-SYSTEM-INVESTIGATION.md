# Current system investigation

Baseline main f602bc5641c041e9d8052fb3e4c456d31deaff7a. Public /admin/dashboard returned a redirect. This inventory uses application source and repository configuration. Production draft contents and account policies were outside this inspection.

- Admin mounts HTML at /admin and JSON at /api/admin (src/routes/admin.ts:553). The shell uses Hono templates, nonce-bearing CSS and JavaScript, mobile rules, grouped fields, draft publishing for services, projects and FAQ, and immediate settings updates. Cloudflare Access plus an enabled ADMIN row protects hosted routes. Loopback uses a local session. Mutations require a matching Origin and have a shared body limit.
- Navigation includes Dashboard, Inquiries, CMS editors, Media Library, Footer, SEO, Settings and Email settings (src/routes/admin.ts:19). Solutions uses the Services/Projects publication and placement flags. The homepage uses separate Hero, Stories, FAQ, Technologies and Statistics editors. About uses Team and published statistics. No separate news, blog, or branding editor.
- Existing /admin/media lists at most 200 objects and accepts one file. /api/admin/uploads/image already uploads to R2. Field datalists and previews are implemented at src/routes/admin-fields.ts:47–95. They lack inline upload, search and a picker dialog.
- wrangler.cicd.jsonc binds MEDIA and DB separately per environment. src/storage/upload.ts:17 validates a small prefix and body size, writes a random object key then inserts metadata. On D1 failure it attempts R2 cleanup. src/storage/media.ts serves approved MIME types with nosniff, cache validators and range requests. migrations/0001_business_schema.sql:154 holds file metadata. No resize service or dimension tracking. Existing DELETE guard covers direct field matches but crosses stores without a recovery state (src/routes/admin.ts:487).
- Keep the site asset directory, existing media URLs, D1 table, upload route and Access middleware. Add a backwards-compatible metadata migration, authenticated media listing and edits, one picker based on the existing form controls, a normalized reference check for all media columns, and scoped background rendering. Leave old uploads readable. Use immutable media keys for replacements.
- Affected areas include src/routes/admin*, src/storage, src/services/document-metadata.ts, src/services/public-content.ts, migrations and tests. Guard against malformed uploads, accidental deletion across drafts, disabled form fallbacks, no-FAQ rendering, CSP regressions and different locales. Verify old schema data via migration fixtures. Back up D1 before deployment and preserve R2 data.
- Platform references include [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [D1 Worker API](https://developers.cloudflare.com/d1/worker-api/d1-database/) and [R2 Worker API](https://developers.cloudflare.com/r2/api/workers/workers-api-reference/).

## Admin field inventory

| Module | Route | Image fields | Current input | Upload support | Required work |
|---|---|---|---|---|---|
| Services | /admin/services | image_url | URL and recent datalist | Library separately | Reusable picker |
| Projects | /admin/projects | image_url | URL and recent datalist | Library separately | Reusable picker |
| Team | /admin/team | image_url | URL and recent datalist | Library separately | Reusable picker |
| Testimonials | /admin/testimonials | avatar_url | URL and recent datalist | Library separately | Reusable picker |
| Technologies | /admin/technologies | logo_url | URL and recent datalist | Library separately | Reusable picker |
| Statistics | /admin/stats | None | Editor fields | N/A | None |
| Hero | /admin/hero | background_image | URL and recent datalist | Library separately | Reusable picker |
| FAQ | /admin/faq | None | Editor fields | N/A | None |
| Process | /admin/process | image_url | URL and recent datalist | Library separately | Reusable picker |
| Navigation | /admin/navbar | None | Editor fields | N/A | None |
| Budget ranges | /admin/budget-ranges | None | Editor fields | N/A | None |
| Homepage stories | /admin/home-success-stories | main_image_url, logo_image_url | URL and recent datalist | Library separately | Reusable picker |
| Clients | /admin/clients | None | Editor fields | N/A | None |
| Social profiles | /admin/social-profiles | None | Editor fields | N/A | None |
| SEO | /admin/seo | Site default and page OG images | URL and recent datalist | Library separately | Reusable picker |
| Settings | /admin/settings | Shared FAQ and CTA currently static | None | None | Add one shared background and bounded layout choices |
| Media Library | /admin/media | Objects | One multipart file | Existing R2 | Grid, API filter and metadata |


## Website image inventory

Repeated assets are listed by consumption site where discoverable. This static inventory covers eight public templates and both redirected legacy templates, including their linked CSS and scripts. Runtime rows below cover references supplied by D1. Actual values can differ by environment. SVG symbols, system icons and font files are infrastructure assets. The app keeps them in source.

| Image ID | Page | Section source | Current asset | Method | CMS controlled | Classification | Action |
|---|---|---|---|---|---|---|---|
| IMG-001 | index | index.html:38 | https://ttsoftware.tech/wp-content/uploads/2026/03/logo2.png | HTML attribute | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-002 | index | index.html:76 | wp-content/uploads/2026/projects/hero-bg.webp | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-003 | index | index.html:76 | wp-content/uploads/2026/05/services/enterprise-architecture.png | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-004 | index | index.html:76 | wp-content/uploads/2026/05/services/dev-workspace-hero.png | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-005 | index | index.html:76 | wp-content/uploads/2026/05/services/cloud-ai-visual.png | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-006 | index | index.html:76 | wp-content/uploads/2026/05/about/philosophy-bg.png | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-007 | index | index.html:76 | wp-content/uploads/2025/10/mobile-development.webp | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-008 | index | index.html:76 | wp-content/uploads/2026/05/home/challenges-section-bg.webp | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-009 | index | index.html:84 | wp-content/uploads/2026/03/logo2.png | HTML attribute | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-010 | index | index.html:536 | new-hero-poster.jpg | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-011 | index | index.html:1573 | assets/icons/carbon/sprite.svg#carbon-arrow-right | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-012 | index | index.html:1577 | assets/icons/carbon/sprite.svg#carbon-chevron-left | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-013 | index | index.html:1579 | assets/icons/carbon/sprite.svg#carbon-chevron-right | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-014 | index | index.html:2279 | last-samu-alpha-ios-v2.webp | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-015 | index | index.html:2279 | last-samu-alpha-ios-v2.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-016 | index | index.html:2289 | sl-last-ios-v2.webp | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-017 | index | index.html:2289 | sl-last-ios-v2.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-018 | index | index.html:2729 | assets/home/footerbg.png | CSS URL | Shared slot planned | Background | Configure shared layer |
| IMG-019 | index | wp-content\uploads\siteground-optimizer-assets\siteground-optimizer-combined-css-15fd3114fa259f817ad87612ac90e038.css:1 | bricks.ico | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-020 | index | wp-content\uploads\siteground-optimizer-assets\siteground-optimizer-combined-css-15fd3114fa259f817ad87612ac90e038.css:1 | .brx-submenu-toggle.ico | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-021 | index | wp-content\uploads\siteground-optimizer-assets\siteground-optimizer-combined-css-15fd3114fa259f817ad87612ac90e038.css:1 | .accordion-title.ico | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-022 | index | wp-content\uploads\siteground-optimizer-assets\siteground-optimizer-combined-css-15fd3114fa259f817ad87612ac90e038.css:1 | ../../themes/bricks/assets/svg/audio/control-play.svg | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-023 | index | wp-content\uploads\siteground-optimizer-assets\siteground-optimizer-combined-css-15fd3114fa259f817ad87612ac90e038.css:1 | wp-content/themes/bricks/assets/css/../svg/audio/control-play.svg | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-024 | index | wp-content\uploads\siteground-optimizer-assets\siteground-optimizer-combined-css-15fd3114fa259f817ad87612ac90e038.css:1 | wp-content/themes/bricks/assets/css/../svg/audio/control-pause.svg | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-025 | index | wp-content\uploads\siteground-optimizer-assets\siteground-optimizer-combined-css-15fd3114fa259f817ad87612ac90e038.css:1 | wp-content/themes/bricks/assets/css/../svg/audio/control-volume-max.svg | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-026 | index | wp-content\uploads\siteground-optimizer-assets\siteground-optimizer-combined-css-15fd3114fa259f817ad87612ac90e038.css:1 | wp-content/themes/bricks/assets/css/../svg/audio/control-mute.svg | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-027 | index | wp-content\uploads\siteground-optimizer-assets\siteground-optimizer-combined-css-15fd3114fa259f817ad87612ac90e038.css:1 | .tab-title.ico | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-028 | index | tt-mobile.css:336 | new-hero-poster.jpg | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-029 | index | js\tt-shell.js:19 | item.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-030 | index | js\tt-shell.js:20 | assets/icons/carbon/sprite.svg | JS or generated markup | Static reference | Interface icon | Retain default and classify by slot |
| IMG-031 | index | js\tt-shell.js:69 | wp-content/uploads/2026/03/logo2-96.png | JS or generated markup | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-032 | index | js\tt-shell.js:176 | it.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-033 | index | js\tt-shell.js:202 | entry.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-034 | index | js\cms-frontend.js:243 | assets/icons/carbon/sprite.svg#carbon- | JS or generated markup | Static reference | Interface icon | Retain default and classify by slot |
| IMG-035 | solutions | solutions.html:15 | https://ttsoftware.tech/wp-content/uploads/2026/03/logo2.png | HTML attribute | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-036 | solutions | solutions.html:17 | wp-content/uploads/2026/03/logo2.png | HTML attribute | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-037 | solutions | solutions.html:58 | assets/solutions/backgrounds/hero-duel.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-038 | solutions | solutions.html:78 | assets/icons/carbon/sprite.svg#carbon-home | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-039 | solutions | solutions.html:100 | assets/icons/carbon/sprite.svg#carbon-arrow-right | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-040 | solutions | solutions.html:103 | assets/icons/carbon/sprite.svg#carbon-chat | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-041 | solutions | solutions.html:115 | assets/icons/carbon/sprite.svg#carbon-flash | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-042 | solutions | solutions.html:124 | assets/icons/carbon/sprite.svg#carbon-layers | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-043 | solutions | solutions.html:133 | assets/icons/carbon/sprite.svg#carbon-security | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-044 | solutions | solutions.html:142 | assets/icons/carbon/sprite.svg#carbon-analytics | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-045 | solutions | solutions.html:190 | assets/solutions/backgrounds/sigiriya-tokyo.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-046 | solutions | solutions.html:218 | assets/solutions/flags/sri-lanka.svg | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-047 | solutions | solutions.html:224 | assets/solutions/flags/japan.svg | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-048 | solutions | solutions.html:230 | assets/solutions/flags/nepal.svg | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-049 | solutions | solutions.html:236 | assets/solutions/flags/bangladesh.svg | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-050 | solutions | solutions.html:242 | assets/solutions/flags/myanmar.svg | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-051 | solutions | solutions.html:248 | assets/solutions/flags/vietnam.svg | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-052 | solutions | solutions.html:254 | assets/solutions/flags/china.svg | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-053 | solutions | solutions.html:260 | assets/solutions/flags/philippines.svg | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-054 | solutions | solutions.html:266 | assets/solutions/flags/pakistan.svg | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-055 | solutions | solutions.html:272 | assets/solutions/flags/india.svg | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-056 | solutions | solutions.html:278 | assets/solutions/flags/indonesia.svg | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-057 | solutions | solutions.html:284 | assets/solutions/flags/south-korea.svg | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-058 | solutions | solutions.html:290 | assets/solutions/flags/thailand.svg | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-059 | solutions | solutions.html:296 | assets/solutions/flags/brazil.svg | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-060 | solutions | solutions.html:302 | assets/solutions/flags/mongolia.svg | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-061 | solutions | solutions.html:308 | assets/solutions/flags/cambodia.svg | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-062 | solutions | solutions.html:314 | assets/solutions/flags/nigeria.svg | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-063 | solutions | solutions.html:320 | assets/solutions/flags/kenya.svg | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-064 | solutions | solutions.html:326 | assets/solutions/flags/ghana.svg | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-065 | solutions | solutions.html:332 | assets/icons/carbon/sprite.svg#carbon-globe | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-066 | solutions | solutions.html:343 | assets/icons/carbon/sprite.svg#carbon-translate | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-067 | solutions | solutions.html:363 | assets/icons/carbon/sprite.svg#carbon-group | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-068 | solutions | solutions.html:373 | assets/icons/carbon/sprite.svg#carbon-laptop | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-069 | solutions | solutions.html:383 | assets/icons/carbon/sprite.svg#carbon-flow-connection | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-070 | solutions | solutions.html:393 | assets/icons/carbon/sprite.svg#carbon-partnership | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-071 | solutions | solutions.html:422 | assets/solutions/backgrounds/wave-mesh.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-072 | solutions | solutions.html:453 | assets/icons/carbon/sprite.svg#carbon-close | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-073 | solutions | tt-mobile.css:336 | new-hero-poster.jpg | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-074 | solutions | js\tt-shell.js:19 | item.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-075 | solutions | js\tt-shell.js:20 | assets/icons/carbon/sprite.svg | JS or generated markup | Static reference | Interface icon | Retain default and classify by slot |
| IMG-076 | solutions | js\tt-shell.js:69 | wp-content/uploads/2026/03/logo2-96.png | JS or generated markup | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-077 | solutions | js\tt-shell.js:176 | it.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-078 | solutions | js\tt-shell.js:202 | entry.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-079 | solutions | js\tt-solutions-data.js:47 | row.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-080 | solutions | js\tt-solutions.js:17 | assets/icons/carbon/sprite.svg | JS or generated markup | Static reference | Interface icon | Retain default and classify by slot |
| IMG-081 | solutions | js\tt-solutions.js:153 | service.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-082 | solutions | js\tt-solutions.js:542 | assets/solutions/effects/sakura-petal.svg | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-083 | solutions | js\cms-frontend.js:243 | assets/icons/carbon/sprite.svg#carbon- | JS or generated markup | Static reference | Interface icon | Retain default and classify by slot |
| IMG-084 | about | about.html:15 | https://ttsoftware.tech/wp-content/uploads/2026/03/logo2.png | HTML attribute | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-085 | about | about.html:22 | wp-content/uploads/2026/03/logo2.png | HTML attribute | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-086 | about | about.html:52 | wp-content/uploads/2026/05/about/samurai-hero.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-087 | about | about.html:56 | wp-content/uploads/2026/05/about/yaka-hero.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-088 | about | about.html:85 | assets/icons/carbon/sprite.svg#carbon-arrow-right | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-089 | about | about.html:86 | assets/icons/carbon/sprite.svg#carbon-chevron-down | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-090 | about | about.html:124 | assets/icons/carbon/sprite.svg#carbon-layers | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-091 | about | about.html:131 | assets/icons/carbon/sprite.svg#carbon-checkmark-outline | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-092 | about | about.html:138 | assets/icons/carbon/sprite.svg#carbon-group | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-093 | about | about.html:145 | assets/icons/carbon/sprite.svg#carbon-globe | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-094 | about | about.html:172 | assets/icons/carbon/sprite.svg#carbon-compass | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-095 | about | about.html:183 | assets/icons/carbon/sprite.svg#carbon-view | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-096 | about | about.html:194 | assets/icons/carbon/sprite.svg#carbon-star | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-097 | about | about.html:216 | map.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-098 | about | about.html:226 | wp-content/uploads/2026/05/about/philosophy-unified-bg.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-099 | about | about.html:259 | assets/icons/carbon/sprite.svg#carbon-security | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-100 | about | about.html:284 | assets/icons/carbon/sprite.svg#carbon-email | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-101 | about | about.html:293 | assets/icons/carbon/sprite.svg#carbon-chevron-up | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-102 | about | tt-mobile.css:336 | new-hero-poster.jpg | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-103 | about | js\tt-shell.js:19 | item.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-104 | about | js\tt-shell.js:20 | assets/icons/carbon/sprite.svg | JS or generated markup | Static reference | Interface icon | Retain default and classify by slot |
| IMG-105 | about | js\tt-shell.js:69 | wp-content/uploads/2026/03/logo2-96.png | JS or generated markup | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-106 | about | js\tt-shell.js:176 | it.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-107 | about | js\tt-shell.js:202 | entry.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-108 | about | js\cms-frontend.js:243 | assets/icons/carbon/sprite.svg#carbon- | JS or generated markup | Static reference | Interface icon | Retain default and classify by slot |
| IMG-109 | process | process.html:15 | https://ttsoftware.tech/wp-content/uploads/2026/03/logo2.png | HTML attribute | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-110 | process | process.html:22 | wp-content/uploads/2026/03/logo2.png | HTML attribute | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-111 | process | process.html:49 | wp-content/uploads/2026/process/samurai-hero.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-112 | process | process.html:50 | wp-content/uploads/2026/process/yaka-hero.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-113 | process | process.html:67 | assets/icons/carbon/sprite.svg#carbon-arrow-right | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-114 | process | process.html:68 | assets/icons/carbon/sprite.svg#carbon-chevron-down | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-115 | process | process.html:76 | wp-content/uploads/2026/process/visual-city.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-116 | process | process.html:108 | wp-content/uploads/2026/process/visual-tech.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-117 | process | process.html:128 | assets/icons/carbon/sprite.svg#carbon-chat | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-118 | process | process.html:133 | assets/icons/carbon/sprite.svg#carbon-flash | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-119 | process | process.html:138 | assets/icons/carbon/sprite.svg#carbon-layers | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-120 | process | process.html:143 | assets/icons/carbon/sprite.svg#carbon-security | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-121 | process | process.html:148 | assets/icons/carbon/sprite.svg#carbon-partnership | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-122 | process | process.html:195 | assets/icons/carbon/sprite.svg#carbon-chevron-up | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-123 | process | tt-mobile.css:336 | new-hero-poster.jpg | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-124 | process | js\tt-shell.js:19 | item.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-125 | process | js\tt-shell.js:20 | assets/icons/carbon/sprite.svg | JS or generated markup | Static reference | Interface icon | Retain default and classify by slot |
| IMG-126 | process | js\tt-shell.js:69 | wp-content/uploads/2026/03/logo2-96.png | JS or generated markup | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-127 | process | js\tt-shell.js:176 | it.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-128 | process | js\tt-shell.js:202 | entry.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-129 | process | js\cms-frontend.js:243 | assets/icons/carbon/sprite.svg#carbon- | JS or generated markup | Static reference | Interface icon | Retain default and classify by slot |
| IMG-130 | contact | contact.html:15 | https://ttsoftware.tech/wp-content/uploads/2026/03/logo2.png | HTML attribute | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-131 | contact | contact.html:22 | wp-content/uploads/2026/03/logo2.png | HTML attribute | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-132 | contact | contact.html:53 | wp-content/uploads/2026/contact/samurai-hero.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-133 | contact | contact.html:57 | wp-content/uploads/2026/contact/yaka-hero.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-134 | contact | contact.html:90 | assets/icons/carbon/sprite.svg#carbon-flash | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-135 | contact | contact.html:97 | assets/icons/carbon/sprite.svg#carbon-security | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-136 | contact | contact.html:104 | assets/icons/carbon/sprite.svg#carbon-information | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-137 | contact | contact.html:111 | assets/icons/carbon/sprite.svg#carbon-globe | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-138 | contact | contact.html:146 | assets/icons/carbon/sprite.svg#carbon-user | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-139 | contact | contact.html:151 | assets/icons/carbon/sprite.svg#carbon-email | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-140 | contact | contact.html:158 | assets/icons/carbon/sprite.svg#carbon-building | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-141 | contact | contact.html:200 | assets/icons/carbon/sprite.svg#carbon-arrow-right | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-142 | contact | contact.html:218 | assets/icons/carbon/sprite.svg#carbon-phone | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-143 | contact | contact.html:224 | assets/icons/carbon/sprite.svg#carbon-chat | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-144 | contact | contact.html:264 | wp-content/uploads/2026/contact/workspace-visual.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-145 | contact | contact.html:290 | assets/icons/carbon/sprite.svg#carbon-document | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-146 | contact | contact.html:298 | assets/icons/carbon/sprite.svg#carbon-calendar | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-147 | contact | contact.html:306 | assets/icons/carbon/sprite.svg#carbon-star | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-148 | contact | contact.html:314 | assets/icons/carbon/sprite.svg#carbon-code | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-149 | contact | contact.html:329 | wp-content/uploads/2026/contact/city-cta.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-150 | contact | contact.html:357 | assets/icons/carbon/sprite.svg#carbon-chevron-up | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-151 | contact | contact.html:437 | assets/icons/carbon/sprite.svg#carbon-checkmark-outline | HTML attribute | Static reference | Interface icon | Retain default and classify by slot |
| IMG-152 | contact | tt-mobile.css:336 | new-hero-poster.jpg | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-153 | contact | js\tt-shell.js:19 | item.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-154 | contact | js\tt-shell.js:20 | assets/icons/carbon/sprite.svg | JS or generated markup | Static reference | Interface icon | Retain default and classify by slot |
| IMG-155 | contact | js\tt-shell.js:69 | wp-content/uploads/2026/03/logo2-96.png | JS or generated markup | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-156 | contact | js\tt-shell.js:176 | it.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-157 | contact | js\tt-shell.js:202 | entry.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-158 | contact | js\cms-frontend.js:243 | assets/icons/carbon/sprite.svg#carbon- | JS or generated markup | Static reference | Interface icon | Retain default and classify by slot |
| IMG-159 | privacy-policy | privacy-policy.html:9 | wp-content/uploads/2026/03/logo2.png | HTML attribute | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-160 | privacy-policy | tt-mobile.css:336 | new-hero-poster.jpg | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-161 | privacy-policy | js\tt-shell.js:19 | item.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-162 | privacy-policy | js\tt-shell.js:20 | assets/icons/carbon/sprite.svg | JS or generated markup | Static reference | Interface icon | Retain default and classify by slot |
| IMG-163 | privacy-policy | js\tt-shell.js:69 | wp-content/uploads/2026/03/logo2-96.png | JS or generated markup | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-164 | privacy-policy | js\tt-shell.js:176 | it.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-165 | privacy-policy | js\tt-shell.js:202 | entry.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-166 | privacy-policy | js\cms-frontend.js:243 | assets/icons/carbon/sprite.svg#carbon- | JS or generated markup | Static reference | Interface icon | Retain default and classify by slot |
| IMG-167 | cookie-policy | cookie-policy.html:9 | wp-content/uploads/2026/03/logo2.png | HTML attribute | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-168 | cookie-policy | tt-mobile.css:336 | new-hero-poster.jpg | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-169 | cookie-policy | js\tt-shell.js:19 | item.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-170 | cookie-policy | js\tt-shell.js:20 | assets/icons/carbon/sprite.svg | JS or generated markup | Static reference | Interface icon | Retain default and classify by slot |
| IMG-171 | cookie-policy | js\tt-shell.js:69 | wp-content/uploads/2026/03/logo2-96.png | JS or generated markup | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-172 | cookie-policy | js\tt-shell.js:176 | it.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-173 | cookie-policy | js\tt-shell.js:202 | entry.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-174 | cookie-policy | js\cms-frontend.js:243 | assets/icons/carbon/sprite.svg#carbon- | JS or generated markup | Static reference | Interface icon | Retain default and classify by slot |
| IMG-175 | terms-and-conditions | terms-and-conditions.html:9 | wp-content/uploads/2026/03/logo2.png | HTML attribute | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-176 | terms-and-conditions | tt-mobile.css:336 | new-hero-poster.jpg | CSS URL | Static reference | Background | Retain default and classify by slot |
| IMG-177 | terms-and-conditions | js\tt-shell.js:19 | item.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-178 | terms-and-conditions | js\tt-shell.js:20 | assets/icons/carbon/sprite.svg | JS or generated markup | Static reference | Interface icon | Retain default and classify by slot |
| IMG-179 | terms-and-conditions | js\tt-shell.js:69 | wp-content/uploads/2026/03/logo2-96.png | JS or generated markup | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-180 | terms-and-conditions | js\tt-shell.js:176 | it.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-181 | terms-and-conditions | js\tt-shell.js:202 | entry.ico | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-182 | terms-and-conditions | js\cms-frontend.js:243 | assets/icons/carbon/sprite.svg#carbon- | JS or generated markup | Static reference | Interface icon | Retain default and classify by slot |
| IMG-183 | projects | projects.html:14 | https://ttsoftware.tech/wp-content/uploads/2026/03/logo2.png | HTML attribute | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-184 | projects | projects.html:21 | wp-content/uploads/2026/03/logo2.png | HTML attribute | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-185 | projects | projects-content.js:12 | hero-bg.png | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-186 | projects | projects-content.js:13 | wp-content/uploads/2026/process/samurai-hero.png | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-187 | projects | projects-content.js:14 | wp-content/uploads/2026/process/yaka-hero.png | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-188 | projects | projects-content.js:46 | project-nijo.png | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-189 | projects | projects-content.js:47 | project-dragon.png | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-190 | projects | projects-content.js:90 | wp-content/uploads/2026/contact/samurai-hero.png | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-191 | projects | projects-content.js:91 | wp-content/uploads/2026/contact/yaka-hero.png | JS or generated markup | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-192 | projects | js\cms-frontend.js:243 | assets/icons/carbon/sprite.svg#carbon- | JS or generated markup | Static reference | Interface icon | Retain default and classify by slot |
| IMG-193 | services | services.html:14 | https://ttsoftware.tech/wp-content/uploads/2026/03/logo2.png | HTML attribute | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-194 | services | services.html:21 | wp-content/uploads/2026/03/logo2.png | HTML attribute | Static reference | Branding or SEO | Retain default and classify by slot |
| IMG-195 | services | services.html:76 | wp-content/uploads/2026/05/services/dev-workspace-hero.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-196 | services | services.html:100 | wp-content/uploads/2026/05/services/dashboard-mockup.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-197 | services | services.html:101 | wp-content/uploads/2026/05/services/cloud-ai-visual.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-198 | services | services.html:200 | wp-content/uploads/2026/05/services/enterprise-architecture.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-199 | services | services.html:255 | wp-content/uploads/2026/05/services/idea-to-launch.png | HTML attribute | Static reference | Content or decorative | Retain default and classify by slot |
| IMG-200 | services | js\cms-frontend.js:243 | assets/icons/carbon/sprite.svg#carbon- | JS or generated markup | Static reference | Interface icon | Retain default and classify by slot |

## Dynamic and responsive references

| Source | Images and consumer |
|---|---|
| src/services/sections.ts:9 | Lazy images for Home services, technologies, testimonials and stories, About team and Process steps. Alt text derives from the localized content. |
| src/services/sections.ts:173 | Hero media is supplied by the Hero row where the target template supports it. |
| src/services/solutions-catalogue.ts:41 | Services and projects DTOs carry image URLs into tt-solutions.js. |
| src/services/document-metadata.ts:205 | Global and per-page social image configured via SEO with a logo fallback. |
| src/index.ts and src/storage/media.ts | Favicon routes and legacy public media. Keep stable paths. |
| src/main/resources/static/index.html:2717 | FAQ and CTA share one decorative layer using footerbg.png. Keep this structure when the Worker removes the FAQ. |
| src/main/resources/static/js/tt-shell.js | Shared header/footer mark, navigation icons and generated presentation. Review branding changes separately to avoid altering login and system assets. |
| Public page HTML and CSS | Local <img>, srcset references, picture sources, CSS backgrounds, inactive placeholders and inline SVG art. Decorative effects and icons stay fixed unless explicitly scoped. |
