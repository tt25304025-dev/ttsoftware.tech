# CF-02 CI/CD handover

The frozen dependency lock, D1 migrations, local media preparation, disposable integration tests, Playwright and Wrangler dry run are available for a future pipeline. CF-01 stopped at the owner checkpoint.

After approval, create a staging-only CI path that installs from the frozen lock, typechecks, runs both suites and builds before publishing. Set environment-specific D1, R2 and Access configuration using scoped deployment identity. Provision only approved test data and required videos. Keep publish jobs away from untrusted pull-request execution. The current D1 ID is a placeholder and Worker routes and previews are disabled.

CF-03 owns actual Worker resource measurements, D1 row usage, R2 operations, range behavior, Access revocation and mail-provider checks. This handoff does not authorize account activation, DNS changes or a production release.
