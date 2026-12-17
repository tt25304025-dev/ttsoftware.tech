# Frontend change manifest

Exact unified lines and before/after SHA-256 are recorded in the external evidence files frontend-changes.diff and frontend-after.json. The baseline is Git ref codex/cf-01b-baseline and the file-level external snapshot.

| Path under src/main/resources/static | Purpose and change | API or browser evidence |
| --- | --- | --- |
| solutions.html | Load the isolated catalogue adapter before the original controller. | Same two approved main sections and existing assets. |
| js/tt-solutions-data.js | Fetch one catalogue and normalize and escape data for existing templates. | Publishes no static fallback records. Invalid URL and slow/failure paths tested. |
| js/tt-solutions.js | Replace authored site data with API data, preserve markup, hydrate the original GSAP card targets once, update language in place and retain the existing modal. | Catalogue, draft filtering, relationships and original card/modal evidence. |
| i18n.js | Delegate the existing language action and respect explicit editorial and SEO values. | Persisted language and mobile switch during catalog load. |
| js/cms-frontend.js | Bind existing hero and nav nodes, consume translated team/process fields, handle empty tech/budget/stories safely and stop replaying old story copy. | Public API, Admin fixtures and browser coverage. |
| about.html | Clear baked-in founder records so hidden members cannot appear before API data. Bind the same hover handler to hydrated cards. | Team list/detail visibility and preserved tilt values. |
| index.html | Remove the unused inline story fallback records. The approved portfolio layout and controls remain. | Same existing slider markup and API data source. |

291 originals retain the same SHA-256, six changed through the authorized data paths, one file was added and none are missing. No CSS, images, videos, fonts or GSAP/ScrollTrigger parameter values changed. Static Solutions animations initialize before network hydration. The existing card animation runs once after the service elements appear.
