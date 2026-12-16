# Admin-to-frontend mapping

These statuses describe the implemented data paths, subject to the verification evidence and limitations in this report suite.

| Admin module | Public target | Status | Coverage and boundary |
| --- | --- | --- | --- |
| Hero | Homepage headline, subtitle, poster and background video | PARTIALLY_CONNECTED | Existing text and same-origin media elements. The homepage CTA has a hidden empty host, with no active approved anchors to edit. |
| Services | Solutions Our Services | FULLY_CONNECTED | Published cards, order, categories, bilingual copy, media and related projects. The Home service shelf is still separately managed. |
| Projects | Solutions Our Work | FULLY_CONNECTED | Published and included records drive the cards, modal and existing external link. |
| Internal products | Solutions Our Work | PARTIALLY_CONNECTED | Classification works for synthetic published records. The three local business records remain draft. |
| Team | About leadership cards | FULLY_CONNECTED | Visibility and EN/JA role and bio. About no longer emits hardcoded team members while API data is loading. |
| Company statistics | Existing keyed statistic slots | PARTIALLY_CONNECTED | Existing calculated and keyed metrics retain their rules. No new statistics cards were introduced. |
| Testimonials | No approved standalone testimonial section found | NOT_APPLICABLE | Public testimonial API remains. Homepage story quotes belong to the story records. |
| Technologies | Existing Home marquees | FULLY_CONNECTED | Existing data binding now clears empty lanes instead of keeping stale icons. |
| Success stories | Home portfolio slider | PARTIALLY_CONNECTED | Published ordering and content use the existing slider. Arbitrary story translation fields and new slider behaviors are outside the current model. |
| Process | Six existing timeline slots | PARTIALLY_CONNECTED | Ordered values and available Japanese fields fill existing slots. Adding or removing timeline structures was outside the animation authorization. |
| FAQ | Existing Home, Solutions and Process accordions | PARTIALLY_CONNECTED | Solutions is fully data-driven, with bilingual rendering. Other page accordions retain some approved translation fallback behavior. |
| Budget ranges | Contact budget select | FULLY_CONNECTED | Existing options, approved Japanese labels, update and empty-state behavior. |
| Website settings | Existing shared components and Contact | PARTIALLY_CONNECTED | Explicit public fields such as contact information and verified statistics configuration. Branding and internal settings remain outside dynamic control. |
| Navigation | Existing five slots across desktop, mobile and footer | PARTIALLY_CONNECTED | Explicit slot assignments edit the existing label and destination. Unassigned, inactive or deleted customizations revert to the approved static navigation slots. New slots and reordered navigation were outside visual scope. |
| Footer settings | Existing copy and social destinations | PARTIALLY_CONNECTED | Existing backed fields work. Retired newsletter fields and unsupported structure slots stay out. |
| SEO | Existing title, description, keywords and social metadata | PARTIALLY_CONNECTED | Request-time values for existing tags. Canonical, schema markup and per-language SEO are separate workflows. |
| Media library | Existing content image and video fields | PARTIALLY_CONNECTED | Existing media URLs can be assigned. Same-origin hero media is checked before replacement. Asset availability and media library references outside modeled fields need individual review. |
| Translations | Existing English/Japanese switcher and editable fields | PARTIALLY_CONNECTED | Solutions EN/JA plus authorized hero, team and process fields. Other datasets still lack complete bilingual models. |

Authentication, settings credentials, mail and the inquiry inbox are NOT_APPLICABLE to public rendering. Clients and social-profile tables do not create new public sections.
