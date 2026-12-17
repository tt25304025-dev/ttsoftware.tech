# Original system inventory

The verified project directory is C:/Users/Thushan/Desktop/Thushan/ttsoftware.tech. The original Git repository had an unborn master branch with untracked and ignored files.

| Component | Verified inventory |
| --- | --- |
| Public documents | Home, Solutions, Process, About, Contact, Privacy Policy, Cookie Policy and Terms and Conditions. Protected Services and Projects files are behind redirects. |
| Java controllers | Eight classes, 99 annotated methods, 102 method/path pairs after alias expansion, of which 26 are APIs. Spring Security separately handled POST login and logout. |
| Rendering | 21 Admin page templates and three fragments. Public HTML/CSS/JS with GSAP, ScrollTrigger, Carbon icons, WordPress-derived assets and English and Japanese dictionaries. |
| Persistence | 22 physical MySQL tables including Flyway history, 21 business tables and four Flyway migrations. Supplemental SQL patches also existed. |
| Authentication | Spring form login, BCrypt work factor 12, ADMIN role, cookie CSRF, servlet session and in-process throttling. |
| Inquiries and media | MySQL inbox, read/archive/reply states, optional JavaMail notification, encrypted SMTP credential and filesystem media storage. |
| CMS | Hero, homepage stories, services, projects, testimonials, statistics, technology, team, FAQ, process, navigation, settings, budgets and media. Solutions uses a separate client catalogue. |
| Tests and audits | Five Java test classes and 20 tests rerun. All 17 BE-01 reports were present. The private 21-file MISSION 08-QA folder was not found in the workspace. BE-01 summarises it. |

The external evidence contains spring-routes.csv with the 102 pairs and static-asset-inventory.csv with path-level hashes, sizes, delivery, eligibility, duplicates and static usage candidates. Dynamic references also depend on the protected scripts.

[BE-01 master report](../../audit/backend/be-01/00_MASTER_BACKEND_AUDIT.md) · [BE-01 evidence](../../audit/backend/be-01/16_EVIDENCE_AND_VERIFICATION.md)
