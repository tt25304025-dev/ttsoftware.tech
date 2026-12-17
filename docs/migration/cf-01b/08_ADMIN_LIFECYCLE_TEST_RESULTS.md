# Admin lifecycle test results

The CF-01 Vitest scenarios cover Worker startup, database schema, public APIs, session and CSRF controls, CRUD, publication, Bilingual D1 text, budget order, inquiry safeguards, a mock mail outbox, image upload/deletion and byte ranges.

The CF-01B browser runs use disposable synthetic data and the actual Admin HTTP handlers. They check service creation through draft/publish/edit/unpublish/delete, ordering, category changes, linked project visibility, internal-product modal, image change, Japanese switching, invalid URLs and stale publication fallback. They also create and verify a bilingual hero, team member, FAQ, process step, navigation slot, budget, SEO title and footer value. Temporary records are removed in the test cleanup and the entire test database is disposable.

The local integrated-state used for visual comparisons is separate from these runs. It contains reconciled source business rows, no synthetic Playwright records and no live mail. The Service publishing workflow ran in both browser projects. Some legacy modules have targeted API or UI coverage only, and there is no complete lifecycle assertion matrix for all 17 mapped areas.

Final local results are **6/6 Vitest and 12/12 Playwright**, with strict TypeScript and Wrangler dry run passing. Browser reruns verified the early mobile language control and test isolation. The browser suite covers one delayed API and failure workflow in each browser project. Console results are in playwright-final.log, vitest-final.log, build-final.log and typecheck-final.log.
